// src/pages/Videos/VideosPage.tsx
import React from 'react';
import './styles/videos.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchVideosContent,
  type VideosContent,
  type ChannelItem,
  type VideoItem,
  ytThumb,
  ytEmbed,
  ytWatch,
} from '../../lib/videosContent';
type Theme = 'light' | 'dark';

export interface VideosPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

function formatDuration(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;
  return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`;
}
function withinDays(iso: string, days: number) {
  const t = new Date(iso).getTime();
  const now = Date.now();
  const diff = (now - t) / (1000 * 60 * 60 * 24);
  return diff <= days;
}

export default function VideosPage({ theme, toggle, lang = 'en' }: VideosPageProps) {
  const [content, setContent] = React.useState<VideosContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Controls
  const [q, setQ] = React.useState('');
  const [channel, setChannel] = React.useState<string>('All');
  const [category, setCategory] = React.useState<string>('All');
  const [duration, setDuration] = React.useState<'any' | 'short' | 'medium' | 'long'>('any');
  const [dateRange, setDateRange] = React.useState<'any' | '24h' | '7d' | '30d' | 'year'>('any');
  const [sortBy, setSortBy] = React.useState<'recent' | 'duration' | 'title'>('recent');
  const [tags, setTags] = React.useState<string[]>([]);
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 12;

  // Modal player
  const [active, setActive] = React.useState<VideoItem | null>(null);

  // Fetch JSON
  React.useEffect(() => {
    let mounted = true;
    fetchVideosContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  // Derived
  const channels = content?.channels ?? [];
  const categories = content?.categories ?? ['All'];
  const allTags = content?.tags ?? [];

  // All videos
  const allVideos = React.useMemo(() => content?.videos ?? [], [content]);

  // Filtered
  const filtered = React.useMemo(() => {
    let list = allVideos;

    if (channel !== 'All') list = list.filter(v => v.channelId === channel);
    if (category !== 'All') list = list.filter(v => v.category === category);

    if (duration !== 'any') {
      list = list.filter(v => {
        if (duration === 'short') return v.durationSec < 240;            // < 4 mins
        if (duration === 'medium') return v.durationSec >= 240 && v.durationSec <= 1200; // 4–20 mins
        return v.durationSec > 1200;                                     // long
      });
    }

    if (dateRange !== 'any') {
      list = list.filter(v => {
        if (dateRange === '24h') return withinDays(v.publishedAt, 1);
        if (dateRange === '7d') return withinDays(v.publishedAt, 7);
        if (dateRange === '30d') return withinDays(v.publishedAt, 30);
        return withinDays(v.publishedAt, 365);
      });
    }

    if (tags.length) {
      list = list.filter(v => (v.tags || []).some(t => tags.includes(t)));
    }

    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter(v =>
        v.title.toLowerCase().includes(s) ||
        (v.tags || []).some(t => t.toLowerCase().includes(s)) ||
        v.category.toLowerCase().includes(s)
      );
    }

    // Sort
    list = [...list].sort((a, b) => {
      if (sortBy === 'duration') return b.durationSec - a.durationSec;
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(); // recent
    });

    return list;
  }, [allVideos, channel, category, duration, dateRange, tags, q, sortBy]);

  // Pagination
  const paged = React.useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  React.useEffect(() => { setPage(1); }, [channel, category, duration, dateRange, tags.join('|'), q, sortBy]);

  // Channel slider controls
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const delta = Math.max(300, el.clientWidth * 0.7) * (dir === 'left' ? -1 : 1);
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  return (
    <div className="videos" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="videos-title">
          <div className="mesh" aria-hidden />
          <h1 id="videos-title" className="title">{content?.hero.title ?? 'Videos'}</h1>
          <p className="subtitle">
            Binge the good stuff — engineering deep dives, product walkthroughs, design talks, and ML sessions.
          </p>

          {/* Quick nav */}
          <div className="chips" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="chip" href="#channels">Channels</a>
            <a className="chip" href="#latest">Latest</a>
            <a className="chip" href="#filters">Filters</a>
          </div>

          {/* Controls */}
          <div id="filters" className="controls">
            <input
              className="input"
              type="search"
              placeholder="Search videos…"
              aria-label="Search videos"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select
              className="select"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              className="select"
              aria-label="Filter by duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value as any)}
            >
              <option value="any">Any length</option>
              <option value="short">Short (&lt; 4m)</option>
              <option value="medium">Medium (4–20m)</option>
              <option value="long">Long (&gt; 20m)</option>
            </select>
            <select
              className="select"
              aria-label="Filter by date"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
            >
              <option value="any">Any time</option>
              <option value="24h">Last 24h</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="year">Last year</option>
            </select>
            <select
              className="select"
              aria-label="Sort videos"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
            >
              <option value="recent">Most recent</option>
              <option value="duration">Longest</option>
              <option value="title">Title A–Z</option>
            </select>
          </div>

          {/* Tag chips */}
          {allTags.length ? (
            <div className="chips" style={{ marginTop: 10 }}>
              {allTags.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() =>
                      setTags((prev) => prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t])
                    }
                  >
                    {t}
                  </button>
                );
              })}
              {(tags.length > 0) && (
                <button className="chip" onClick={() => setTags([])}>Clear tags</button>
              )}
            </div>
          ) : null}
        </section>

        <div className="sep" />

        {/* ERROR / LOADING */}
        {error && (
          <section className="wrap">
            <h2 className="section-title">Error</h2>
            <p className="note">{error}</p>
          </section>
        )}
        {!content && !error && (
          <section className="wrap">
            <p className="note">Loading videos…</p>
          </section>
        )}

        {/* CHANNELS SLIDESHOW */}
        {content && (
          <section id="channels" className="wrap" aria-labelledby="channels-title" style={{ paddingTop: 6 }}>
            <h2 id="channels-title" className="section-title">Channels</h2>

            <div className="channel-bar">
              <button className="arrow left" aria-label="Scroll channels left" onClick={() => scrollBy('left')}>{'‹'}</button>
              <div className="channel-track" ref={trackRef} role="listbox" aria-label="Channel filter">
                <div
                  role="option"
                  className={`channel ${channel === 'All' ? 'active' : ''}`}
                  aria-selected={channel === 'All'}
                  onClick={() => setChannel('All')}
                  title="All channels"
                >
                  <img className="avatar" src="https://i.pravatar.cc/120?img=49" alt="" />
                  <div className="chan-name">All</div>
                </div>
                {channels.map((c) => (
                  <div
                    key={c.id}
                    role="option"
                    className={`channel ${channel === c.id ? 'active' : ''}`}
                    aria-selected={channel === c.id}
                    onClick={() => setChannel(c.id)}
                    title={c.name}
                  >
                    <img className="avatar" src={c.avatar || ''} alt="" />
                    <div className="chan-name">{c.name}</div>
                  </div>
                ))}
              </div>
              <button className="arrow right" aria-label="Scroll channels right" onClick={() => scrollBy('right')}>{'›'}</button>
            </div>
          </section>
        )}

        {/* VIDEOS GRID */}
        {content && (
          <section id="latest" className="wrap" aria-labelledby="latest-title">
            <h2 id="latest-title" className="section-title">Latest</h2>

            {!paged.length ? (
              <p className="note">No videos match your filters.</p>
            ) : (
              <>
                <div className="grid videos">
                  {paged.map((v) => {
                    const ch = channels.find(c => c.id === v.channelId);
                    return (
                      <article key={v.videoId} className="card" onClick={() => setActive(v)} aria-label={`${v.title} — open player`}>
                        <div style={{ position: 'relative' }}>
                          <img
                            className="thumb"
                            src={ytThumb(v.videoId, 'hq')}
                            alt=""
                            loading="lazy"
                            decoding="async"
                          />
                          <span className="badge">{formatDuration(v.durationSec)}</span>
                        </div>
                        <div className="vmeta">
                          <img className="avatar" src={ch?.avatar || ''} alt="" />
                          <div>
                            <h3 className="vtitle">{v.title}</h3>
                            <div className="vsub">
                              {ch?.name || 'Channel'} • {new Date(v.publishedAt).toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="pagination" role="navigation" aria-label="Pagination">
                  <button className="btn secondary" disabled={page <= 1} onClick={() => setPage((n) => Math.max(1, n - 1))}>Previous</button>
                  <span className="note">Page {page} of {Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}</span>
                  <button className="btn secondary" disabled={page >= Math.ceil(filtered.length / PAGE_SIZE)} onClick={() => setPage((n) => n + 1)}>Next</button>
                </div>
              </>
            )}
          </section>
        )}

        {/* MODAL PLAYER */}
        {active && (
          <div className="modal" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <iframe
                title={active.title}
                width="100%"
                height="100%"
                src={ytEmbed(active.videoId)}
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
              <button className="modal-close" aria-label="Close player" onClick={() => setActive(null)}>✕</button>
            </div>
          </div>
        )}

        {/* Under-player actions */}
        {active && (
          <section className="wrap" aria-labelledby="watch-title" style={{ marginTop: 8 }}>
            <h2 id="watch-title" className="section-title">{active.title}</h2>
            <div className="modal-actions">
              <a className="btn" href={ytWatch(active.videoId)} target="_blank" rel="noreferrer">Watch on YouTube</a>
              <button className="btn secondary" onClick={() => setActive(null)}>Close</button>
            </div>
          </section>
        )}
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
