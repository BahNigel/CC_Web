// src/pages/Community/CommunityPage.tsx
import React from 'react';
import './styles/community.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchCommunityContent,
  type CommunityContent,
  type DiscussionItem,
  type EventItem,
  type RepoItem,
  type ChannelItem,
  type AmbassadorItem,
} from '../../lib/communityContent';

type Theme = 'light' | 'dark';

export interface CommunityPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

export default function CommunityPage({ theme, toggle, lang = 'en' }: CommunityPageProps) {
  const [content, setContent] = React.useState<CommunityContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const isDark = theme === 'dark';

  // Intentional inline copy (not in JSON)
  const heroSubtitle =
    'Learn together. Build together. A welcoming space for engineers, designers, and operators who ship reliable, secure, and lovable software.';
  const joinTitle = 'Join the community';
  const joinText =
    'Come say hi! Whether you’re new to the stack or a seasoned architect, there’s a place for you here.';
  const moderationTitle = 'Moderation & Code of Conduct';
  const moderationPledge =
    'We foster a high-trust environment—respect first, curiosity over judgment, and zero tolerance for harassment.';
  const faqTitle = 'FAQs';
  const faqs = [
    {
      q: 'Do I need to be a paying customer to join?',
      a: 'No—our community is open to anyone who aligns with our values and Code of Conduct.',
    },
    {
      q: 'Are events recorded?',
      a: 'Most events are recorded and summarized. We share links in #announcements within 48 hours.',
    },
    {
      q: 'How do I become an ambassador?',
      a: 'Start by helping in channels, writing guides, or mentoring. We nominate contributors quarterly.',
    },
  ];

  // Example inline leaderboard data (kept out of JSON on purpose)
  const leaderboard = [
    { name: 'A. Mensah', contributions: 42, kudos: 118 },
    { name: 'N. Bah', contributions: 37, kudos: 102 },
    { name: 'M. Chen', contributions: 29, kudos: 95 },
    { name: 'S. Diallo', contributions: 24, kudos: 80 },
  ];

  React.useEffect(() => {
    let mounted = true;
    fetchCommunityContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  return (
    <div className="community" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="community-title">
          <div className="mesh" aria-hidden />
          <h1 id="community-title" className="title">
            {content?.hero.title ?? 'Community'}
          </h1>
          <p className="subtitle">{heroSubtitle}</p>
          <div className="cta" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="btn secondary" href="#stats">Stats</a>
            <a className="btn secondary" href="#channels">Channels</a>
            <a className="btn secondary" href="#discussions">Discussions</a>
            <a className="btn secondary" href="#events">Events</a>
            <a className="btn secondary" href="#ambassadors">Ambassadors</a>
            <a className="btn secondary" href="#repos">Open Source</a>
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
            <p className="note">Loading community…</p>
          </section>
        )}

        {/* CONTENT */}
        {content && (
          <>
            {/* STATS */}
            <section id="stats" className="wrap" aria-labelledby="stats-title">
              <div className="badge" aria-hidden>Live snapshot</div>
              <h2 id="stats-title" className="section-title">Stats</h2>
              <div className="grid cards">
                {content.stats.map((s) => (
                  <div key={s.label} className="card" aria-label={`${s.label}: ${s.value}`}>
                    <h3 style={{ fontSize: '1.6rem', margin: 0 }}>{s.value}</h3>
                    <p className="note" style={{ marginTop: 6 }}>{s.label}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* CHANNELS */}
            <section id="channels" className="wrap" aria-labelledby="channels-title" style={{ paddingTop: 18 }}>
              <h2 id="channels-title" className="section-title">Channels</h2>
              <div className="grid cards">
                {content.channels.map((ch: ChannelItem) => (
                  <article key={ch.href} className="card">
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span className="chip">{ch.label}</span>
                      <a className="inline" href={ch.href}>Enter</a>
                    </h3>
                    {ch.desc && <p>{ch.desc}</p>}
                  </article>
                ))}
              </div>
            </section>

            {/* FEATURED DISCUSSIONS */}
            <section id="discussions" className="wrap" aria-labelledby="discussions-title">
              <h2 id="discussions-title" className="section-title">Featured Discussions</h2>
              <div className="grid cards">
                {content.discussions.map((d: DiscussionItem) => (
                  <article key={d.href} className="card">
                    <h3>{d.title}</h3>
                    {d.tags && (
                      <div className="chips" aria-label="tags">
                        {d.tags.map((t) => <span key={t} className="chip">{t}</span>)}
                      </div>
                    )}
                    <div className="cta" style={{ marginTop: 10 }}>
                      <a className="btn" href={d.href}>Open thread</a>
                      <a className="btn secondary" href={`${d.href}?subscribe=1`}>Subscribe</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* UPCOMING EVENTS */}
            <section id="events" className="wrap" aria-labelledby="events-title">
              <h2 id="events-title" className="section-title">Upcoming Events</h2>
              <div className="row">
                {content.events.map((ev: EventItem) => (
                  <article key={ev.href} className="card">
                    <h3>{ev.title}</h3>
                    <p className="note">{ev.date}{ev.time ? ` • ${ev.time}` : ''}</p>
                    <div className="cta">
                      <a className="btn" href={ev.href}>Details</a>
                      <a className="btn secondary" href={`${ev.href}?add=calendar`}>Add to calendar</a>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* AMBASSADORS */}
            <section id="ambassadors" className="wrap" aria-labelledby="ambassadors-title">
              <h2 id="ambassadors-title" className="section-title">Ambassadors</h2>
              <div className="grid cards">
                {content.ambassadors.map((a: AmbassadorItem) => (
                  <article key={a.href} className="card" style={{ display: 'grid', gridTemplateColumns: '48px 1fr', gap: 12 }}>
                    <img
                      className="avatar"
                      src={a.avatar || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///ywAAAAAAQABAAACAUwAOw=='}
                      alt={`${a.name} avatar`}
                      loading="lazy"
                      width={40}
                      height={40}
                    />
                    <div>
                      <h3 style={{ marginBottom: 2 }}>{a.name}</h3>
                      <p className="note" style={{ margin: 0 }}>{a.role}</p>
                      <div className="cta" style={{ marginTop: 10 }}>
                        <a className="btn secondary" href={a.href}>Profile</a>
                        <a className="btn" href={`${a.href}?message=1`}>Message</a>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>

            {/* OPEN SOURCE */}
            <section id="repos" className="wrap" aria-labelledby="repos-title">
              <h2 id="repos-title" className="section-title">Open-source Repos</h2>
              <div className="grid cards">
                {content.repos.map((r: RepoItem) => (
                  <article key={r.href} className="card">
                    <h3>{r.name}</h3>
                    <p>{r.desc}</p>
                    <a className="inline" href={r.href}>View repo</a>
                  </article>
                ))}
              </div>
            </section>

            <div className="sep" />

            {/* LEADERBOARD (inline demo) */}
            <section className="wrap" aria-labelledby="leaderboard-title">
              <h2 id="leaderboard-title" className="section-title">Leaderboard (last 30 days)</h2>
              <div className="card" role="table" aria-label="Top contributors">
                <div className="table">
                  <div className="th">Member</div>
                  <div className="th">Contributions</div>
                  <div className="th">Kudos</div>
                  {leaderboard.map((row) => (
                    <div key={row.name} className="tr" role="row">
                      <div className="cell" role="cell" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className="chip">{row.name}</span>
                      </div>
                      <div className="cell" role="cell">{row.contributions}</div>
                      <div className="cell" role="cell">{row.kudos}</div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <div className="sep" />

            {/* JOIN + MODERATION (inline) */}
            <section className="wrap" aria-labelledby="join-title">
              <h2 id="join-title" className="section-title">{joinTitle}</h2>
              <p className="note">{joinText}</p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn" href="/community/join">Create account</a>
                <a className="btn secondary" href="/community/code-of-conduct">Read Code of Conduct</a>
              </div>
            </section>

            <section className="wrap" aria-labelledby="moderation-title" style={{ paddingTop: 8 }}>
              <h2 id="moderation-title" className="section-title">{moderationTitle}</h2>
              <p className="note">{moderationPledge}</p>
              <div className="cta" style={{ marginTop: 10 }}>
                <a className="btn secondary" href="/community/moderation">Moderation guidelines</a>
                <a className="btn secondary" href="/community/report">Report an issue</a>
              </div>
            </section>

            <div className="sep" />

            {/* NEWSLETTER (JSON + inline behavior) */}
            <section className="wrap" aria-labelledby="newsletter-title">
              <h2 id="newsletter-title" className="section-title">Monthly digest</h2>
              <p className="note">Top threads, event replays, and open-source highlights.</p>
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
