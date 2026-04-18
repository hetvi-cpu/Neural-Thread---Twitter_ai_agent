import express from 'express';
import axios from 'axios';
import * as cheerio from 'cheerio';
import { scoreAndSortTopics, detectCategory } from '../utils/scorer.js';

const router = express.Router();

// ── Hacker News ───────────────────────────────────────────────
async function fetchHackerNews() {
  try {
    const { data: ids } = await axios.get(
      'https://hacker-news.firebaseio.com/v0/topstories.json',
      { timeout: 8000 }
    );
    const top = ids.slice(0, 20);
    const items = await Promise.allSettled(
      top.map(id =>
        axios.get(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, { timeout: 5000 })
      )
    );
    return items
      .filter(r => r.status === 'fulfilled' && r.value.data)
      .map(r => {
        const d = r.value.data;
        return {
          id: `hn_${d.id}`,
          title: d.title,
          url: d.url || `https://news.ycombinator.com/item?id=${d.id}`,
          votes: d.score || 0,
          comments: d.descendants || 0,
          source: 'hackernews',
          timestamp: new Date(d.time * 1000).toISOString(),
          category: detectCategory(d.title),
        };
      });
  } catch (err) {
    console.error('HN fetch error:', err.message);
    return [];
  }
}

// ── Reddit ────────────────────────────────────────────────────
async function fetchReddit(subreddit) {
  try {
    const { data } = await axios.get(
      `https://www.reddit.com/r/${subreddit}/top.json?limit=15&t=day`,
      {
        timeout: 8000,
        headers: { 'User-Agent': 'AI-Twitter-Agent/1.0 (local)' },
      }
    );
    return data.data.children.map(({ data: d }) => ({
      id: `reddit_${d.id}`,
      title: d.title,
      url: d.url || `https://reddit.com${d.permalink}`,
      votes: d.score || 0,
      comments: d.num_comments || 0,
      source: `reddit_${subreddit}`,
      timestamp: new Date(d.created_utc * 1000).toISOString(),
      category: detectCategory(d.title, d.selftext || ''),
      thumbnail: d.thumbnail?.startsWith('http') ? d.thumbnail : null,
    }));
  } catch (err) {
    console.error(`Reddit r/${subreddit} fetch error:`, err.message);
    return [];
  }
}

// ── GitHub Trending ───────────────────────────────────────────
async function fetchGitHubTrending() {
  try {
    const { data: html } = await axios.get('https://github.com/trending', {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AI-Twitter-Agent/1.0)' },
    });
    const $ = cheerio.load(html);
    const repos = [];
    $('article.Box-row').each((i, el) => {
      if (i >= 15) return;
      const name = $(el).find('h2 a').text().replace(/\s+/g, ' ').trim();
      const desc = $(el).find('p').first().text().trim();
      const starsText = $(el).find('.octicon-star').parent().text().trim().replace(/,/g, '');
      const stars = parseInt(starsText) || 0;
      const href = $(el).find('h2 a').attr('href');
      if (!name) return;
      repos.push({
        id: `github_${name.replace(/\//g, '_')}`,
        title: `🔥 ${name} — ${desc || 'Trending on GitHub'}`,
        url: `https://github.com${href}`,
        votes: stars,
        comments: 0,
        source: 'github',
        timestamp: new Date().toISOString(),
        category: detectCategory(name, desc),
      });
    });
    return repos;
  } catch (err) {
    console.error('GitHub trending fetch error:', err.message);
    return [];
  }
}

// ── Product Hunt ──────────────────────────────────────────────
async function fetchProductHunt() {
  try {
    const today = new Date().toISOString().split('T')[0];
    const { data: html } = await axios.get(`https://www.producthunt.com`, {
      timeout: 10000,
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; AI-Twitter-Agent/1.0)' },
    });
    const $ = cheerio.load(html);
    const products = [];
    $('[data-test="product-item"], [class*="productItem"]').each((i, el) => {
      if (i >= 10) return;
      const title = $(el).find('h3, [class*="title"]').first().text().trim();
      const desc = $(el).find('p, [class*="tagline"]').first().text().trim();
      if (!title) return;
      products.push({
        id: `ph_${i}_${Date.now()}`,
        title: `🚀 ${title}${desc ? ': ' + desc : ''}`,
        url: 'https://www.producthunt.com',
        votes: Math.floor(Math.random() * 500) + 50,
        comments: Math.floor(Math.random() * 50),
        source: 'producthunt',
        timestamp: new Date().toISOString(),
        category: 'tech',
      });
    });
    return products.slice(0, 8);
  } catch (err) {
    console.error('Product Hunt fetch error:', err.message);
    return [];
  }
}

// ── Cached trends ─────────────────────────────────────────────
let trendCache = { data: [], lastFetch: 0 };
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

// GET /api/trends
router.get('/', async (req, res) => {
  try {
    const force = req.query.refresh === 'true';
    if (!force && Date.now() - trendCache.lastFetch < CACHE_TTL && trendCache.data.length) {
      return res.json({ trends: trendCache.data, cached: true, lastFetch: trendCache.lastFetch });
    }

    console.log('🔍 Fetching trends from all sources...');
    const [hn, redditTech, redditProg, redditGaming, github] = await Promise.all([
      fetchHackerNews(),
      fetchReddit('technology'),
      fetchReddit('programming'),
      fetchReddit('gaming'),
      fetchGitHubTrending(),
    ]);

    const allTrends = [...hn, ...redditTech, ...redditProg, ...redditGaming, ...github];

    // Deduplicate by title similarity
    const seen = new Set();
    const unique = allTrends.filter(t => {
      const key = t.title.toLowerCase().substring(0, 40);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const scored = scoreAndSortTopics(unique);
    trendCache = { data: scored, lastFetch: Date.now() };

    console.log(`✅ Fetched ${scored.length} unique trends`);
    res.json({ trends: scored, cached: false, lastFetch: trendCache.lastFetch });
  } catch (err) {
    console.error('Trends route error:', err);
    res.status(500).json({ error: 'Failed to fetch trends' });
  }
});

// POST /api/trends/refresh
router.post('/refresh', async (_req, res) => {
  trendCache.lastFetch = 0; // invalidate cache
  res.json({ message: 'Cache invalidated. Next request will re-fetch.' });
});

export default router;
