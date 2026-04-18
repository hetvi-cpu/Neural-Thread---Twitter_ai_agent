# ⚡ Neural Thread — AI Twitter Content Agent

Neural Thread is an automated Twitter/X content pipeline powered by **Gemini AI** and **Groq (LLaMA 3)** that scrapes trending topics, generates viral threads, creates social images, and saves everything to a dashboard and Google Sheets — fully orchestrated by **n8n**.

---

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the App](#running-the-app)
- [n8n Workflow Setup](#n8n-workflow-setup)
- [API Reference](#api-reference)
- [Dashboard Pages](#dashboard-pages)
- [Bug Fixes Applied](#bug-fixes-applied)
- [Troubleshooting](#troubleshooting)

---

## Overview

The Neural Thread runs on a scheduled loop (every minute via n8n) that:

1. Scrapes trending topics from **Hacker News**, **Reddit** (r/technology, r/programming, r/gaming), **GitHub Trending**, and **Product Hunt**
2. Uses AI to pick the highest-potential topic and score it
3. Generates a full 8–10 tweet thread with hooks, content, and an engagement closer
4. Generates relevant hashtags and a matching social image
5. Saves everything to the local dashboard **and** appends a row to Google Sheets

---

## Architecture

```
n8n Scheduler (every minute)
        │
        ▼
┌───────────────────┐
│  Backend API      │  :3001
│  (Express + Node) │
│                   │
│  /api/webhook     │◄─── n8n saves final content
│  /api/trends      │◄─── scrape & cache trending topics
│  /api/generate    │◄─── Gemini / Groq AI calls
│  /api/images      │◄─── Pollinations AI (free)
│  /api/history     │◄─── read/write history.json
│  /api/analytics   │◄─── aggregate stats
└───────────────────┘
        │
        ▼
┌───────────────────┐
│  React Frontend   │  :5173
│  (Vite + Tailwind)│
│                   │
│  Dashboard        │
│  Thread Generator │
│  Trending Topics  │
│  Content History  │
│  Image Generator  │
│  Analytics        │
└───────────────────┘
        │
        ▼
┌───────────────────┐
│  Google Sheets    │  (via n8n Google Sheets node)
│  "Content Queue"  │
└───────────────────┘
```

---

## Features

- **Trend Scraping** — Pulls live data from Hacker News API, Reddit JSON API, GitHub Trending (scraped via cheerio), and Product Hunt
- **AI Topic Selection** — Gemini 2.5 Flash scores topics and picks the best one for a viral thread; falls back to Groq LLaMA 3 if Gemini is unavailable
- **Thread Generation** — 8–10 tweet threads with a hook, educational content, actionable tip, and engagement question; each tweet ≤ 240 chars
- **Hashtag Generation** — Returns niche, medium, and viral hashtag tiers plus a ready-to-paste recommended string
- **Social Image Generation** — Three image variations per topic via Pollinations AI (free, no API key required); styles include Tech Minimal, Gaming Epic, Cyberpunk, and Flat Minimal
- **Google Sheets Integration** — n8n appends Date, Topic, Category, Viral Score, Hook Tweet, Full Thread, Tweet Count, Hashtags, Image URL, and Status columns
- **Local Dashboard** — React UI to browse generated content, expand threads, mark engagement ratings, delete entries, and view analytics
- **n8n Automation** — Full workflow JSON included; runs on a schedule with no manual intervention

---

## Tech Stack

| Layer | Technology |
|---|---|
| Automation | n8n (self-hosted) |
| Backend | Node.js 18+, Express 4 |
| AI — Primary | Google Gemini 2.5 Flash |
| AI — Fallback | Groq (LLaMA 3 70B) |
| Image Generation | Pollinations AI (free, no key) |
| Scraping | Axios + Cheerio |
| Frontend | React 18, Vite, Tailwind CSS |
| Data Storage | Local `history.json` (up to 500 entries) |
| Sheets Output | Google Sheets via n8n node |

---

## Project Structure

```
neural-thread/
├── backend/
│   ├── data/
│   │   └── history.json          # Persisted thread history
│   ├── routes/
│   │   ├── analytics.js          # GET /api/analytics
│   │   ├── generate.js           # POST /api/generate/topic|thread|hashtags|ideas
│   │   ├── history.js            # CRUD /api/history
│   │   ├── images.js             # POST /api/images/generate
│   │   ├── trends.js             # GET/POST /api/trends
│   │   └── webhook.js            # POST /api/webhook/save-content  ← patched
│   ├── utils/
│   │   └── scorer.js             # Viral score calculation & category detection
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── api/client.js         # Axios API wrappers
│   │   ├── components/
│   │   │   ├── Header.jsx
│   │   │   └── Sidebar.jsx
│   │   ├── context/AppContext.jsx
│   │   ├── pages/
│   │   │   ├── Analytics.jsx
│   │   │   ├── ContentHistory.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── ImageGenerator.jsx
│   │   │   ├── ThreadGenerator.jsx
│   │   │   ├── TrendingTopics.jsx
│   │   │   └── workflow-diagram.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── Neural_Thread_workflow.json  # n8n workflow import file
└── package.json                    # Root scripts (concurrently)
```

---

## Prerequisites

- **Node.js** v18 or higher
- **npm** v9 or higher
- **n8n** (self-hosted — [install guide](https://docs.n8n.io/hosting/installation/npm/))
- A free **Google Gemini API key** → [aistudio.google.com](https://aistudio.google.com/app/apikey)
- A free **Groq API key** (fallback) → [console.groq.com](https://console.groq.com/keys)
- A **Google account** with Sheets access (for the Sheets output step)

---

## Installation

### 1. Clone / extract the project

```bash
unzip neural-thread.zip
cd neural-thread
```

### 2. Install all dependencies at once

```bash
npm run install:all
```

Or install manually:

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 3. Configure environment variables

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`:

```env
PORT=3001


GEMINI_API_KEY=your_gemini_api_key_here


GROQ_API_KEY=your_groq_api_key_here


GITHUB_TOKEN=your_github_token_here
```

---

## Configuration

### Google Sheets (n8n node)

1. Open the imported n8n workflow
2. Click the **📊 Add to Google Sheets** node
3. Set up Google Sheets credentials (Service Account or OAuth2)
4. Replace `YOUR_GOOGLE_SHEET_ID_HERE` with your actual Sheet ID (found in the sheet URL)
5. Make sure your sheet has a tab named **Content Queue** with these column headers in row 1:

```
Date | Time | Topic | Category | Viral Score | Hook Tweet | Full Thread | Tweet Count | Hashtags | Image URL | Status | Notes | Posted At
```

6. Enable the node (it is disabled by default)

---

## Running the App

### Development (backend + frontend together)

```bash
npm run dev
```

This starts:
- Backend API at `http://localhost:3001`
- Frontend dashboard at `http://localhost:5173`

### Run separately

```bash
# Backend only
npm run dev:backend

# Frontend only
npm run dev:frontend
```

### Production

```bash
npm start
```

### Verify the backend is running

```bash
curl http://localhost:3001/api/health
```

Expected response:

```json
{
  "status": "online",
  "services": { "gemini": true, "groq": true }
}
```

---

## n8n Workflow Setup

### Import the workflow

1. Open your n8n instance (default: `http://localhost:5678`)
2. Go to **Workflows → Import from file**
3. Select `Neural_Thread_workflow.json`

### Workflow nodes

| Node | Type | Purpose |
|---|---|---|
| Every Minute | Schedule Trigger | Fires the pipeline on a timer |
| 🔍 Check Backend | HTTP GET | Pings `:3001/api/webhook/status` to confirm backend is live |
| 📈 Scrape Trends | HTTP POST | Triggers a fresh trend scrape via `:3001/api/trends/refresh` |
| 📥 Get Trends | HTTP GET | Fetches the cached trend list |
| 🤖 AI Pick Topic | HTTP POST | Sends trends to Gemini/Groq; returns best topic + numeric viral score |
| ✍️ Generate Thread | HTTP POST | Generates the full tweet thread for the selected topic |
| #️⃣ Generate Hashtags | HTTP POST | Generates tiered hashtags in parallel |
| 🖼️ Generate Image | HTTP POST | Generates 3 image variations via Pollinations AI in parallel |
| 🔗 Merge All | Merge | Joins thread, hashtags, and image outputs |
| 📋 Format for Sheets | Code | Formats all data into the Google Sheets row shape |
| 📊 Add to Google Sheets | Google Sheets | Appends the formatted row (disabled by default) |
| 💾 Save to Dashboard | HTTP POST | Sends the content to `:3001/api/webhook/save-content` |
| 🎉 Done | Code | Logs completion |

### Adjusting the schedule

The trigger is set to every second by default during development. For production, change it:

1. Click the **Every Minute** node
2. Set **Field** to `Minutes` and **Every** to `60` (or whatever interval you want)

---

## API Reference

### Trends

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/trends` | Returns cached trending topics |
| POST | `/api/trends/refresh` | Scrapes fresh data from all sources |

### Generate

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/generate/topic` | `{ trends: [] }` | AI picks the best topic; returns `topicTitle`, `category`, `estimatedEngagement` (numeric 0–95) |
| POST | `/api/generate/thread` | `{ topic, angle?, targetAudience? }` | Generates 8–10 tweet thread |
| POST | `/api/generate/hashtags` | `{ topic, category }` | Returns `{ niche, medium, viral, recommended }` |
| POST | `/api/generate/ideas` | `{ highPerformingTopics?, currentTrends? }` | Generates 8 fresh thread ideas |

### Images

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/images/generate` | `{ topic, style?, customPrompt? }` | Returns 3 image variation URLs |
| GET | `/api/images/styles` | — | Lists available image styles |

### History

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/history` | Returns all saved threads |
| POST | `/api/history` | Saves a new thread |
| PUT | `/api/history/:id` | Updates engagement rating or notes |
| DELETE | `/api/history/:id` | Deletes a thread entry |

### Webhook (n8n → Dashboard)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/api/webhook/save-content` | `{ topic, tweets, hashtags, imageUrl, viralScore, category }` | Saves n8n-generated content in the correct schema |
| GET | `/api/webhook/status` | — | Health check for n8n to ping |

### Analytics & Health

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/analytics` | Returns aggregate stats (total threads, avg viral score, engagement breakdown) |
| GET | `/api/health` | Server and API key status |

---

## Dashboard Pages

| Page | Route | Description |
|---|---|---|
| Dashboard | `/` | Live trending topics, stat cards, quick actions, viral potential bar chart |
| Thread Generator | `/generator` | Manual thread generation with topic input, AI suggestions, and copy-to-clipboard |
| Trending Topics | `/trends` | Full list of scraped trends with source badges and viral scores |
| Content History | `/history` | All saved threads; expand to read tweets, mark engagement, delete |
| Image Generator | `/images` | Generate social images in 4 styles with 3 variations per generation |
| Analytics | `/analytics` | Charts for thread volume, engagement distribution, category breakdown |

---

