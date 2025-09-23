// src/pages/About/AboutPage.tsx
import React from 'react';
import './styles/about.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import './components/styles/hero.css';
import './components/styles/missionVision.css';
import './components/styles/leadership.css';
import './components/styles/structure.css';
import './components/styles/cultureValues.css';
import './components/styles/careersCta.css';
import './components/styles/contactCta.css';

import {
  fetchAboutContent,
  type AboutContent,
  type AboutNavItem
} from '../../lib/aboutContent';

type Theme = 'light' | 'dark';

export interface AboutPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

// ----------------------
// Local building blocks
// ----------------------
type MenuItem = AboutNavItem;
type ThemeValue =
  | 'light'
  | 'dark'
  | 'system'
  | (Record<`--${string}`, string | number> & { name?: string });

interface HeroProps {
  title: string;
  subtitle: string;
  menu: MenuItem[];
  a11yQuickNav: string;
  theme?: ThemeValue;
  className?: string;
}

const normalizeTheme = (theme?: ThemeValue) => {
  if (!theme) return { dataTheme: undefined as string | undefined, inlineVars: undefined as Record<string, string | number> | undefined };
  if (typeof theme === 'string') return { dataTheme: theme, inlineVars: undefined };
  const { name, ...vars } = theme;
  return { dataTheme: name, inlineVars: vars };
};

