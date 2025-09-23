// src/pages/Resources/ResourcesPage.tsx
import React from 'react';
import './styles/resources.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchResourcesContent,
  type ResourcesContent,
  type CardItem,
} from '../../lib/resourcesContent';

type Theme = 'light' | 'dark';

export interface ResourcesPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

export default function ResourcesPage({ theme, toggle, lang = 'en' }: ResourcesPageProps) {
  const isDark = theme === 'dark';
  const [content, setContent] = React.useState<ResourcesContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Some copy is deliberately inline (NOT in JSON)
  const heroSubtitle =
    'Curated guides, checklists, and templates to help you build reliable, secure, and lovable software.';
  const newsletterTitle = 'Get new resources monthly';
  const faqTitle = 'FAQs';
  const faqs: { q: string; a: string }[] = [
    {
      q: 'Can I use these resources in my team?',
      a: 'Yes—most are licensed for internal use. Please attribute if shared publicly.',
    },
    {
      q: 'How often do you update content?',
      a: 'We revise quarterly and after major framework or cloud changes.',
    },
    {
      q: 'Where do videos live?',
      a: 'We host them on our site and mirror to a private channel for uptime.',
    },
  ];

  React.useEffect(() => {
    let mounted = true;
    fetchResourcesContent(lang)
      .then((c) => {
        if (!mounted) return;
        setContent(c);
      })
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => {
      mounted = false;
    };
  }, [lang]);

  return (
    <div className="resources" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="resources-title">
          <div className="mesh" aria-hidden />
          <h1 id="resources-title" className="title">
            {content?.hero.title ?? 'Resources'}
          </h1>
          <p className="subtitle">{heroSubtitle}</p>
          <div className="cta" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="btn secondary" href="#featured">Featured</a>
            <a className="btn secondary" href="#guides">Guides</a>
            <a className="btn secondary" href="#videos">Videos</a>
            <a className="btn secondary" href="#links">Collections</a>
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
            <p className="note">Loading resources…</p>
          </section>
        )}

        {/* CONTENT */}
        {content && (
          <>
            {/* FEATURED */}
            <section id="featured" className="wrap section" aria-labelledby="featured-title">
              <div className="badge" aria-hidden>New & Popular</div>
              <h2 id="featured-title" className="section-title">Featured</h2>
              <div className="grid cards">
                {content.featured.map((c: CardItem) => (
                  <article key={c.href} className="card">
                    <h3>{c.title}</h3>
                    <p>{c.desc}</p>
                    <a href={c.href} aria-label={`${c.title} - open`}>
                      Read
                      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden focusable="false">
                        <path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </a>
                  </article>
                ))}
              </div>
            </section>

            {/* GUIDES */}
            <section id="guides" className="wrap section" aria-labelledby="guides-title">
              <h2 id="guides-title" className="section-title">Guides</h2>
              <div className="grid cards">
                {content.guides.map((g) => (
                  <article key={g.href} className="card">
                    <h3>{g.title}</h3>
                    <p>{g.desc}</p>
                    <a href={g.href}>Open guide</a>
                  </article>
                ))}
              </div>
            </section>

            {/* VIDEOS */}
            <section id="videos" className="wrap section videos" aria-labelledby="videos-title">
              <h2 id="videos-title" className="section-title">Videos</h2>
              <div className="row">
                {content.videos.map((v) => (
                  <article key={v.href} className="video">
                    <h3>{v.title}</h3>
                    <div className="meta">Length: {v.length}</div>
                    <div className="cta">
                      <a className="btn" href={v.href}>Watch</a>
                      <a className="btn secondary" href={`${v.href}?download=1`}>Download</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* LINK COLLECTIONS */}
            <section id="links" className="wrap section" aria-labelledby="links-title">
              <h2 id="links-title" className="section-title">Collections</h2>
              <div className="links">
                {content.links.categories.map((cat) => (
                  <div key={cat.title} className="group">
                    <h4>{cat.title}</h4>
                    <nav aria-label={cat.title}>
                      {cat.items.map((it) => (
                        <a key={it.href} href={it.href}>{it.label}</a>
                      ))}
                    </nav>
                  </div>
                ))}
              </div>
            </section>

            <div className="sep" />

            {/* NEWSLETTER (mix of JSON + inline copy) */}
            <section className="wrap section" aria-labelledby="newsletter-title">
              <h2 id="newsletter-title" className="section-title">{newsletterTitle}</h2>
              <p className="note">
                No spam—just high-quality updates, new checklists, and the occasional teardown.
              </p>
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

            {/* FAQ (intentionally NOT from JSON) */}
            <section className="wrap section" aria-labelledby="faq-title">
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
