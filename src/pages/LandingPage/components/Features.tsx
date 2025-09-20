import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/Features.css";

/* -----------------------------
   Types & Feature Catalog
------------------------------ */
type Feature = {
  key: string;
  title: string;
  blurb: string;
  bullets?: string[];
  badge?: string;
  icon: React.ReactNode;
  href?: string;
  category: "platform" | "community" | "commerce";
};

const Icons = {
  Shield: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M12 3 4 6v6c0 5 3.5 9 8 9s8-4 8-9V6z" />
    </svg>
  ),
  Zap: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M13 2 3 14h7l-1 8 11-12h-7l0-8z" />
    </svg>
  ),
  Layers: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="m12 3 9 5-9 5-9-5 9-5Zm0 8 9 5-9 5-9-5 9-5Z" />
    </svg>
  ),
  Users: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M7 14a4 4 0 1 1 3.9-5M17 14a4 4 0 1 0-3.9-5M2 21a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5M11 21a5 5 0 0 1 5-5h1a5 5 0 0 1 5 5" />
    </svg>
  ),
  Globe: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm0-16c2.5 0 4.5 3.1 4.5 7S14.5 19 12 19 7.5 15.9 7.5 12 9.5 5 12 5Zm8 7H4" />
    </svg>
  ),
  Bag: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M6 7V6a6 6 0 1 1 12 0v1M3 7h18l-1.2 13a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-1.8L3 7Z" />
    </svg>
  ),
  Heart: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M12 21s-7-4.35-9.5-8.22A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6.78C19 16.65 12 21 12 21Z" />
    </svg>
  ),
  Chart: (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <path d="M3 3v18h18M7 15v3M11 11v7M15 7v11M19 5v13" />
    </svg>
  ),
};

const FEATURES: Feature[] = [
  {
    key: "secure-auth",
    title: "Secure Accounts",
    blurb: "Modern authentication, role-based access, and audit trails.",
    bullets: ["Email/OTP & social sign-in", "MFA-ready flows", "Activity logs"],
    icon: Icons.Shield,
    badge: "Security",
    category: "platform",
  },
  {
    key: "fast-performance",
    title: "Fast & Reliable",
    blurb: "Optimized APIs, caching, and background workers you can trust.",
    bullets: ["Global CDN", "Retry & circuit-breakers", "Real-time updates"],
    icon: Icons.Zap,
    badge: "Performance",
    category: "platform",
  },
  {
    key: "modular-stack",
    title: "Modular Stack",
    blurb: "Clean architecture that scales from first users to thousands.",
    bullets: ["Micro-ready boundaries", "Typed contracts", "CI/CD guardrails"],
    icon: Icons.Layers,
    category: "platform",
  },
  {
    key: "community-hubs",
    title: "Community Hubs",
    blurb: "Spaces for small groups, counseling, and uplifting content.",
    bullets: ["Private groups", "Events & reminders", "Content playlists"],
    icon: Icons.Users,
    badge: "New",
    category: "community",
  },
  {
    key: "multilingual",
    title: "Multilingual by Design",
    blurb: "Reach people in their language with smart translation.",
    bullets: ["Auto-detect & translate", "RTL/LTR support", "Localized UI"],
    icon: Icons.Globe,
    category: "community",
  },
  {
    key: "shop-listings",
    title: "Shop Listings",
    blurb: "Let sellers list products with delivery or pickup options.",
    bullets: ["Door-to-door & in-store", "Inventory basics", "Payment-ready"],
    icon: Icons.Bag,
    category: "commerce",
  },
  {
    key: "donations",
    title: "Giving & Support",
    blurb: "Simple ways to fund causes that matter to your community.",
    bullets: ["One-time or recurring", "Receipts & reports", "Goal trackers"],
    icon: Icons.Heart,
    category: "commerce",
  },
  {
    key: "insights",
    title: "Insights & Reports",
    blurb: "Know what’s working with friendly dashboards.",
    bullets: ["Engagement metrics", "Sales summaries", "Exports & APIs"],
    icon: Icons.Chart,
    category: "commerce",
  },
];

/* -----------------------------
   Helpers
------------------------------ */
function useTilt() {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -6;
      const ry = ((x / rect.width) - 0.5) * 6;
      el.style.setProperty("--rx", `${rx}deg`);
      el.style.setProperty("--ry", `${ry}deg`);
    };
    const onLeave = () => {
      el.style.setProperty("--rx", `0deg`);
      el.style.setProperty("--ry", `0deg`);
    };
    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);
  return ref;
}

const CATS = [
  { key: "all", label: "All" },
  { key: "platform", label: "Platform" },
  { key: "community", label: "Community" },
  { key: "commerce", label: "Commerce" },
] as const;

type CatKey = (typeof CATS)[number]["key"];

/* -----------------------------
   Main Component
------------------------------ */
export default function FeaturesSection({ theme }: { theme: any}) {
  const [active, setActive] = useState<CatKey>("all");
  const items = useMemo(
    () => FEATURES.filter(f => active === "all" ? true : f.category === active),
    [active]
  );

  return (
    <section className={`ftr-wrap ${theme === 'dark' ? 'f--dark' : 'f--light'}`}>
      <div className="ftr-bg" aria-hidden="true" />
      <header className="ftr-head">
        <h2 id="ftr-title" className="ftr-title">Features that do the heavy lifting</h2>
        <p className="ftr-subtitle">Thoughtful defaults, powerful options — ready for real people and real work.</p>

        <div className="ftr-pills" role="tablist" aria-label="Feature categories">
          {CATS.map(c => (
            <button
              key={c.key}
              role="tab"
              aria-selected={active === c.key}
              className={`ftr-pill ${active === c.key ? "is-active" : ""}`}
              onClick={() => setActive(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </header>

      <div className="ftr-grid">
        {items.map((f, i) => (
          <FeatureCard key={f.key} f={f} idx={i} />
        ))}
      </div>

      <div className="ftr-cta">
        <a href="#get-started" className="ftr-btn ftr-btn--primary">Get Started</a>
        <a href="#docs" className="ftr-btn ftr-btn--ghost">View Docs</a>
      </div>
    </section>
  );
}

/* -----------------------------
   Card
------------------------------ */
function FeatureCard({ f, idx }: { f: Feature; idx: number }) {
  const tiltRef = useTilt();

  return (
    <article
      className="ftr-card"
      style={{ ["--delay" as any]: `${idx * 60}ms` }}
      tabIndex={0}
      ref={tiltRef as any}
      aria-labelledby={`ftr-${f.key}-title`}
    >
      <div className="ftr-card__border" />
      <div className="ftr-card__glow" />

      <div className="ftr-card__top">
        {f.badge && <span className="ftr-badge">{f.badge}</span>}
        <div className="ftr-icon" aria-hidden="true">{f.icon}</div>
      </div>

      <h3 id={`ftr-${f.key}-title`} className="ftr-card__title">{f.title}</h3>
      <p className="ftr-card__blurb">{f.blurb}</p>

      {f.bullets && (
        <ul className="ftr-list">
          {f.bullets.map((b, i) => (
            <li key={i} className="ftr-li">
              <svg viewBox="0 0 24 24" className="ftr-li__ic" aria-hidden="true">
                <path d="M20 6 9 17l-5-5" />
              </svg>
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="ftr-card__footer">
        {f.href ? (
          <a className="ftr-btn ftr-btn--mini" href={f.href}>Learn more</a>
        ) : <span className="ftr-spacer" />}
      </div>
    </article>
  );
}
