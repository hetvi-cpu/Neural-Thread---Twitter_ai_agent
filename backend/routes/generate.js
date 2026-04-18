import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import Groq from 'groq-sdk';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const GEMINI_MODEL = 'gemini-1.5-flash';
const GEMINI_API_VERSION = 'v1beta';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '../.env') });
const router = express.Router();

// ── AI Clients ────────────────────────────────────────────────
let gemini = null;
let groqClient = null;

function getGemini() {
  if (!process.env.GEMINI_API_KEY) return null;
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    return genAI.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      apiVersion: 'v1beta'  // ← fixes the 404
    });
  } catch (err) {
    console.error('Gemini init error:', err.message);
    return null;
  }
}

function getGroq() {
  if (!process.env.GROQ_API_KEY) return null;
  try {
    return new Groq({ apiKey: process.env.GROQ_API_KEY });
  } catch (err) {
    console.error('Groq init error:', err.message);
    return null;
  }
}

// ── Core AI function with fallback ────────────────────────────
async function askAI(prompt, jsonMode = false) {
  const gemini = getGemini();
  const groqClient = getGroq();

  // Try Gemini first
  if (gemini) {
    try {
      const result = await gemini.generateContent(prompt);
      const text = result.response.text();
      if (jsonMode) {
        const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(clean);
      }
      return text;
    } catch (err) {
      console.warn('Gemini failed, trying Groq:', err.message);
    }
  }

  // Fallback to Groq
  if (groqClient) {
    try {
      const completion = await groqClient.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama3-70b-8192',
        temperature: 0.7,
        max_tokens: 2048,
      });
      const text = completion.choices[0].message.content;
      if (jsonMode) {
        const clean = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(clean);
      }
      return text;
    } catch (err) {
      console.error('Groq failed:', err.message);
      throw new Error('All AI providers failed. Check your API keys.');
    }
  }

  throw new Error('No AI API configured. Add GEMINI_API_KEY or GROQ_API_KEY to your .env file.');
}

