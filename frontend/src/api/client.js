import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 60000,
});

// Trends
export const fetchTrends = (refresh = false) =>
  api.get(`/trends${refresh ? '?refresh=true' : ''}`).then(r => r.data);

export const refreshTrends = () =>
  api.post('/trends/refresh').then(r => r.data);

// Generate
export const selectBestTopic = (trends) =>
  api.post('/generate/topic', { trends }).then(r => r.data);

export const generateThread = (topic, angle, targetAudience) =>
  api.post('/generate/thread', { topic, angle, targetAudience }).then(r => r.data);

export const generateHashtags = (topic, category) =>
  api.post('/generate/hashtags', { topic, category }).then(r => r.data);

export const generateIdeas = (highPerformingTopics, currentTrends) =>
  api.post('/generate/ideas', { highPerformingTopics, currentTrends }).then(r => r.data);

// Images
export const generateImage = (topic, style, customPrompt) =>
  api.post('/images/generate', { topic, style, customPrompt }).then(r => r.data);

export const getImageStyles = () =>
  api.get('/images/styles').then(r => r.data);

// History
export const getHistory = () =>
  api.get('/history').then(r => r.data);

export const saveThread = (data) =>
  api.post('/history', data).then(r => r.data);

export const updateEngagement = (id, engagement, notes) =>
  api.put(`/history/${id}`, { engagement, notes }).then(r => r.data);

export const deleteThread = (id) =>
  api.delete(`/history/${id}`).then(r => r.data);

// Analytics
export const getAnalytics = () =>
  api.get('/analytics').then(r => r.data);

// Health
export const checkHealth = () =>
  api.get('/health').then(r => r.data);

export default api;