const Hero: React.FC<HeroProps> = ({ title, subtitle, menu, a11yQuickNav, theme, className }) => {
  const { dataTheme, inlineVars } = normalizeTheme(theme);
  return (
    <header
      className={['hero', className].filter(Boolean).join(' ')}
      role="banner"
      data-theme={dataTheme}
      style={inlineVars as React.CSSProperties}
    >
      <div className="inner">
        <h1 id="about-title" className="title">{title}</h1>
        <p className="subtitle">{subtitle}</p>

        <div className="cards" role="list" aria-label={a11yQuickNav}>
          {menu.map((item) => (
            <a key={item.href} href={item.href} className="card" role="listitem" aria-label={item.label}>
              <div className="cardBody">
                <span className="cardLabel">{item.label}</span>
                {item.desc && <span className="cardDesc">{item.desc}</span>}
              </div>
              <svg className="chev" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M9 18l6-6-6-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </a>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="mesh" />
    </header>
  );
};

const MissionVision: React.FC<{ content: AboutContent['missionVision'] }> = ({ content }) => (
  <section className="mv-wrap" aria-labelledby="mission-vision-title">
    <header className="mv-head">
      <h2 id="mission-vision-title" className="mv-title">{content.title}</h2>
      <p className="mv-sub">{content.subtitle}</p>
    </header>

    <div className="mv-grid">
      <article className="mv-card" aria-label="Mission">
        <h3 className="mv-card-title">{content.mission.title}</h3>
        <p className="mv-card-text">{content.mission.text}</p>
        <ul className="mv-list" role="list">
          {content.mission.bullets.map((b) => <li key={b}>{b}</li>)}
        </ul>
      </article>

      <article className="mv-card" aria-label="Vision">
        <h3 className="mv-card-title">{content.vision.title}</h3>
        <p className="mv-card-text">{content.vision.text}</p>
        <div className="mv-kpis" role="list" aria-label="Key outcomes">
          {content.vision.kpis.map((k) => (
            <div key={k.label} className="mv-kpi" role="listitem">
              <span className="mv-kpi-value">{k.value}</span>
              <span className="mv-kpi-label">{k.label}</span>
            </div>
          ))}
        </div>
      </article>
    </div>
  </section>
);

const Leadership: React.FC<{ content: AboutContent['leadership'] }> = ({ content }) => (
  <section className="lead-wrap" aria-labelledby="leadership-title">
    <h2 id="leadership-title" className="lead-title">{content.title}</h2>
    <p className="lead-intro">{content.intro}</p>

    <ul className="lead-grid" role="list">
      {content.leaders.map((l) => (
        <li key={l.name} className="lead-card">
          <div className="lead-avatar" aria-hidden="true">
            {l.name.split(' ').map((w) => w[0]).join('')}
          </div>
          <div>
            <h3 className="lead-name">{l.name}</h3>
            <div className="lead-role">{l.title}</div>
            <p className="lead-bio">{l.bio}</p>
          </div>
        </li>
      ))}
    </ul>

    <div className="lead-panel">
      <h4>{content.oversight.title}</h4>
      <p>{content.oversight.text}</p>
    </div>
  </section>
);

const Structure: React.FC<{ content: AboutContent['structure'] }> = ({ content }) => (
  <section className="wrap" aria-labelledby="structure-title">
    <h2 id="structure-title" className="title">{content.title}</h2>
    <p className="intro">{content.intro}</p>

    <div className="map" role="group" aria-label={content.a11y.map}>
      <div className="node">
        <h3>{content.core.title}</h3>
        <ul>{content.core.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>

      <div className="arrow" aria-hidden="true" title={content.a11y.interfaces}>⇄</div>

      <div className="node">
        <h3>{content.ventures.title}</h3>
        <ul>{content.ventures.items.map((i) => <li key={i}>{i}</li>)}</ul>
      </div>
    </div>

    <div className="notes" role="note">
      <p><strong>{content.principlesNote.split(':')[0]}:</strong> {content.principlesNote.split(':').slice(1).join(':').trim()}</p>
    </div>
  </section>
);

const CultureValues: React.FC<{ content: AboutContent['values'] }> = ({ content }) => (
  <section className="wrap" aria-labelledby="culture-title">
    <h2 id="culture-title" className="title">{content.title}</h2>
    <ul className="grid" role="list">
      {content.items.map((v) => (
        <li key={v.key} className="card">
          <h3 className="key">{v.key}</h3>
          <p className="desc">{v.desc}</p>
        </li>
      ))}
    </ul>
    <div className="footerNote" role="note">{content.footerNote}</div>
  </section>
);

const CareersCTA: React.FC<{ content: AboutContent['careers'] }> = ({ content }) => (
  <section className="wrap" aria-labelledby="careers-title">
    <h2 id="careers-title" className="title">{content.title}</h2>
    <p className="lead">{content.lead}</p>

    <ul className="team-grid" role="list" aria-label={content.a11y.teamList}>
      {content.team.map((m) => (
        <li className="member-card" key={m.name}>
          <img
            className="member-photo"
            src={m.img}
            alt={`${m.name} — ${m.role}`}
            loading="lazy"
            width={96}
            height={96}
          />
          <div className="member-body">
            <h3 className="member-name">{m.name}</h3>
            <p className="member-role">{m.role}</p>
          </div>
        </li>
      ))}
    </ul>

    <div className="box">
      <p className="lead">{content.lead}</p>
      <a className="button" href={content.cta.href}>{content.cta.label}</a>
    </div>
  </section>
);

const ContactCTA: React.FC<{ content: AboutContent['contact'] }> = ({ content }) => (
  <div className="wrap">
    <h2 id="contact-title" className="title">{content.title}</h2>
    <p className="text">{content.text}</p>
    <div className="row">
      {content.links.map((l) => (
        <a key={l.href} className="link" href={l.href}>{l.label}</a>
      ))}
    </div>
  </div>
);

// ----------------------
// Page (fetch JSON)
// ----------------------
export default function AboutPage({ theme, toggle, lang = 'en' }: AboutPageProps) {
  const isDark = theme === 'dark';
  const [content, setContent] = React.useState<AboutContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    let mounted = true;
    fetchAboutContent(lang)
      .then((c) => { if (mounted) setContent(c); })
      .catch((e) => { if (mounted) setError(e.message || String(e)); });
    return () => { mounted = false; };
  }, [lang]);

  return (
    <div
      className={isDark ? 'dark bg-neutral-950 text-white' : 'bg-white text-neutral-900'}
      data-theme={theme}
      style={{ minHeight: '100vh' }}
    >
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main" className="relative isolate" style={{ backgroundColor: isDark ? '#050508' : '#ffffff' }}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 blur-3xl">
          <div className="mx-auto h-56 w-3/4 rounded-full bg-gradient-to-tr from-indigo-500/20 via-sky-500/20 to-cyan-400/20" />
        </div>

        {error && (
          <section className="wrap">
            <h2 className="title">Error</h2>
            <p className="text">{error}</p>
          </section>
        )}

        {!content && !error && (
          <section className="wrap">
            <p className="text">Loading about…</p>
          </section>
        )}

        {content && (
          <>
            <Hero
              title={content.hero.title}
              subtitle={content.hero.subtitle}
              menu={content.hero.nav}
              a11yQuickNav={content.hero.a11y.quickNav}
              theme={theme}
            />

            <section id="mission-vision" aria-labelledby="mission-vision-title" className="section">
              <MissionVision content={content.missionVision} />
            </section>

            <section id="leadership" aria-labelledby="leadership-title" className="section">
              <Leadership content={content.leadership} />
            </section>

            <section id="structure" aria-labelledby="structure-title" className="section">
              <Structure content={content.structure} />
            </section>

            <section id="culture" aria-labelledby="culture-title" className="section">
              <CultureValues content={content.values} />
            </section>

            <section id="careers" aria-labelledby="careers-title" className="section">
              <CareersCTA content={content.careers} />
            </section>

            <section id="contact" aria-labelledby="contact-title" className="section">
              <ContactCTA content={content.contact} />
            </section>
          </>
        )}
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
