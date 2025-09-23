// src/pages/Blogs/BlogsPage.tsx
import React from 'react';
import './styles/blogs.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchBlogsContent,
  type BlogsContent,
  type BlogPost,
  type Category,
} from '../../lib/blogsContent';

type Theme = 'light' | 'dark';

export interface BlogsPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

function formatDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return iso;
  }
}

export default function BlogsPage({ theme, toggle, lang = 'en' }: BlogsPageProps) {
  const [content, setContent] = React.useState<BlogsContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Inline copy (NOT in JSON)
  const heroSubtitle =
    'Deep dives, playbooks, and honest learnings from the teams who ship reliable, secure, lovable software.';
  const editorialTitle = 'Editorial policy';
  const editorialText =
    'We optimize for clarity and usefulness over hype. Posts are peer-reviewed for technical accuracy and updated when practices change.';
  const writeTitle = 'Write for us';
  const writeText =
    'We welcome thoughtful guest posts. Share a draft or outline—production stories, design deep dives, and data write-ups are especially loved.';
  const faqTitle = 'FAQs';
  const faqs = [
    { q: 'Can I republish articles?', a: 'Yes, with attribution and a link back to the original. Do not alter quotes or conclusions.' },
    { q: 'Do you accept sponsored posts?', a: 'No. We may include disclosures for tools we use, but posts are editorially independent.' },
    { q: 'How do I pitch?', a: 'Email a paragraph summary and expected takeaways. We’ll respond within a week.' }
  ];

  // Controls
  const [query, setQuery] = React.useState('');
  const [category, setCategory] = React.useState<string>('All');
  const [activeTags, setActiveTags] = React.useState<string[]>([]);
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 6;

  React.useEffect(() => {
    let mounted = true;
    fetchBlogsContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  // Derived lists
  const allPosts: BlogPost[] = React.useMemo(() => {
    if (!content) return [];
    // Combine featured + posts, unique by href, and sort by date desc
    const map = new Map<string, BlogPost>();
    [...content.featured, ...content.posts].forEach((p) => map.set(p.href, p));
    return Array.from(map.values()).sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [content]);

  const filtered: BlogPost[] = React.useMemo(() => {
    let list = allPosts;
    if (category && category !== 'All') {
      list = list.filter((p) => p.category === category);
    }
    if (activeTags.length) {
      list = list.filter((p) => activeTags.every((t) => p.tags.includes(t)));
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q)) ||
          p.category.toLowerCase().includes(q)
      );
    }
    return list;
  }, [allPosts, category, activeTags, query]);

  const paged = React.useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  React.useEffect(() => { setPage(1); }, [query, category, activeTags.join('|')]);

  return (
    <div className="blogs" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="blogs-title">
          <div className="mesh" aria-hidden />
          <h1 id="blogs-title" className="title">{content?.hero.title ?? 'Blog'}</h1>
          <p className="subtitle">{heroSubtitle}</p>
          <div className="cta" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="btn secondary" href="#featured">Featured</a>
            <a className="btn secondary" href="#latest">Latest</a>
            <a className="btn secondary" href="#subscribe">Subscribe</a>
          </div>

          {/* Controls */}
          <div className="controls" style={{ marginTop: 16 }}>
            <input
              className="input"
              type="search"
              placeholder="Search articles…"
              aria-label="Search blog posts"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <select
              className="select"
              aria-label="Filter by category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {(content?.categories ?? [{ label: 'All', href: '/blog' }]).map((c: Category) => (
                <option key={c.label} value={c.label}>{c.label}</option>
              ))}
            </select>
            <button className="btn secondary" type="button" onClick={() => { setQuery(''); setCategory('All'); setActiveTags([]); }}>
              Reset
            </button>
          </div>

          {/* Tag chips */}
          {content?.tags?.length ? (
            <div className="chips" style={{ marginTop: 10 }}>
              {content.tags.map((t) => {
                const active = activeTags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() =>
                      setActiveTags((prev) =>
                        prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
                      )
                    }
                  >
                    {t}
                  </button>
                );
              })}
            </div>
          ) : null}
        </section>

        <div className="sep" />

        {/* LOADING / ERROR */}
        {error && (
          <section className="wrap">
            <h2 className="section-title">Error</h2>
            <p className="note">{error}</p>
          </section>
        )}
        {!content && !error && (
          <section className="wrap">
            <p className="note">Loading blog…</p>
          </section>
        )}

        {/* CONTENT */}
        {content && (
          <>
            {/* FEATURED */}
            {content.featured?.length ? (
              <section id="featured" className="wrap" aria-labelledby="featured-title" style={{ paddingTop: 6 }}>
                <div className="badge" aria-hidden>Editor’s picks</div>
                <h2 id="featured-title" className="section-title">Featured</h2>
                <div className="grid cards">
                  {content.featured.map((p) => (
                    <article key={p.href} className="card">
                      {p.cover && <img className="cover" src={p.cover} alt="" loading="lazy" />}
                      <div className="body">
                        <h3><a className="inline" href={p.href}>{p.title}</a></h3>
                        <p>{p.excerpt}</p>
                        <div className="meta">{formatDate(p.date)} • {p.readingTime}</div>
                        <div className="author">
                          <img className="avatar" src={p.author.avatar || ''} alt={`${p.author.name} avatar`} loading="lazy" />
                          <a className="inline" href={p.author.href || '#'}>{p.author.name}</a>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ) : null}

            {/* LATEST */}
            <section id="latest" className="wrap" aria-labelledby="latest-title">
              <h2 id="latest-title" className="section-title">Latest</h2>
              {!paged.length ? (
                <p className="note">No posts match your filters yet.</p>
              ) : (
                <>
                  <div className="grid cards">
                    {paged.map((p) => (
                      <article key={p.href} className="card">
                        {p.cover && <img className="cover" src={p.cover} alt="" loading="lazy" />}
                        <div className="body">
                          <h3><a className="inline" href={p.href}>{p.title}</a></h3>
                          <p>{p.excerpt}</p>
                          <div className="meta">
                            {p.category} • {formatDate(p.date)} • {p.readingTime}
                          </div>
                          <div className="author">
                            <img className="avatar" src={p.author.avatar || ''} alt={`${p.author.name} avatar`} loading="lazy" />
                            <a className="inline" href={p.author.href || '#'}>{p.author.name}</a>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>

                  {/* Pagination */}
                  <div className="pagination" role="navigation" aria-label="Pagination">
                    <button className="btn secondary" type="button" disabled={page <= 1} onClick={() => setPage((n) => Math.max(1, n - 1))}>
                      Previous
                    </button>
                    <span className="note">Page {page} of {Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}</span>
                    <button
                      className="btn secondary"
                      type="button"
                      disabled={page >= Math.ceil(filtered.length / PAGE_SIZE)}
                      onClick={() => setPage((n) => n + 1)}
                    >
                      Next
                    </button>
                  </div>
                </>
              )}
            </section>

            <div className="sep" />

            {/* EDITORIAL + WRITE FOR US (inline) */}
            <section className="wrap" aria-labelledby="editorial-title">
              <h2 id="editorial-title" className="section-title">{editorialTitle}</h2>
              <p className="note">{editorialText}</p>
            </section>
            <section className="wrap" aria-labelledby="write-title" style={{ paddingTop: 8 }}>
              <h2 id="write-title" className="section-title">{writeTitle}</h2>
              <p className="note">{writeText}</p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn" href="/blog/pitch">Pitch an article</a>
                <a className="btn secondary" href="/blog/style">Editorial style guide</a>
              </div>
            </section>

            <div className="sep" />

            {/* SUBSCRIBE (JSON + inline behavior) */}
            <section id="subscribe" className="wrap" aria-labelledby="subscribe-title">
              <h2 id="subscribe-title" className="section-title">Subscribe</h2>
              <p className="note">Fresh posts, no spam. Unsubscribe anytime.</p>
              <form
                className="cta"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const email = String(fd.get('email') || '').trim();
                  if (email) alert(`Subscribed: ${email}`);
                }}
              >
                <input
                  className="input"
                  type="email"
                  name="email"
                  required
                  placeholder={content.newsletter.placeholder}
                  aria-label="Email address"
                />
                <button className="btn" type="submit">{content.newsletter.ctaLabel}</button>
              </form>
            </section>

            <div className="sep" />

            {/* FAQ (inline) */}
            <section className="wrap" aria-labelledby="faq-title">
              <h2 id="faq-title" className="section-title">{faqTitle}</h2>
              <div className="grid">
                {faqs.map((f) => (
                  <details key={f.q} className="card">
                    <summary style={{ padding: 16 }}><strong>{f.q}</strong></summary>
                    <div className="body"><p style={{ margin: 0 }}>{f.a}</p></div>
                  </details>
                ))}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
