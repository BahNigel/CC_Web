// src/pages/BlogPost/BlogPostPage.tsx
import React, { useEffect } from 'react';
import './styles/blogPost.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchBlogPostContent,
  type BlogPostContent,
  type PostBlock,
} from '../../lib/blogPostContent';

import { useParams } from 'react-router-dom';

type Theme = 'light' | 'dark';
type Params = { slug?: string };

export interface BlogPostPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

/** slugify for heading ids in ToC */
function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export default function BlogPostPage({ theme, toggle, lang = 'en' }: BlogPostPageProps) {
  const [post, setPost] = React.useState<BlogPostContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const progressRef = React.useRef<HTMLDivElement | null>(null);
  const { slug } = useParams<Params>();
  const missingSlug = !slug;

  // Inline (NOT from JSON)
  const shareTitle = 'Share this post';
  const feedbackTitle = 'Was this helpful?';
  const feedbackNote =
    'We read every note. Your feedback helps us improve articles and examples.';
  const editorialNote =
    'We prioritize clarity and correctness. If you spot an issue, please suggest an edit.';

  // Fetch post content (guard when slug missing)
  useEffect(() => {
    let mounted = true;

    if (!slug) {
      if (mounted) {
        setPost(null);
        setError('Post not found.');
      }
      return () => {
        mounted = false;
      };
    }

    setError(null);
    fetchBlogPostContent(lang, slug)
      .then((c) => {
        if (mounted) setPost(c);
      })
      .catch((e) => {
        if (mounted) setError(e.message || String(e));
      });

    return () => {
      mounted = false;
    };
  }, [lang, slug]);

  // Build ToC from headings (h2/h3)
  const toc = React.useMemo(() => {
    if (!post) return [];
    return post.blocks
      .filter(
        (b): b is Extract<PostBlock, { type: 'heading' }> =>
          b.type === 'heading' && (b.depth === 2 || b.depth === 3),
      )
      .map((h) => ({ id: slugify(h.text), text: h.text, depth: h.depth }));
  }, [post]);

  // Reading progress
  React.useEffect(() => {
    if (!post) return;

    function onScroll() {
      const el = document.getElementById('article');
      const bar = progressRef.current;
      if (!el || !bar) return;
      const total = el.scrollHeight - window.innerHeight;
      const scrolled = Math.min(Math.max(window.scrollY - (el.offsetTop - 16), 0), total);
      const pct = total > 0 ? (scrolled / total) * 100 : 0;
      bar.style.setProperty('--p', `${pct}%`);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [post]);

  // Safe current page URL for share/copy (avoids no-restricted-globals)
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';
  const twitterShare = `https://twitter.com/intent/tweet?text=${encodeURIComponent(
    post?.hero.title ?? '',
  )}&url=${encodeURIComponent(pageUrl)}`;
  const linkedinShare = `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(
    pageUrl,
  )}&title=${encodeURIComponent(post?.hero.title ?? '')}`;

  // Render blocks
  const renderBlock = (b: PostBlock, i: number) => {
    switch (b.type) {
      case 'heading': {
        const id = slugify(b.text);
        if (b.depth === 2) return <h2 key={i} id={id}>{b.text}</h2>;
        if (b.depth === 3) return <h3 key={i} id={id}>{b.text}</h3>;
        return <h4 key={i} id={id}>{b.text}</h4>;
      }
      case 'paragraph':
        return <p key={i}>{b.text}</p>;
      case 'list':
        return b.ordered ? (
          <ol key={i}>{b.items.map((it, idx) => <li key={idx}>{it}</li>)}</ol>
        ) : (
          <ul key={i}>{b.items.map((it, idx) => <li key={idx}>{it}</li>)}</ul>
        );
      case 'code':
        return (
          <div key={i} className="code" role="group" aria-label={b.caption || 'Code block'}>
            {b.caption && <div className="cap">{b.caption}</div>}
            <pre><code>{b.code}</code></pre>
          </div>
        );
      case 'image':
        return (
          <figure key={i} style={{ margin: '12px 0' }}>
            <img src={b.src} alt={b.alt || ''} loading="lazy" />
            {b.caption && <figcaption className="note" style={{ marginTop: 6 }}>{b.caption}</figcaption>}
          </figure>
        );
      case 'quote':
        return (
          <blockquote key={i} className="quote">
            <p style={{ margin: 0 }}>{b.text}</p>
            {b.cite && <cite>— {b.cite}</cite>}
          </blockquote>
        );
      case 'callout':
        return (
          <div key={i} className={`callout ${b.kind || 'note'}`}>
            <p style={{ margin: 0 }}>
              <strong>{(b.kind || 'Note').toUpperCase()}.</strong> {b.text}
            </p>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="blog-post" data-theme={theme}>
      {/* Progress */}
      <div className="progress" ref={progressRef} aria-hidden />

      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="post-title">
          <div className="mesh" aria-hidden />
          <h1 id="post-title" className="title">{post?.hero.title ?? (missingSlug ? 'Post not found' : '…')}</h1>
          {post?.hero.excerpt && <p className="subtitle">{post.hero.excerpt}</p>}

          <div className="meta">
            <span className="author">
              <img
                className="avatar"
                src={post?.author.avatar || ''}
                alt={`${post?.author?.name || 'Author'} avatar`}
              />
              {post?.author?.href ? (
                <a className="inline" href={post.author.href}>{post.author.name}</a>
              ) : (
                <span>{post?.author?.name}</span>
              )}
            </span>
            {post?.category && <span className="dot">{post.category}</span>}
            {post?.date && <span className="dot">{new Date(post.date).toLocaleDateString()}</span>}
            {post?.readingTime && <span className="dot">{post.readingTime}</span>}
          </div>

          {post?.cover && <img className="cover" src={post.cover} alt="" loading="lazy" />}

          {post?.tags?.length ? (
            <div className="chips" style={{ marginTop: 12 }}>
              {post.tags.map((t) => <span key={t} className="chip">{t}</span>)}
            </div>
          ) : null}
        </section>

        {/* ERROR / LOADING */}
        {missingSlug && (
          <section className="wrap"><p className="note">No slug provided in the URL.</p></section>
        )}
        {error && !missingSlug && (
          <section className="wrap"><p className="note">Error: {error}</p></section>
        )}
        {!post && !error && !missingSlug && (
          <section className="wrap"><p className="note">Loading article…</p></section>
        )}

        {/* ARTICLE */}
        {post && (
          <section className="wrap content-grid">
            {/* ToC (not from JSON; derived here) */}
            <nav className="toc" aria-label="Table of contents">
              <h3>On this page</h3>
              {toc.map((t) => (
                <a key={t.id} href={`#${t.id}`} style={{ paddingLeft: t.depth === 3 ? 14 : 4 }}>
                  {t.text}
                </a>
              ))}
            </nav>

            <article id="article" className="article" aria-labelledby="post-title">
              {post.blocks.map((b, i) => renderBlock(b, i))}

              {/* Editorial note (inline) */}
              <div className="callout note" style={{ marginTop: 18 }}>
                <p style={{ margin: 0 }}>
                  {editorialNote}{' '}
                  <a className="inline" href={`/blog/${post.meta?.slug || slug}#feedback`}>Suggest an edit</a>.
                </p>
              </div>

              {/* Share + Feedback (inline) */}
              <div className="sep" />
              <section aria-labelledby="share-title">
                <h3 id="share-title" className="section-title">{shareTitle}</h3>
                <div className="chips" role="group" aria-label="Share links">
                  <a className="btn secondary" href={twitterShare}>X / Twitter</a>
                  <a className="btn secondary" href={linkedinShare}>LinkedIn</a>
                  <button
                    className="btn secondary"
                    type="button"
                    onClick={() => {
                      if (pageUrl) {
                        void window.navigator?.clipboard?.writeText(pageUrl);
                      }
                    }}
                  >
                    Copy link
                  </button>
                </div>
              </section>

              <div id="feedback" className="sep" />
              <section aria-labelledby="feedback-title">
                <h3 id="feedback-title" className="section-title">{feedbackTitle}</h3>
                <p className="note">{feedbackNote}</p>
                <form
                  className="chips"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const fd = new FormData(e.currentTarget);
                    const rating = String(fd.get('rating') || '');
                    const msg = String(fd.get('msg') || '');
                    if (rating) alert(`Thanks! Rating: ${rating}\n${msg ? 'Note: ' + msg : ''}`);
                  }}
                >
                  <div role="group" aria-label="Quick rating" style={{ display: 'flex', gap: 8 }}>
                    <label className="chip"><input type="radio" name="rating" value="👍" style={{ display: 'none' }} />👍 Helpful</label>
                    <label className="chip"><input type="radio" name="rating" value="👌" style={{ display: 'none' }} />👌 Pretty good</label>
                    <label className="chip"><input type="radio" name="rating" value="🤔" style={{ display: 'none' }} />🤔 Needs clarity</label>
                  </div>
                  <textarea
                    name="msg"
                    rows={3}
                    placeholder="Optional: what could be clearer?"
                    style={{
                      display: 'block', width: '100%', marginTop: 10, padding: 10,
                      borderRadius: 10, border: '1px solid var(--border)', background: 'var(--card)', color: 'var(--text)'
                    }}
                  />
                  <button className="btn" type="submit" style={{ marginTop: 10 }}>Send feedback</button>
                </form>
              </section>

              {/* Related posts (from JSON) */}
              {post.related?.length ? (
                <>
                  <div className="sep" />
                  <section aria-labelledby="related-title">
                    <h3 id="related-title" className="section-title">Related</h3>
                    <div className="related-grid">
                      {post.related.map((r) => (
                        <article key={r.href} className="card">
                          {r.cover && <img src={r.cover} alt="" loading="lazy" />}
                          <div className="body">
                            <h4 style={{ margin: 0 }}>
                              <a className="inline" href={r.href}>{r.title}</a>
                            </h4>
                            {r.date && (
                              <div className="note" style={{ marginTop: 4 }}>
                                {new Date(r.date).toLocaleDateString()}
                              </div>
                            )}
                          </div>
                        </article>
                      ))}
                    </div>
                  </section>
                </>
              ) : null}
            </article>
          </section>
        )}

        {/* Subscribe (inline + minimal) */}
        {post && (
          <section className="wrap" aria-labelledby="subscribe-title" style={{ marginTop: 6 }}>
            <h2 id="subscribe-title" className="section-title">Subscribe for new posts</h2>
            <p className="note">High-signal posts only. Unsubscribe anytime.</p>
            <form
              className="chips"
              onSubmit={(e) => {
                e.preventDefault();
                const fd = new FormData(e.currentTarget);
                const email = String(fd.get('email') || '').trim();
                if (email) alert(`Subscribed: ${email}`);
              }}
            >
              <input
                className="chip"
                name="email"
                type="email"
                placeholder="you@company.com"
                required
                aria-label="Email address"
                style={{
                  background: 'var(--card)',
                  padding: '10px 12px',
                  borderRadius: 10,
                  border: '1px solid var(--border)',
                }}
              />
              <button className="btn" type="submit">Subscribe</button>
            </form>
          </section>
        )}
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
