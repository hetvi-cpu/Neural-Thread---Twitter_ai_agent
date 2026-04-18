import { createContext, useContext, useState, useCallback } from 'react';
import { fetchTrends, checkHealth } from '../api/client.js';
import toast from 'react-hot-toast';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [trends, setTrends] = useState([]);
  const [trendsLoading, setTrendsLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);
  const [health, setHealth] = useState(null);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [generatedThread, setGeneratedThread] = useState(null);
  const [generatedHashtags, setGeneratedHashtags] = useState(null);
  const [generatedImage, setGeneratedImage] = useState(null);

  const loadTrends = useCallback(async (refresh = false) => {
    setTrendsLoading(true);
    try {
      const data = await fetchTrends(refresh);
      setTrends(data.trends || []);
      setLastFetch(data.lastFetch);
      if (refresh) toast.success(`Fetched ${data.trends?.length || 0} trending topics`);
    } catch (err) {
      toast.error('Failed to load trends. Is the backend running?');
      console.error(err);
    } finally {
      setTrendsLoading(false);
    }
  }, []);

  const loadHealth = useCallback(async () => {
    try {
      const data = await checkHealth();
      setHealth(data);
    } catch {
      setHealth({ status: 'offline' });
    }
  }, []);

  return (
    <AppContext.Provider value={{
      trends, setTrends,
      trendsLoading,
      lastFetch,
      loadTrends,
      health, loadHealth,
      selectedTopic, setSelectedTopic,
      generatedThread, setGeneratedThread,
      generatedHashtags, setGeneratedHashtags,
      generatedImage, setGeneratedImage,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
