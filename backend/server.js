import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, writeFileSync } from 'fs';

import trendsRouter from './routes/trends.js';
import generateRouter from './routes/generate.js';
import imagesRouter from './routes/images.js';
import historyRouter from './routes/history.js';
import analyticsRouter from './routes/analytics.js';
import webhookRoute from './routes/webhook.js';


dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

// Ensure history.json exists
const historyPath = join(__dirname, 'data', 'history.json');
if (!existsSync(historyPath)) {
  writeFileSync(historyPath, JSON.stringify([], null, 2));
}

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Request logger
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/trends', trendsRouter);
app.use('/api/generate', generateRouter);
app.use('/api/images', imagesRouter);
app.use('/api/history', historyRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/webhook', webhookRoute);

// Health check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'online',
    timestamp: new Date().toISOString(),
    services: {
      gemini: !!process.env.GEMINI_API_KEY,
      groq: !!process.env.GROQ_API_KEY,
    },
  });
});

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: err.message || 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 AI Twitter Agent Backend running on http://localhost:${PORT}`);
  console.log(`   Gemini API: ${process.env.GEMINI_API_KEY ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   Groq API:   ${process.env.GROQ_API_KEY ? '✅ Configured' : '❌ Missing'}\n`);
});

export default app;
