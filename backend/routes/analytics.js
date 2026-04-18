import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const router = express.Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const HISTORY_PATH = join(__dirname, '../data/history.json');

function readHistory() {
  try { return JSON.parse(readFileSync(HISTORY_PATH, 'utf8')); }
  catch { return []; }
}

// GET /api/analytics
router.get('/', (_req, res) => {
  const history = readHistory();

  const total = history.length;
  const byEngagement = {
    high: history.filter(h => h.engagement === 'high').length,
    medium: history.filter(h => h.engagement === 'medium').length,
    low: history.filter(h => h.engagement === 'low').length,
    unrated: history.filter(h => h.engagement === 'unrated').length,
  };
  const byCategory = history.reduce((acc, h) => {
    acc[h.category] = (acc[h.category] || 0) + 1;
    return acc;
  }, {});

  // Last 30 days activity
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
  const recent = history.filter(h => new Date(h.createdAt) > thirtyDaysAgo);

  // Daily breakdown (last 7 days)
  const dailyData = [];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const dayStr = date.toISOString().split('T')[0];
    const count = history.filter(h => h.createdAt.startsWith(dayStr)).length;
    dailyData.push({ date: dayStr, count, label: date.toLocaleDateString('en', { weekday: 'short' }) });
  }

  // Top topics by engagement
  const topTopics = history
    .filter(h => h.engagement === 'high')
    .sort((a, b) => (b.viralScore || 0) - (a.viralScore || 0))
    .slice(0, 5)
    .map(h => ({ topic: h.topic, viralScore: h.viralScore, category: h.category, date: h.createdAt }));

  // Average viral score
  const avgScore = total > 0
    ? Math.round(history.reduce((s, h) => s + (h.viralScore || 0), 0) / total)
    : 0;

  // Engagement rate (high + medium / total rated)
  const rated = total - byEngagement.unrated;
  const engagementRate = rated > 0
    ? Math.round(((byEngagement.high + byEngagement.medium) / rated) * 100)
    : 0;

  res.json({
    overview: {
      totalThreads: total,
      recentThreads: recent.length,
      avgViralScore: avgScore,
      engagementRate: `${engagementRate}%`,
    },
    byEngagement,
    byCategory,
    dailyData,
    topTopics,
  });
});

export default router;
