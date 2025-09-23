import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  type LandingContent,
  type FeaturesSection as FeaturesSectionType,
  type FeatureItem,
  fetchLandingContent,
} from "../../../lib/landingContent"; // ⬅️ keep your path
import "./styles/Features.css";

/* -----------------------------
   Icon Catalog (string → SVG)
------------------------------ */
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
} as const;

function iconFor(name?: string | null): React.ReactNode {
  if (!name) return null;
  return (Icons as any)[name] ?? (
    <svg viewBox="0 0 24 24" className="ftr-ic" aria-hidden="true">
      <circle cx="12" cy="12" r="9" />
    </svg>
  );
}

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

/* -----------------------------
   Categories (fixed + dynamic)
------------------------------ */

type Cat = { key: string; label: string };

const DEFAULT_CATS = [
  { key: "all",       label: "All" },
  { key: "platform",  label: "Platform" },
  { key: "community", label: "Community" },
  { key: "commerce",  label: "Commerce" },
] as const;

type KnownCatKey = (typeof DEFAULT_CATS)[number]["key"];

/* -----------------------------
   Safe fallback so hooks are unconditional
------------------------------ */
const EMPTY_FEATURES: FeaturesSectionType = {
  title: "",
  subtitle: "",
  getStarted: "",
  viewDoc: "",
  learnMoreCta: "Learn more",
  items: [],
};

/* -----------------------------
   Main Component (fetch + render)
------------------------------ */
export default function FeaturesSection({
  theme = "light",
}: {
  theme: any;
}) {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchLandingContent("en")
      .then(setContent)
      .catch((e) => setError(e?.message ?? "Failed to load content"));
  }, []);

  // Always define `section` so hooks below are never conditional
  const section: FeaturesSectionType = (content?.features ?? EMPTY_FEATURES);

  // Compute categories actually present in the JSON (plus "All").
  const cats: Cat[] = useMemo(() => {
    const present = Array.from(
      new Set(section.items.map((i) => (i.category ?? "").toString()))
    ).filter(Boolean) as string[];

    const mapped: Cat[] = (DEFAULT_CATS as readonly Cat[]).filter((c) =>
      present.includes(c.key)
    ) as Cat[];

    const extras: Cat[] = present
      .filter((p) => !mapped.some((m) => m.key === p))
      .map((p) => ({
        key: p,
        label: p.replace(/^./, (x) => x.toUpperCase()),
      }));

    return [{ key: "all", label: "All" }, ...mapped, ...extras];
  }, [section.items]);

  // Allow either known or custom categories (string).
  const [active, setActive] = useState<KnownCatKey | string>("all");

  const items = useMemo(() => {
    return section.items.filter((f) =>
      active === "all" ? true : (f.category ?? "").toString() === active
    );
  }, [active, section.items]);

  return (
    <section className={`ftr-wrap ${theme === "dark" ? "f--dark" : "f--light"}`}>
      <div className="ftr-bg" aria-hidden="true" />

      {/* Top messages without conditional hook calls */}
      {error && <p className="ftr-error">Error: {error}</p>}
      {!error && !content && <p className="ftr-loading">Loading features…</p>}

      <header className="ftr-head">
        <h2 id="ftr-title" className="ftr-title">{section.title || "Features"}</h2>
        <p className="ftr-subtitle">{section.subtitle}</p>

        <div className="ftr-pills" role="tablist" aria-label="Feature categories">
          {cats.map((c) => (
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
          <FeatureCard
            key={f.key}
            f={f}
            idx={i}
            learnMoreLabel={section.learnMoreCta}
          />
        ))}
      </div>

      <div className="ftr-cta">
        {section.getStarted && (
          <a href="#get-started" className="ftr-btn ftr-btn--primary">
            {section.getStarted}
          </a>
        )}
        {section.viewDoc && (
          <a href="#docs" className="ftr-btn ftr-btn--ghost">
            {section.viewDoc}
          </a>
        )}
      </div>
    </section>
  );
}

/* -----------------------------
   Card (binds icon/badge/bullets)
------------------------------ */
function FeatureCard({
  f,
  idx,
  learnMoreLabel,
}: {
  f: FeatureItem;
  idx: number;
  learnMoreLabel?: string;
}) {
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
        <div className="ftr-icon" aria-hidden="true">
          {iconFor(f.icon as any)}
        </div>
      </div>

      <h3 id={`ftr-${f.key}-title`} className="ftr-card__title">
        {f.title}
      </h3>
      <p className="ftr-card__blurb">{f.blurb}</p>

      {f.bullets && f.bullets.length > 0 && (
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
        {(f as any).href ? (
          <a className="ftr-btn ftr-btn--mini" href={(f as any).href}>
            {learnMoreLabel || "Learn more"}
          </a>
        ) : (
          <span className="ftr-spacer" />
        )}
      </div>
    </article>
  );
}
