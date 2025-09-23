// src/pages/Media/MediaPage.tsx
import React from 'react';
import './styles/media.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchMediaContent,
  type MediaContent,
  type ReleaseItem,
  type CoverageItem,
  type AssetItem,
  type LogoItem,
  type VideoItem,
  type PodcastItem,
} from '../../lib/mediaContent';

type Theme = 'light' | 'dark';

export interface MediaPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

export default function MediaPage({ theme, toggle, lang = 'en' }: MediaPageProps) {
  const [content, setContent] = React.useState<MediaContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Inline copy (intentionally NOT in JSON)
  const heroSubtitle =
    'Press resources, brand assets, and story-ready updates—built for journalists, creators, and partners.';
  const guidelinesTitle = 'Brand & Editorial Guidelines';
  const guidelinesText =
    'Use our logos as provided (don’t stretch or recolor), include clear space, and prefer product screenshots over mockups. Quotes may be trimmed for length; please keep meaning intact.';
  const processTitle = 'Interview & Press Process';
  const processText =
    'For interviews, email us with topic, audience, and recording details. We respond within 1 business day and can provide founder bios, product demos, and B-roll on request.';
  const faqTitle = 'FAQs';
  const faqs = [
    { q: 'Can I modify your logo?', a: 'Please don’t. You can resize proportionally and choose light/dark/mono variants.' },
    { q: 'Do you have product footage?', a: 'Yes—see Press Kit for screenshots and B-roll. More on request.' },
    { q: 'Who can speak on record?', a: 'Our CEO and Head of Engineering are primary spokespeople; others available for technical topics.' }
  ];

  React.useEffect(() => {
    let mounted = true;
    fetchMediaContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  return (
    <div className="name" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="media-title">
          <div className="mesh" aria-hidden />
          <h1 id="media-title" className="title">{content?.hero.title ?? 'Media'}</h1>
          <p className="subtitle">{heroSubtitle}</p>
          <div className="cta" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="btn secondary" href="#releases">Press Releases</a>
            <a className="btn secondary" href="#coverage">Coverage</a>
            <a className="btn secondary" href="#press-kit">Press Kit</a>
            <a className="btn secondary" href="#brand">Brand Assets</a>
            <a className="btn secondary" href="#videos">Videos</a>
            <a className="btn secondary" href="#podcasts">Podcasts</a>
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
            <p className="note">Loading media…</p>
          </section>
        )}

        {/* CONTENT */}
        {content && (
          <>
            {/* HIGHLIGHTS */}
            <section className="wrap" aria-labelledby="highlights-title">
              <div className="badge" aria-hidden>At a glance</div>
              <h2 id="highlights-title" className="section-title">Highlights</h2>
              <div className="grid cards">
                {content.highlights.map((s) => (
                  <div key={s.label} className="card" aria-label={`${s.label}: ${s.value}`}>
                    <h3 style={{ fontSize: '1.6rem', margin: 0 }}>{s.value}</h3>
                    <p className="note" style={{ marginTop: 6 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* PRESS RELEASES */}
            <section id="releases" className="wrap" aria-labelledby="releases-title" style={{ paddingTop: 18 }}>
              <h2 id="releases-title" className="section-title">Press Releases</h2>
              <div className="list">
                <div>
                  {content.releases.map((r: ReleaseItem) => (
                    <article key={r.href} className="item">
                      <h3 style={{ marginBottom: 6 }}>
                        <a className="inline" href={r.href}>{r.title}</a>
                      </h3>
                      <div className="meta">{r.date}</div>
                      <p style={{ marginTop: 6 }}>{r.summary}</p>
                    </article>
                  ))}
                </div>
                <aside className="card" aria-label="Press process">
                  <h3>{processTitle}</h3>
                  <p>{processText}</p>
                  <div className="cta" style={{ marginTop: 10 }}>
                    <a className="btn" href={content.contacts.pressFormHref}>Request interview</a>
                    <a className="btn secondary" href={`mailto:${content.contacts.pressEmail}`}>Email press</a>
                  </div>
                </aside>
              </div>
            </section>

            {/* COVERAGE */}
            <section id="coverage" className="wrap" aria-labelledby="coverage-title">
              <h2 id="coverage-title" className="section-title">News & Mentions</h2>
              <div className="grid cards">
                {content.coverage.map((c: CoverageItem) => (
                  <article key={c.href} className="card">
                    <h3>{c.title}</h3>
                    <p className="meta">{c.outlet} • {c.date}</p>
                    <a className="inline" href={c.href}>Read article</a>
                  </article>
                ))}
              </div>
            </section>

            {/* PRESS KIT */}
            <section id="press-kit" className="wrap" aria-labelledby="presskit-title">
              <h2 id="presskit-title" className="section-title">Press Kit</h2>
              <div className="assets">
                {content.pressKit.assets.map((a: AssetItem) => (
                  <a key={a.href} className="card" href={a.href}>
                    <h3>{a.label}</h3>
                    <p className="note">{a.size}</p>
                  </a>
                ))}
              </div>
              <div className="cta" style={{ marginTop: 12 }}>
                {/* Inline-only "download all" (not in JSON) */}
                <a className="btn" href="/media/press-kit/press-kit.zip">Download all</a>
              </div>
            </section>

            {/* BRAND ASSETS */}
            <section id="brand" className="wrap" aria-labelledby="brand-title">
              <h2 id="brand-title" className="section-title">Brand Assets</h2>
              <p className="note" style={{ marginBottom: 10 }}>
                {/* Inline brand guidance text */}
                <strong>{guidelinesTitle}:</strong> {guidelinesText}
              </p>
              <div className="logo-grid">
                {content.logos.items.map((l: LogoItem) => (
                  <article key={l.href} className="logo-card">
                    {l.preview ? (
                      <img src={l.preview} alt={`${l.label} preview`} loading="lazy" />
                    ) : (
                      <div style={{ height: 120, background: 'var(--surface)' }} aria-hidden />
                    )}
                    <div className="body">
                      <h3 style={{ margin: 0 }}>{l.label}</h3>
                      <div className="variant">Variant: {l.variant}</div>
                      <div className="cta" style={{ marginTop: 10 }}>
                        <a className="btn secondary" href={l.href}>Download</a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* VIDEOS */}
            <section id="videos" className="wrap" aria-labelledby="videos-title">
              <h2 id="videos-title" className="section-title">Videos</h2>
              <div className="row">
                {content.videos.map((v: VideoItem) => (
                  <article key={v.href} className="card">
                    <h3>{v.title}</h3>
                    <p className="meta">{v.platform ?? 'Video'} • {v.length}</p>
                    <div className="cta">
                      <a className="btn" href={v.href}>Watch</a>
                      <a className="btn secondary" href={`${v.href}?download=1`}>Download</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* PODCASTS */}
            <section id="podcasts" className="wrap" aria-labelledby="podcasts-title">
              <h2 id="podcasts-title" className="section-title">Podcasts</h2>
              <div className="row">
                {content.podcasts.map((p: PodcastItem) => (
                  <article key={p.href} className="card">
                    <h3>{p.title}</h3>
                    <p className="meta">Audio • {p.length}</p>
                    <div className="cta">
                      <a className="btn" href={p.href}>Listen</a>
                      <a className="btn secondary" href={`${p.href}?download=1`}>Download</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            <div className="sep" />

            {/* PRESS LIST (JSON + inline behavior) */}
            <section className="wrap" aria-labelledby="presslist-title">
              <h2 id="presslist-title" className="section-title">Press list</h2>
              <p className="note">Get embargoed releases and interview availability first.</p>
              <form
                className="cta"
                onSubmit={(e) => {
                  e.preventDefault();
                  const fd = new FormData(e.currentTarget);
                  const email = String(fd.get('email') || '').trim();
                  if (email) alert(`Subscribed press: ${email}`);
                }}
              >
                <input
                  className="input"
                  type="email"
                  name="email"
                  required
                  placeholder={content.subscribe.placeholder}
                  aria-label="Email address"
                />
                <button className="btn" type="submit">{content.subscribe.ctaLabel}</button>
              </form>
            </section>

            <div className="sep" />

            {/* CONTACT + FAQ (inline) */}
            <section className="wrap" aria-labelledby="contact-title">
              <h2 id="contact-title" className="section-title">Media Contacts</h2>
              <p className="note">
                For time-sensitive requests, email <a className="inline" href={`mailto:${content.contacts.pressEmail}`}>{content.contacts.pressEmail}</a> or use our form.
              </p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn" href={content.contacts.pressFormHref}>Media inquiry form</a>
                <a className="btn secondary" href={`mailto:${content.contacts.pressEmail}`}>Email press</a>
              </div>
            </section>

            <section className="wrap" aria-labelledby="faq-title" style={{ paddingTop: 8 }}>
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
