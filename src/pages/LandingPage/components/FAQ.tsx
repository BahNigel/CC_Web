import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/FAQ.css";

/* ===========================
   Types & Data
   =========================== */
type CatKey =
  | "general"
  | "services"
  | "marketplace"
  | "counseling"
  | "health"
  | "education"
  | "billing"
  | "account"
  | "technical"
  | "privacy";

type QA = {
  id: string;        // used for deep-links: #faq-{id}
  cat: CatKey;
  q: string;
  a: string;         // keep string for JSON-LD SEO
};

const CATS: { key: CatKey | "all"; label: string }[] = [
  { key: "all", label: "All" },
  { key: "general", label: "General" },
  { key: "services", label: "Services" },
  { key: "marketplace", label: "Marketplace" },
  { key: "counseling", label: "Counseling" },
  { key: "health", label: "Health" },
  { key: "education", label: "Education" },
  { key: "billing", label: "Billing" },
  { key: "account", label: "Account" },
  { key: "technical", label: "Technical" },
  { key: "privacy", label: "Privacy" },
];

const FAQS: QA[] = [
  {
    id: "what-we-offer",
    cat: "general",
    q: "What services do you provide?",
    a: "We offer counseling, freelancing (web, desktop, and mobile app development), graphic designing, a marketplace for shops and products with door-to-door delivery and in-store pickup, health consultation, online education, and uplifting content."
  },
  {
    id: "how-to-start-project",
    cat: "services",
    q: "How do I start a freelancing project with you?",
    a: "Click “Start a Project”, share your goals, timeline, and budget. We’ll propose scope, milestones, and pricing. Once aligned, we kick off with a short discovery and a clear plan."
  },
  {
    id: "graphics-process",
    cat: "services",
    q: "What does your graphic design process look like?",
    a: "We begin with a brief and references, then deliver moodboards and initial concepts. You get structured revisions and final assets optimized for print and digital."
  },
  {
    id: "list-shop",
    cat: "marketplace",
    q: "How do I list my shop and products?",
    a: "Create a seller account, add your shop details, upload products with photos, prices, and stock. Choose delivery and pickup options, then publish. Your items become searchable instantly."
  },
  {
    id: "delivery-options",
    cat: "marketplace",
    q: "Do you support delivery and in-store pickup?",
    a: "Yes—sellers can offer door-to-door delivery, in-store pickup, or both. Buyers pick their preference at checkout."
  },
  {
    id: "counseling-sessions",
    cat: "counseling",
    q: "How do counseling sessions work?",
    a: "Sessions can be one-on-one or group, online or in person. We start with a confidential intake, set goals together, and agree on a follow-up plan tailored to your needs."
  },
  {
    id: "health-scope",
    cat: "health",
    q: "Is health consultation a medical service?",
    a: "We provide practical wellness guidance and referrals when needed. We don’t replace licensed medical care; for emergencies or diagnoses, please consult your local healthcare provider."
  },
  {
    id: "courses-info",
    cat: "education",
    q: "Are your courses live or self-paced?",
    a: "Both. You’ll find self-paced modules with progress tracking and certificates, plus live sessions for Q&A and hands-on practice when available."
  },
  {
    id: "pricing-refunds",
    cat: "billing",
    q: "Do you offer refunds or trials?",
    a: "We provide a free Starter plan so you can explore before upgrading. If something goes wrong with a paid plan, contact us and we’ll review refund options case by case."
  },
  {
    id: "payment-methods",
    cat: "billing",
    q: "What payment methods do you accept?",
    a: "We accept major cards and region-appropriate options where available. For Business and Enterprise, invoicing can be arranged."
  },
  {
    id: "account-support",
    cat: "account",
    q: "How do I get support?",
    a: "Use the Contact form or email us. Pro receives priority support; Business and Enterprise include extended options per agreement."
  },
  {
    id: "tech-requirements",
    cat: "technical",
    q: "What browsers and devices are supported?",
    a: "We support modern browsers (Chrome, Edge, Safari, Firefox) on desktop and mobile. For the best experience, keep your browser up to date."
  },
  {
    id: "data-privacy",
    cat: "privacy",
    q: "How do you handle my data?",
    a: "We use secure-by-default practices, limit data access, and never sell personal data. You can request export or deletion of your data in line with our policy."
  }
];

/* ===========================
   Icons (inline, no deps)
   =========================== */
const Icons = {
  Search: (
    <svg viewBox="0 0 24 24" className="faq-ic" aria-hidden="true">
      <path d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 1 1 0-15 7.5 7.5 0 0 1 0 15z" />
    </svg>
  ),
  Chevron: (
    <svg viewBox="0 0 24 24" className="faq-ic" aria-hidden="true">
      <path d="M6 9l6 6 6-6" />
    </svg>
  ),
  Link: (
    <svg viewBox="0 0 24 24" className="faq-ic" aria-hidden="true">
      <path d="M10 14a5 5 0 0 1 0-7l1-1a5 5 0 0 1 7 7l-1 1M14 10a5 5 0 0 1 0 7l-1 1a5 5 0 0 1-7-7l1-1" />
    </svg>
  ),
};

