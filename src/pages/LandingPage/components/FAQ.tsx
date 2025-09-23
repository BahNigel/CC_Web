import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/FAQ.css";
import {
  type LandingContent,
  type FAQSectionContent,
  type FAQItem,
  type FAQCategory,
  fetchLandingContent,
} from "../../../lib/landingContent"; // ⬅️ adjust path if needed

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
export default function FAQSection({
  theme,
  lang = "en",
}: {
  theme: any;
  lang?: string;
}) {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setLoading] = useState<boolean>(true);

  // UI state
  const [active, setActive] = useState<string>("all");
  const [query, setQuery] = useState("");
  const debounced = useDebounced(query);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Load content
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchLandingContent(lang);
        if (!mounted) return;
        setContent(data);
        setErr(null);
      } catch (e: any) {
        if (!mounted) return;
        setErr(e?.message || "Failed to load content");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [lang]);

  const faq = content?.faq;

  // Derived UI lists
  const CATS: { key: string; label: string }[] = useMemo(() => {
    if (!faq) return [{ key: "all", label: "All" }];
    return [{ key: "all", label: faq.labels.all }, ...faq.categories];
  }, [faq]);

  const FAQS: FAQItem[] = faq?.items ?? [];

  // Filter items
  const items = useMemo(() => {
    const q = normalize(debounced.trim());
    return FAQS.filter((f) => {
      const catOk = active === "all" ? true : f.cat === (active as any);
      if (!q) return catOk;
      const hay = normalize(f.q + " " + f.a);
      return catOk && hay.includes(q);
    });
  }, [FAQS, active, debounced]);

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
    const list = FAQS.length ? FAQS : [];
    const graph = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": list.map((f) => ({
        "@type": "Question",
        "name": f.q,
        "acceptedAnswer": { "@type": "Answer", "text": f.a },
      })),
    };
    return JSON.stringify(graph);
  }, [FAQS]);

  const toggle = (id: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);

      // Update the URL hash without scrolling or reloading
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

  const copyLink = async (id: string) => {
    const url = `${window.location.origin}${window.location.pathname}#faq-${id}`;
    try {
      await navigator.clipboard?.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1200);
    } catch {
      // no-op
    }
  };

  // Loading & error states (use root-level strings if present)
  if (isLoading) {
    const loadingText = content?.loading || "Loading content...";
    return (
      <section className={`faq-wrap ${theme === "dark" ? "q--dark" : "q--light"}`}>
        <div className="faq-bg" aria-hidden="true" />
        <div className="faq-head">
          <p className="faq-subtitle">{loadingText}</p>
        </div>
      </section>
    );
  }

  if (err || !faq) {
    const errorText = content?.error || err || "Failed to load content";
    return (
      <section className={`faq-wrap ${theme === "dark" ? "q--dark" : "q--light"}`}>
        <div className="faq-bg" aria-hidden="true" />
        <div className="faq-head">
          <p className="faq-subtitle">{String(errorText)}</p>
        </div>
      </section>
    );
  }

  return (
    <section className={`faq-wrap ${theme === 'dark' ? 'q--dark' : 'q--light'}`}>
      <div className="faq-bg" aria-hidden="true" />
      <header className="faq-head">
        <h2 id="faq-title" className="faq-title">{faq.title}</h2>
        <p className="faq-subtitle">{faq.subtitle}</p>

        {/* Search */}
        <div className="faq-search">
          <span className="faq-search__icon" aria-hidden="true">{Icons.Search}</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={faq.search.placeholder}
            aria-label={faq.search.ariaLabel}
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
          <button className="faq-btn" onClick={() => setOpen(new Set(faq.items.map(i => i.id)))}>
            {faq.labels.expandAll}
          </button>
          <button className="faq-btn" onClick={() => setOpen(new Set())}>
            {faq.labels.collapseAll}
          </button>
        </div>
      </header>

      {/* List */}
      <ul className="faq-list" role="list">
        {items.length === 0 && (
          <li className="faq-empty">{faq.labels.empty}</li>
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
                    title={faq.labels.copyLinkTitle}
                    onClick={(e) => {
                      e.stopPropagation();
                      copyLink(f.id);
                    }}
                  >
                    {Icons.Link}
                    <span className={`faq-link__toast ${copiedId === f.id ? "is-show" : ""}`}>
                      {faq.labels.copied}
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
          {faq.footer.pre}{" "}
          <a href={faq.footer.contact.href} className="faq-link-text">{faq.footer.contact.label}</a>
          {faq.footer.post ?? ""}
        </p>
      </footer>

      {/* SEO JSON-LD */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
    </section>
  );
}
