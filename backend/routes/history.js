import express from 'express';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const __dirname = dirname(fileURLToPath(import.meta.url));
const HISTORY_PATH = join(__dirname, '../data/history.json');

function readHistory() {
  try {
    return JSON.parse(readFileSync(HISTORY_PATH, 'utf8'));
  } catch {
    return [];
  }
}

function writeHistory(data) {
  writeFileSync(HISTORY_PATH, JSON.stringify(data,null,2));
}

// GET /api/history
router.get('/', (_req, res) => {
  const history = readHistory();
  res.json({ history: history.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) });
});

// POST /api/history — save a new thread
router.post('/', (req, res) => {
  try {
    const { topic, thread, hashtags, imageUrl, viralScore, category } = req.body;
    if (!topic || !thread) return res.status(400).json({ error: 'topic and thread required' });

    const entry = {
      id: uuidv4(),
      topic,
      thread,
      hashtags: hashtags || {},
      imageUrl: imageUrl || null,
      viralScore: viralScore || 0,
      category: category || 'tech',
      engagement: 'unrated', // unrated | low | medium | high
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      notes: '',
    };

    const history = readHistory();
    history.push(entry);
    writeHistory(history);

    res.status(201).json({ entry, message: 'Thread saved successfully' });
  } catch (err) {
    console.error('History save error:', err);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/history/:id — update engagement rating or notes
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { engagement, notes } = req.body;

    const history = readHistory();
    const idx = history.findIndex(h => h.id === id);
    if (idx === -1) return res.status(404).json({ error: 'Entry not found' });

    if (engagement) history[idx].engagement = engagement;
    if (notes !== undefined) history[idx].notes = notes;
    history[idx].updatedAt = new Date().toISOString();

    writeHistory(history);
    res.json({ entry: history[idx], message: 'Updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/history/:id
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const history = readHistory();
    const filtered = history.filter(h => h.id !== id);
    if (filtered.length === history.length) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    writeHistory(filtered);
    res.json({ message: 'Deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/history/high-performing
router.get('/high-performing', (_req, res) => {
  const history = readHistory();
  const high = history
    .filter(h => h.engagement === 'high')
    .map(h => h.topic)
    .slice(0, 10);
  res.json({ topics: high });
});

export default router;