// ── POST /api/generate/topic ──────────────────────────────────
// Select the best topic from a list of trends
router.post('/topic', async (req, res) => {
  try {
    const { trends } = req.body;
    if (!trends?.length) return res.status(400).json({ error: 'No trends provided' });

    const trendList = trends.slice(0, 20).map((t, i) =>
      `${i + 1}. [Score: ${t.viralScore}] [${t.source}] ${t.title}`
    ).join('\n');

    const prompt = `You are an expert Twitter content strategist specializing in tech and gaming content.

Analyze these trending topics and select the BEST ONE for a viral Twitter thread:

${trendList}

Selection criteria:
- High viral potential
- Interesting for developers, tech enthusiasts, or gamers  
- Has educational value or surprising insights
- Can support a 8-10 tweet thread with depth
- Not too niche, not too broad

Respond ONLY with valid JSON (no markdown, no explanation):
{
  "selectedIndex": <number 0-based>,
  "topicTitle": "<refined topic title>",
  "whySelected": "<2 sentence explanation>",
  "angle": "<specific unique angle to take>",
  "targetAudience": "<developers | gamers | tech enthusiasts | startup founders>",
  "estimatedEngagement": "<low | medium | high | viral>"
}`;

    const result = await askAI(prompt, true);
    const topic = trends[result.selectedIndex] || trends[0];

    // Expose category at the top level so n8n reads it as `topic.category`
    // (without this it is buried inside the nested `topic` object and falls back to "tech")
    const category = topic.category || 'tech';

    // Convert the AI string label to a numeric score so the UI's (viralScore > 0) check works
    const engagementToScore = { low: 25, medium: 50, high: 75, viral: 95 };
    const estimatedEngagement =
      engagementToScore[String(result.estimatedEngagement || '').toLowerCase()] ??
      topic.viralScore ??
      0;

    res.json({ ...result, category, estimatedEngagement, topic });
  } catch (err) {
    console.error('Topic selection error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/generate/thread ─────────────────────────────────
router.post('/thread', async (req, res) => {
  try {
    const { topic, angle, targetAudience } = req.body;
    if (!topic) return res.status(400).json({ error: 'No topic provided' });

    const prompt = `You are a viral Twitter thread writer with 500K+ followers specializing in tech and gaming.

Write a viral Twitter thread about: "${topic}"
${angle ? `Angle: ${angle}` : ''}
${targetAudience ? `Target audience: ${targetAudience}` : ''}

Thread rules:
- 8-10 tweets total
- Tweet 1: EXPLOSIVE hook (creates FOMO or curiosity, under 240 chars)
- Tweets 2-8: Educational, surprising facts, examples, tools, and tips
- Each tweet: short sentences, punchy, easy to scan
- Include emojis strategically (not every line)
- Tweet 9: Actionable tip or tool recommendation
- Tweet 10: Engagement question that makes people want to reply

Format rules for each tweet:
- Max 240 characters
- No hashtags (add those separately)
- Number format: "1/" at the start of tweet 1, "2/" for tweet 2, etc.
- Make readers feel they're learning something they can't find elsewhere

Respond ONLY with valid JSON:
{
  "title": "<thread title>",
  "tweets": [
    { "number": 1, "content": "<tweet text>", "type": "hook" },
    { "number": 2, "content": "<tweet text>", "type": "content" },
    ...
    { "number": 10, "content": "<tweet text>", "type": "engagement" }
  ],
  "summary": "<one sentence summary of the thread>",
  "bestPostTime": "<morning | afternoon | evening>",
  "expectedReach": "<estimate like '10K-50K impressions'>"
}`;

    const result = await askAI(prompt, true);
    res.json(result);
  } catch (err) {
    console.error('Thread generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/generate/hashtags ───────────────────────────────
router.post('/hashtags', async (req, res) => {
  try {
    const { topic, category } = req.body;
    if (!topic) return res.status(400).json({ error: 'No topic provided' });

    const prompt = `You are a Twitter hashtag strategy expert.

Generate the perfect hashtag strategy for a Twitter thread about: "${topic}"
Category: ${category || 'tech'}

Create exactly:
- 5 niche hashtags (specific, targeted, less competition)
- 3 medium hashtags (moderate reach, still relevant)
- 2 viral hashtags (high reach, broad appeal)

Rules:
- All lowercase with camelCase where needed
- No spaces in hashtags
- Actually relevant to the topic
- Mix of tech-specific and general audience tags

Respond ONLY with valid JSON:
{
  "niche": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "medium": ["#tag1", "#tag2", "#tag3"],
  "viral": ["#tag1", "#tag2"],
  "recommended": "<top 5 tags combined in one string ready to paste>"
}`;

    const result = await askAI(prompt, true);
    res.json(result);
  } catch (err) {
    console.error('Hashtag generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

// ── POST /api/generate/ideas ──────────────────────────────────
// Generate topic ideas based on high-performing past threads
router.post('/ideas', async (req, res) => {
  try {
    const { highPerformingTopics = [], currentTrends = [] } = req.body;

    const historyContext = highPerformingTopics.length > 0
      ? `High-performing past topics:\n${highPerformingTopics.map(t => `- ${t}`).join('\n')}`
      : '';

    const trendsContext = currentTrends.length > 0
      ? `Current trending:\n${currentTrends.slice(0, 10).map(t => `- ${t.title}`).join('\n')}`
      : '';

    const prompt = `You are a viral tech/gaming Twitter content strategist.

${historyContext}
${trendsContext}

Generate 8 fresh Twitter thread ideas that will go viral in the tech/gaming space.
Consider patterns from past successful content and current trends.

Respond ONLY with valid JSON:
{
  "ideas": [
    {
      "title": "<thread topic>",
      "hook": "<first tweet hook>",
      "category": "tech | gaming",
      "viralPotential": "high | medium | viral",
      "uniqueAngle": "<what makes this different>"
    }
  ]
}`;

    const result = await askAI(prompt, true);
    res.json(result);
  } catch (err) {
    console.error('Ideas generation error:', err);
    res.status(500).json({ error: err.message });
  }
});

export default router;