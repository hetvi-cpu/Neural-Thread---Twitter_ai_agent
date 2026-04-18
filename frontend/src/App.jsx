import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AppProvider } from './context/AppContext.jsx';
import Sidebar from './components/Sidebar.jsx';
import Header from './components/Header.jsx';
import Dashboard from './pages/Dashboard.jsx';
import TrendingTopics from './pages/TrendingTopics.jsx';
import ThreadGenerator from './pages/ThreadGenerator.jsx';
import ImageGenerator from './pages/ImageGenerator.jsx';
import ContentHistory from './pages/ContentHistory.jsx';
import Analytics from './pages/Analytics.jsx';
import  Workflow from './pages/workflow-diagram.jsx';

function Layout({ children }) {
  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg-primary)' }}>
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 grid-bg animate-fade-in">
          {children}
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#0f0f20',
              color: '#e8e8ff',
              border: '1px solid #1a1a35',
              fontFamily: 'Exo 2, sans-serif',
            },
            success: { iconTheme: { primary: '#00ff88', secondary: '#07070f' } },
            error: { iconTheme: { primary: '#ff5050', secondary: '#07070f' } },
          }}
        />
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/trends" element={<TrendingTopics />} />
            <Route path="/generator" element={<ThreadGenerator />} />
            <Route path="/images" element={<ImageGenerator />} />
            <Route path="/history" element={<ContentHistory />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="/" replace />} />
            <Route path="/workflow" element={<Workflow />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AppProvider>
  );
}
