// ============================================================
//  Viral Scoring Algorithm
//  Scores topics 0-100 based on multiple engagement factors
// ============================================================

const TECH_KEYWORDS = [
  'ai', 'artificial intelligence', 'machine learning', 'llm', 'gpt', 'chatgpt', 'openai',
  'react', 'javascript', 'typescript', 'python', 'rust', 'go', 'node', 'nextjs',
  'web3', 'blockchain', 'crypto', 'nft', 'defi', 'ethereum',
  'cloud', 'aws', 'azure', 'gcp', 'kubernetes', 'docker', 'devops',
  'security', 'cybersecurity', 'hack', 'vulnerability', 'breach',
  'startup', 'funding', 'vc', 'product', 'launch', 'release',
  'open source', 'github', 'developer', 'programming', 'code',
  'framework', 'library', 'api', 'microservices', 'serverless',
  'quantum', 'chip', 'processor', 'nvidia', 'amd', 'intel', 'arm',
  'electric', 'autonomous', 'robot', 'drone', 'iot', 'embedded',
];

const GAMING_KEYWORDS = [
  'game', 'gaming', 'fps', 'rpg', 'mmo', 'moba', 'battle royale',
  'steam', 'playstation', 'xbox', 'nintendo', 'switch', 'pc gaming',
  'esports', 'tournament', 'league', 'patch', 'update', 'dlc', 'expansion',
  'graphics', 'ray tracing', 'frame rate', '4k', 'vr', 'ar', 'metaverse',
  'unity', 'unreal', 'godot', 'indie', 'aaa', 'studio', 'developer',
  'minecraft', 'fortnite', 'valorant', 'lol', 'dota', 'cs2', 'overwatch',
  'elden ring', 'zelda', 'pokemon', 'genshin', 'cyberpunk',
  'speedrun', 'mod', 'cheat', 'exploit', 'glitch', 'bug',
];

const HIGH_ENGAGEMENT_WORDS = [
  'breaking', 'leaked', 'exclusive', 'controversial', 'banned', 'fired',
  'record', 'first', 'new', 'revolutionary', 'game-changer', 'disrupting',
  'warning', 'threat', 'danger', 'risk', 'secret', 'revealed', 'exposed',
  'best', 'worst', 'top', 'ultimate', 'complete', 'full', 'guide',
  'free', 'open source', 'acquisition', 'merger', 'ipo', 'billion',
];

/**
 * Calculate recency score (0-1)
 */
function recencyScore(timestamp) {
  if (!timestamp) return 0.5;
  const ageMs = Date.now() - new Date(timestamp).getTime();
  const ageHours = ageMs / (1000 * 60 * 60);
  if (ageHours < 1) return 1.0;
  if (ageHours < 3) return 0.9;
  if (ageHours < 6) return 0.8;
  if (ageHours < 12) return 0.7;
  if (ageHours < 24) return 0.6;
  if (ageHours < 48) return 0.4;
  if (ageHours < 168) return 0.2;
  return 0.1;
}

/**
 * Calculate engagement score (0-1) from raw vote/comment counts
 */
function engagementScore(votes = 0, comments = 0) {
  const total = votes + comments * 3;
  if (total >= 10000) return 1.0;
  if (total >= 5000) return 0.9;
  if (total >= 2000) return 0.8;
  if (total >= 1000) return 0.7;
  if (total >= 500) return 0.6;
  if (total >= 200) return 0.5;
  if (total >= 100) return 0.4;
  if (total >= 50) return 0.3;
  if (total >= 20) return 0.2;
  return 0.1;
}

/**
 * Calculate keyword relevance score (0-1)
 */
function keywordScore(title = '', description = '') {
  const text = (title + ' ' + description).toLowerCase();
  let score = 0;
  let matches = 0;

  for (const kw of TECH_KEYWORDS) {
    if (text.includes(kw)) { score += 1.5; matches++; }
  }
  for (const kw of GAMING_KEYWORDS) {
    if (text.includes(kw)) { score += 1.5; matches++; }
  }
  for (const kw of HIGH_ENGAGEMENT_WORDS) {
    if (text.includes(kw)) { score += 2; matches++; }
  }

  // Normalize
  const raw = Math.min(score / 15, 1.0);
  return raw;
}

/**
 * Source credibility score
 */
function sourceScore(source = '') {
  const scores = {
    hackernews: 0.9,
    reddit_technology: 0.85,
    reddit_programming: 0.85,
    reddit_gaming: 0.8,
    github: 0.85,
    producthunt: 0.75,
    techcrunch: 0.9,
    google_trends: 0.8,
  };
  return scores[source?.toLowerCase()] || 0.6;
}

/**
 * Calculate the final viral score (0-100)
 * @param {Object} topic
 * @returns {number}
 */
export function calculateViralScore(topic) {
  const rs = recencyScore(topic.timestamp || topic.createdAt);
  const es = engagementScore(topic.votes || topic.score || 0, topic.comments || 0);
  const ks = keywordScore(topic.title, topic.description || topic.url || '');
  const ss = sourceScore(topic.source);

  // Weighted formula
  const raw = (rs * 0.20) + (es * 0.35) + (ks * 0.30) + (ss * 0.15);

  // Scale to 0-100 and add some variance
  const score = Math.round(Math.min(raw * 100 * 1.2, 100));
  return score;
}

/**
 * Score and sort an array of topics
 * @param {Array} topics
 * @returns {Array} sorted by viral score descending
 */
export function scoreAndSortTopics(topics) {
  return topics
    .map(t => ({ ...t, viralScore: calculateViralScore(t) }))
    .sort((a, b) => b.viralScore - a.viralScore);
}

/**
 * Detect category of a topic
 */
export function detectCategory(title = '', description = '') {
  const text = (title + ' ' + description).toLowerCase();
  let techCount = TECH_KEYWORDS.filter(k => text.includes(k)).length;
  let gamingCount = GAMING_KEYWORDS.filter(k => text.includes(k)).length;
  if (gamingCount > techCount) return 'gaming';
  if (techCount > 0) return 'tech';
  return 'general';
}
