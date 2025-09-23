// src/App.tsx
import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

// Pages
import LandingPage from './pages/LandingPage/landing';
import AboutPage from './pages/AboutUs/about';
import ResourcesPage from './pages/Resource/ResourcesPage';
import CommunityPage from './pages/Community/CommunityPage';
import MediaPage from './pages/Media/MediaPage';
import DocsPage from './pages/docs/DocsPage';
import BlogsPage from './pages/Blogs/BlogsPage';
import BlogPostPage from './pages/BlogPost/BlogPostPage';
import VideosPage from './pages/Videos/VideosPage';
import VideoWatchPage from './pages/VideoWatch/VideoWatchPage';
import MarketPage from './pages/Market/MarketPage';
import ProductPage from './pages/Products/ProductPage';

/** Shared theme gate (SSR-safe) */
function useThemeGate(initial: 'light' | 'dark' = 'dark') {
  const [theme, setTheme] = useState<'light' | 'dark'>(initial);

  useEffect(() => {
    // prefer saved theme
    const stored = typeof window !== 'undefined' ? localStorage.getItem('theme') as 'light' | 'dark' | null : null;
    if (stored) {
      setTheme(stored);
      return;
    }
    // else detect system
    try {
      const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? 'dark' : 'light');
    } catch {}
  }, []);

  useEffect(() => {
    try { localStorage.setItem('theme', theme); } catch {}
    // Optional: set on <html> for global styling/tools if you want
    document.documentElement.dataset.theme = theme; // useful for CSS vars if needed
  }, [theme]);

  const toggle = () => setTheme(t => (t === 'dark' ? 'light' : 'dark'));
  return { theme, toggle };
}

export default function App() {
  const { theme, toggle } = useThemeGate('dark');

  return (
    <Router>
      <div className={theme === 'dark' ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'}
           style={{ minHeight: '100vh', scrollBehavior: 'smooth', backgroundColor: theme === 'dark' ? '#050508' : '#fff' }}>
        <Routes>
          <Route path="/" element={<LandingPage theme={theme} toggle={toggle} />} />
          <Route path="/about" element={<AboutPage theme={theme} toggle={toggle} />} />
          <Route path="/resources" element={<ResourcesPage theme={theme} toggle={toggle} />} />
          <Route path="/community" element={<CommunityPage theme={theme} toggle={toggle} />} />
          <Route path="/media" element={<MediaPage theme={theme} toggle={toggle} />} />
          <Route path="/docs" element={<DocsPage theme={theme} toggle={toggle} />} />
          <Route path="/blogs" element={<BlogsPage theme={theme} toggle={toggle} />} />
          <Route path="/blog/:slug" element={<BlogPostPage theme={theme} toggle={toggle} />} />
          <Route path="/videos" element={<VideosPage theme={theme} toggle={toggle} />} />
          <Route path="/videos/watch/:id" element={<VideoWatchPage theme={theme} toggle={toggle} />} />
          <Route path="/market" element={<MarketPage theme={theme} toggle={toggle} />} />
          <Route path="/market/:id" element={<ProductPage theme={theme} toggle={toggle} />} />
        </Routes>
      </div>
    </Router>
  );
}
