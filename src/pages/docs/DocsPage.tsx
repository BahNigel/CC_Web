// src/pages/Docs/DocsPage.tsx
import React from 'react';
import './styles/docs.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchDocsContent,
  type DocsContent,
  type CardItem,
  type ApiGroup,
  type SdkItem,
  type ChangelogItem,
} from '../../lib/docsContent';

type Theme = 'light' | 'dark';

export interface DocsPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

export default function DocsPage({ theme, toggle, lang = 'en' }: DocsPageProps) {
  const [content, setContent] = React.useState<DocsContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Inline copy (intentionally NOT in JSON)
  const heroSubtitle =
    'From first request to production: opinionated quickstarts, deep guides, and a clean API reference.';
  const contributeTitle = 'Contribute';
  const contributeText =
    'Docs thrive with community input. Fix a typo, add a snippet, or propose a whole new guide—your PRs make the docs better for everyone.';
  const supportTitle = 'Need help?';
  const supportText =
    'Open a discussion for guidance, or file a support ticket for time-sensitive issues. We usually reply within one business day.';
  const faqTitle = 'FAQs';
  const faqs = [
    { q: 'Which SDK should I use?', a: 'Pick the language your service already runs in. JS for Node/Edge, Python for data/backend, Go for CLIs/microservices.' },
    { q: 'Do you support OAuth or API keys?', a: 'Both. Start with OAuth for user-level access; use service tokens for server-to-server.' },
    { q: 'How stable are endpoints?', a: 'v1 is stable with deprecation notices; breaking changes ship in v2+ with migration guides.' }
  ];

  React.useEffect(() => {
    let mounted = true;
    fetchDocsContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  return (
    <div className="docs" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="docs-title">
          <div className="mesh" aria-hidden />
          <h1 id="docs-title" className="title">{content?.hero.title ?? 'Documentation'}</h1>
          <p className="subtitle">{heroSubtitle}</p>

          {/* Search + quick nav */}
          <form
            className="searchbar"
            role="search"
            onSubmit={(e) => {
              e.preventDefault();
              const fd = new FormData(e.currentTarget);
              const q = String(fd.get('q') || '').trim();
              if (q) window.location.href = `/search?q=${encodeURIComponent(q)}`;
            }}
          >
            <input
              className="input"
              type="search"
              name="q"
              placeholder={content?.hero.search.placeholder ?? 'Search docs…'}
              aria-label="Search docs"
            />
            <button className="btn" type="submit">Search</button>
            <span className="kbd" aria-hidden>⌘K</span>
          </form>

          <div className="cta" role="group" aria-label={content?.hero.a11y.quickNav} style={{ marginTop: 12 }}>
            <a className="btn secondary" href="#quickstarts">Quickstarts</a>
            <a className="btn secondary" href="#guides">Guides</a>
            <a className="btn secondary" href="#api">API</a>
            <a className="btn secondary" href="#sdks">SDKs</a>
            <a className="btn secondary" href="#collections">Collections</a>
            <a className="btn secondary" href="#changelog">Changelog</a>
          </div>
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
            <p className="note">Loading docs…</p>
          </section>
        )}

        {/* CONTENT */}
        {content && (
          <>
            {/* STATS */}
            <section className="wrap" aria-labelledby="stats-title">
              <div className="badge" aria-hidden>At a glance</div>
              <h2 id="stats-title" className="section-title">Highlights</h2>
              <div className="grid cards">
                {content.stats.map((s) => (
                  <div key={s.label} className="card" aria-label={`${s.label}: ${s.value}`}>
                    <h3 style={{ fontSize: '1.6rem', margin: 0 }}>{s.value}</h3>
                    <p className="note" style={{ marginTop: 6 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* QUICKSTARTS */}
            <section id="quickstarts" className="wrap" aria-labelledby="quickstarts-title" style={{ paddingTop: 18 }}>
              <h2 id="quickstarts-title" className="section-title">Quickstarts</h2>
              <div className="grid cards">
                {content.quickstarts.map((c: CardItem) => (
                  <article key={c.href} className="card">
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                    <a className="inline" href={c.href}>Open quickstart</a>
                  </article>
                ))}
              </div>
            </section>

            {/* GUIDES */}
            <section id="guides" className="wrap" aria-labelledby="guides-title">
              <h2 id="guides-title" className="section-title">Guides</h2>
              <div className="grid cards">
                {content.guides.map((g: CardItem) => (
                  <article key={g.href} className="card">
                    <h3>{g.title}</h3>
                    <p>{g.desc}</p>
                    <a className="inline" href={g.href}>Read guide</a>
                  </article>
                ))}
              </div>
            </section>

            {/* COLLECTIONS */}
            <section id="collections" className="wrap" aria-labelledby="collections-title">
              <h2 id="collections-title" className="section-title">Collections</h2>
              <div className="grid cards">
                {content.collections.map((cat) => (
                  <article key={cat.title} className="card">
                    <h3>{cat.title}</h3>
                    <nav aria-label={cat.title}>
                      {cat.items.map((it) => (
                        <a key={it.href} className="inline" href={it.href} style={{ display: 'block', marginTop: 6 }}>
                          {it.label}
                        </a>
                      ))}
                    </nav>
                  </article>
                ))}
              </div>
            </section>

            {/* API REFERENCE */}
            <section id="api" className="wrap" aria-labelledby="api-title">
              <h2 id="api-title" className="section-title">API Reference</h2>
              {content.api.groups.map((group: ApiGroup) => (
                <article key={group.title} className="card" aria-labelledby={`api-${group.title}`}>
                  <h3 id={`api-${group.title}`} style={{ marginBottom: 6 }}>{group.title}</h3>
                  <div className="api-table" role="table" aria-label={`${group.title} endpoints`}>
                    <div className="th">Method</div>
                    <div className="th">Path</div>
                    <div className="th">Docs</div>
                    {group.endpoints.map((e) => (
                      <div key={e.href} className="tr" role="row">
                        <div className="cell" role="cell"><span className={`method ${e.method}`}>{e.method}</span></div>
                        <div className="cell" role="cell">
                          <code className="kbd" style={{ fontWeight: 600 }}>{e.path}</code>
                          <div className="note" style={{ marginTop: 4 }}>{e.desc}</div>
                        </div>
                        <div className="cell" role="cell">
                          <a className="inline" href={e.href}>Open</a>
                        </div>
                      </div>
                    ))}
                  </div>
                </article>
              ))}
            </section>

            {/* SDKS */}
            <section id="sdks" className="wrap" aria-labelledby="sdks-title">
              <h2 id="sdks-title" className="section-title">SDKs</h2>
              <div className="grid cards">
                {content.sdks.map((s: SdkItem) => (
                  <article key={s.href} className="card">
                    <h3>{s.lang}</h3>
                    <p className="note" style={{ margin: 0 }}>{s.pkg}</p>
                    <div className="kbd" style={{ marginTop: 8 }}>{s.install}</div>
                    <div className="cta" style={{ marginTop: 10 }}>
                      <a className="btn" href={s.href}>Docs</a>
                      <a className="btn secondary" href={`${s.href}?examples=1`}>Examples</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <div className="sep" />

            {/* CHANGELOG */}
            <section id="changelog" className="wrap" aria-labelledby="changelog-title">
              <h2 id="changelog-title" className="section-title">Changelog</h2>
              <div className="grid">
                {content.changelog.map((c: ChangelogItem) => (
                  <article key={c.href} className="card">
                    <h3 style={{ marginBottom: 6 }}>{c.version}</h3>
                    <p className="note" style={{ margin: 0 }}>{c.date}</p>
                    <p style={{ marginTop: 8 }}>{c.summary}</p>
                    <a className="inline" href={c.href}>Release notes</a>
                  </article>
                ))}
              </div>
            </section>

            <div className="sep" />

            {/* CONTRIBUTE (inline) */}
            <section className="wrap" aria-labelledby="contribute-title">
              <h2 id="contribute-title" className="section-title">{contributeTitle}</h2>
              <p className="note">{contributeText}</p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn" href="/docs/contributing">Contributor guide</a>
                <a className="btn secondary" href="/docs/style">Docs style guide</a>
              </div>
            </section>

            {/* SUPPORT (inline) */}
            <section className="wrap" aria-labelledby="support-title" style={{ paddingTop: 8 }}>
              <h2 id="support-title" className="section-title">{supportTitle}</h2>
              <p className="note">{supportText}</p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn" href="/community/discussions">Open a discussion</a>
                <a className="btn secondary" href="/support/ticket">File a ticket</a>
              </div>
            </section>

            <div className="sep" />

            {/* NEWSLETTER (JSON + inline behavior) */}
            <section className="wrap" aria-labelledby="newsletter-title">
              <h2 id="newsletter-title" className="section-title">Docs updates</h2>
              <p className="note">New guides, examples, and API releases—no spam.</p>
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
                    <summary><strong>{f.q}</strong></summary>
                    <p style={{ marginTop: 8 }}>{f.a}</p>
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
