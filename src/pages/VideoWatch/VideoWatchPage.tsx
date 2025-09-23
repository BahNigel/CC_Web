// src/pages/VideoWatch/VideoWatchPage.tsx
import React from 'react';
import './styles/watch.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchVideoWatchContent,
  type VideoWatchContent,
  type CommentItem,
  ytEmbed,
  ytThumb,
  ytWatch,
} from '../../lib/videoWatchContent';

import { useParams, useNavigate } from 'react-router-dom';

type Theme = 'light' | 'dark';
type Params = { id?: string };

export interface VideoWatchPageProps {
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
function compact(n: number) {
  try { return Intl.NumberFormat(undefined, { notation: 'compact' }).format(n); } catch { return String(n); }
}
function relTime(iso: string) {
  const ms = Date.now() - new Date(iso).getTime();
  const sec = Math.max(1, Math.floor(ms / 1000));
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]
  ];
  for (const [u, s] of units) {
    const v = Math.floor(sec / s);
    if (v >= 1) return new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' }).format(-v, u);
  }
  return 'just now';
}

export default function VideoWatchPage({ theme, toggle, lang = 'en' }: VideoWatchPageProps) {
  const { id } = useParams<Params>();
  const navigate = useNavigate();

  const [data, setData] = React.useState<VideoWatchContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // local comment state (append-only demo)
  const [comments, setComments] = React.useState<CommentItem[]>([]);
  const [commentText, setCommentText] = React.useState('');
  const [sort, setSort] = React.useState<'top' | 'new'>('top');

  // Share URL (safe for lint)
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

  // fetch
  React.useEffect(() => {
    let mounted = true;
    if (!id) {
      if (mounted) { setData(null); setError('No video id.'); }
      return () => { mounted = false; };
    }
    setError(null);
    fetchVideoWatchContent(lang, id)
      .then((c) => {
        if (!mounted) return;
        setData(c);
        setComments((c.comments || []).slice().sort((a, b) => (b.likes || 0) - (a.likes || 0)));
        setSort('top');
      })
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang, id]);

  // derived
  const v = data?.video;
  const ch = data?.channel;

  const sortedComments = React.useMemo(() => {
    const list = [...comments];
    if (sort === 'new') return list.sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
    return list.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0) || (b.likes || 0) - (a.likes || 0));
  }, [comments, sort]);

  const [showMore, setShowMore] = React.useState(false);

  return (
    <div className="watch" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        <div className="wrap page">
          {/* MAIN COLUMN */}
          <section>
            {/* Player */}
            <div className="player" role="group" aria-label={v?.title || 'Video player'}>
              {v ? (
                <iframe
                  title={v.title}
                  src={ytEmbed(v.videoId)}
                  allow="autoplay; encrypted-media; picture-in-picture"
                  allowFullScreen
                />
              ) : null}
            </div>

            {/* Title + meta/actions */}
            <h1 className="title">{v?.title ?? (error ? 'Video not found' : 'Loading…')}</h1>

            {v && data && (
              <div className="meta">
                <span>{compact(data.stats.views)} views</span>
                <span>• {relTime(v.publishedAt)}</span>
                <span className="chip">{v.category}</span>

                <div className="actions">
                  <button className="btn" type="button" onClick={() => alert('Thanks for the like!')}>
                    👍 {compact(data.stats.likes)}
                  </button>
                  <a className="btn" href={`${pageUrl}`} onClick={(e) => { e.preventDefault(); void window.navigator.clipboard?.writeText(pageUrl); }}>
                    🔗 Copy link
                  </a>
                  <a className="btn primary" href={ytWatch(v.videoId)} target="_blank" rel="noreferrer">Watch on YouTube</a>
                </div>
              </div>
            )}

            {/* Channel card */}
            {ch && (
              <div className="channel-card">
                <img className="avatar" src={ch.avatar || ''} alt="" />
                <div style={{ flex: 1 }}>
                  <div className="cname">{ch.name}</div>
                  {ch.subscribers && <div className="csubs">{ch.subscribers} subscribers</div>}
                </div>
                <button className="btn primary" type="button" onClick={() => alert('Subscribed!')}>Subscribe</button>
              </div>
            )}

            {/* Info/description */}
            {v && (
              <div className="info">
                <div className="stats">
                  <span>{compact(data?.stats.views || 0)} views</span>
                  <span>• {new Date(v.publishedAt).toLocaleDateString()}</span>
                  {v.tags?.length ? <span>• Tags: {v.tags.length}</span> : null}
                </div>

                {/* Chapters */}
                {data?.chapters?.length ? (
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                    {data.chapters.map((c) => (
                      <a key={c.t} className="tag" href={`#t=${c.t}`} onClick={(e) => e.preventDefault()}>
                        {c.label}
                      </a>
                    ))}
                  </div>
                ) : null}

                {/* Description (collapsible) */}
                <pre style={{ maxHeight: showMore ? 'none' : 120, overflow: 'hidden' }}>{v.description || ''}</pre>
                {v.description && v.description.length > 140 && (
                  <button className="btn showmore" type="button" onClick={() => setShowMore(s => !s)}>
                    {showMore ? 'Show less' : 'Show more'}
                  </button>
                )}

                {/* Tags */}
                {v.tags?.length ? (
                  <div className="tags">
                    {v.tags.map((t) => <span key={t} className="tag">#{t}</span>)}
                  </div>
                ) : null}
              </div>
            )}

            {/* Comments */}
            <div className="comments" aria-labelledby="comments-title">
              <div className="cbar">
                <h2 id="comments-title" style={{ margin: 0 }}>
                  Comments {`(${comments.length})`}
                </h2>
                <select
                  className="input"
                  aria-label="Sort comments"
                  value={sort}
                  onChange={(e) => setSort(e.target.value as 'top' | 'new')}
                >
                  <option value="top">Top comments</option>
                  <option value="new">Newest first</option>
                </select>
              </div>

              {/* Add comment */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const text = commentText.trim();
                  if (!text) return;
                  const item: CommentItem = {
                    id: Math.random().toString(36).slice(2),
                    author: { name: 'You', avatar: 'https://i.pravatar.cc/80?img=23' },
                    text,
                    publishedAt: new Date().toISOString(),
                    likes: 0
                  };
                  setComments((prev) => [item, ...prev]);
                  setCommentText('');
                }}
                style={{ display: 'flex', gap: 10, marginBottom: 10, flexWrap: 'wrap' }}
              >
                <img className="avatar" src="https://i.pravatar.cc/80?img=23" alt="" />
                <input
                  className="input"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a comment…"
                  aria-label="Add a comment"
                />
                <button className="btn" type="submit">Comment</button>
              </form>

              {/* List */}
              <div>
                {sortedComments.map((c) => (
                  <div key={c.id} className="comment">
                    <img className="avatar" src={c.author.avatar || ''} alt="" />
                    <div>
                      <div>
                        <span className="cauthor">{c.author.name}</span>
                        <span className="ctime">• {relTime(c.publishedAt)}</span>
                        {c.pinned ? <span className="ctime"> • Pinned</span> : null}
                      </div>
                      <div style={{ marginTop: 6 }}>{c.text}</div>
                      <div className="cactions">
                        <button className="cbtn" type="button" onClick={() => {
                          setComments((prev) => prev.map((x) => x.id === c.id ? { ...x, likes: (x.likes || 0) + 1 } : x));
                        }}>👍 {compact(c.likes || 0)}</button>
                        <button className="cbtn" type="button" onClick={() => alert('Reply (demo)')}>Reply</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SIDEBAR: Up next */}
          <aside className="upnext" aria-labelledby="upnext-title">
            <h3 id="upnext-title" style={{ marginTop: 4 }}>Up next</h3>
            <div className="sep" />
            {data?.recommended?.map((r) => (
              <article
                key={r.videoId}
                className="card"
                role="button"
                onClick={() => navigate(`/videos/watch/${r.videoId}`)}
                aria-label={`Play ${r.title}`}
              >
                <div style={{ position: 'relative' }}>
                  <img className="thumb" src={ytThumb(r.videoId, 'hq')} alt="" loading="lazy" />
                  <span className="badge">{formatDuration(r.durationSec)}</span>
                </div>
                <div className="vbox">
                  <h4 className="vtitle">{r.title}</h4>
                  <div className="vsub">{r.channelName} • {new Date(r.publishedAt).toLocaleDateString()}</div>
                </div>
              </article>
            ))}
          </aside>
        </div>
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