/* ===========================
   Utilities
   =========================== */
const normalize = (s: string) =>
  s.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "");

function useDebounced<T>(value: T, ms = 180) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

/* ===========================
   Main Component
   =========================== */
export default function FAQSection({theme}:{theme:any}) {
  const [active, setActive] = useState<(typeof CATS)[number]["key"]>("all");
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Filter
  const items = useMemo(() => {
    const q = normalize(debounced.trim());
    return FAQS.filter((f) => {
      const catOk = active === "all" ? true : f.cat === active;
      if (!q) return catOk;
      const hay = normalize(f.q + " " + f.a);
      return catOk && hay.includes(q);
    });
  }, [active, debounced]);

  // Deep link: open item if hash matches
  useEffect(() => {
    const openFromHash = () => {
      const hash = window.location.hash.replace(/^#/, "");
      if (hash.startsWith("faq-")) {
        const id = hash.slice(4);
        setOpen((prev) => new Set(prev).add(id));
        const el = document.getElementById(`faq-${id}`);
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, []);

  // SEO: JSON-LD for all FAQs (not just filtered)
  const jsonLd = useMemo(() => {
    const graph = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": FAQS.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    };
    return JSON.stringify(graph);
  }, []);

  const toggle = (id: string) => {
    setOpen((prev) => {
        const next = new Set(prev);
        if (next.has(id)) next.delete(id);
        else next.add(id);

        // Update the URL hash without scrolling or reloading (ESLint-safe)
        if (next.has(id) && typeof window !== "undefined") {
        try {
            const url = new URL(window.location.href);
            url.hash = `faq-${id}`;
            window.history.replaceState(null, "", url.toString());
        } catch {
            // no-op
        }
        }
        return next;
    });
    };


  const expandAll = () => setOpen(new Set(items.map((i) => i.id)));
  const collapseAll = () => setOpen(new Set());

  const copyLink = async (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#faq-${id}`;
    try {
      await navigator.clipboard?.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1200);
    } catch {}
  };

  return (
    <section className={`faq-wrap ${theme === 'dark' ? 'q--dark' : 'q--light'}`}>
      <div className="faq-bg" aria-hidden="true" />
      <header className="faq-head">
        <h2 id="faq-title" className="faq-title">Frequently Asked Questions</h2>
        <p className="faq-subtitle">
          Quick answers about our services, marketplace, courses, and more.
        </p>

        {/* Search */}
        <div className="faq-search">
          <span className="faq-search__icon" aria-hidden="true">{Icons.Search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search FAQs..."
            aria-label="Search FAQs"
            className="faq-search__input"
          />
        </div>

        {/* Pills */}
        <div className="faq-pills" role="tablist" aria-label="FAQ categories">
          {CATS.map((c) => (
            <button
              key={c.key}
              role="tab"
              aria-selected={active === c.key}
              className={`faq-pill ${active === c.key ? "is-active" : ""}`}
              onClick={() => setActive(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Expand/Collapse */}
        <div className="faq-tools">
          <button className="faq-btn" onClick={expandAll}>Expand all</button>
          <button className="faq-btn" onClick={collapseAll}>Collapse all</button>
        </div>
      </header>

      {/* List */}
      <ul className="faq-list" role="list">
        {items.length === 0 && (
          <li className="faq-empty">
            No results. Try a different keyword or category.
          </li>
        )}
        {items.map((f, i) => {
          const isOpen = open.has(f.id);
          const btnId = `faq-btn-${f.id}`;
          const panelId = `faq-panel-${f.id}`;
          return (
            <li
              key={f.id}
              id={`faq-${f.id}`}
              className={`faq-item ${isOpen ? "is-open" : ""}`}
              style={{ ["--delay" as any]: `${i * 50}ms` }}
            >
              <div className="faq-card__border" aria-hidden="true" />
              <div className="faq-card__glow" aria-hidden="true" />

              <button
                id={btnId}
                className="faq-q"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(f.id)}
              >
                <span className="faq-q__text">{f.q}</span>
                <span className="faq-q__icons" aria-hidden="true">
                  <button
                    className="faq-link"
                    type="button"
                    title="Copy link to this answer"
                    onClick={(e) => {
                      e.stopPropagation();
                      copyLink(f.id);
                    }}
                  >
                    {Icons.Link}
                    <span className={`faq-link__toast ${copiedId === f.id ? "is-show" : ""}`}>
                      Copied!
                    </span>
                  </button>
                  <span className="faq-chevron">{Icons.Chevron}</span>
                </span>
              </button>

              <div
                id={panelId}
                role="region"
                aria-labelledby={btnId}
                className="faq-a"
              >
                <div className="faq-a__inner">
                  <p className="faq-a__text">{f.a}</p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <footer className="faq-foot">
        <p className="faq-note">
          Still need help? <a href="#contact" className="faq-link-text">Contact us</a> — we’ll get back quickly.
        </p>
      </footer>

      {/* SEO JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </section>
  );
}
