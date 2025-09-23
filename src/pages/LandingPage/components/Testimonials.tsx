// src/pages/LandingPage/components/Testimonials.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/Testimonials.css";
import {
  fetchLandingContent,
  fetchGeneral,
  type General,
  type LandingContent,
  type TestimonialItem,
} from "../../../lib/landingContent";

type Props = {
  /** Optional overrides. If omitted, values come from JSON (testimonialSection). */
  title?: string;
  subtitle?: string;
  items?: TestimonialItem[];
  autoplayMs?: number; // e.g. 4500 for mobile auto-advance
  showMarquee?: boolean;
  theme: any;
};

const DEFAULT_ITEMS: TestimonialItem[] = [];

/* ---------------- Stars (supports halves) ---------------- */
function Stars({ value = 5, idSeed = "s" }: { value?: number; idSeed?: string }) {
  const full = Math.floor(value);
  const half = value - full >= 0.5;
  return (
    <div className="t-stars" aria-label={`Rating: ${value} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => {
        const filled = i < full;
        const showHalf = i === full && half;
        const gradId = `half-${idSeed}-${i}`;
        return (
          <svg
            key={i}
            viewBox="0 0 24 24"
            className={`t-star ${filled ? "is-full" : showHalf ? "is-half" : "is-empty"}`}
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={gradId} x1="0" x2="1">
                <stop offset="50%" stopColor="currentColor" />
                <stop offset="50%" stopColor="transparent" />
              </linearGradient>
              <mask id={`mask-${gradId}`}>
                <rect width="24" height="24" fill="#fff" />
              </mask>
            </defs>
            <path
              d="M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.62L12 2 9.19 8.62 2 9.24l5.46 4.73L5.82 21z"
              style={showHalf ? { fill: `url(#${gradId})`, stroke: "currentColor" } : undefined}
            />
          </svg>
        );
      })}
    </div>
  );
}

/* ---------------- Individual Card ---------------- */
function Card({ t, idx }: { t: TestimonialItem; idx: number }) {
  const seed = `${t.name?.slice(0, 2) || "id"}-${idx}`;
  return (
    <figure className="t-card" tabIndex={0}>
      <div className="t-card__glow" />
      <blockquote className="t-card__quote">“{t.quote}”</blockquote>

      <figcaption className="t-card__footer">
        <div className="t-card__person">
          {t.avatar ? (
            <img
              src={t.avatar}
              alt={t.name}
              className="t-card__avatar"
              loading="lazy"
              decoding="async"
            />
          ) : (
            <div className="t-card__avatar t-card__avatar--placeholder" aria-hidden="true">
              {(t.name || "?").slice(0, 1)}
            </div>
          )}

          <div className="t-card__meta">
            <div className="t-card__name">{t.name}</div>
            <div className="t-card__role">{t.role}</div>
            {typeof t.rating === "number" && (
              <div className="t-card__rating">
                <Stars value={t.rating} idSeed={seed} />
              </div>
            )}
          </div>
        </div>

        {t.orgLogo ? (
          <img
            src={t.orgLogo}
            alt={t.org || "Organization"}
            className="t-card__logo"
            loading="lazy"
            decoding="async"
          />
        ) : null}
      </figcaption>
    </figure>
  );
}

/* ---------------- Helper: scroll the container only (no page jump) ---------------- */
function scrollToIndex(
  el: HTMLDivElement | null,
  index: number,
  behavior: ScrollBehavior = "smooth"
) {
  if (!el) return;
  const child = el.children[index] as HTMLElement | undefined;
  if (!child) return;

  const childLeft = child.offsetLeft;
  const childWidth = child.clientWidth;
  const containerWidth = el.clientWidth;
  const targetLeft = Math.max(0, childLeft - (containerWidth - childWidth) / 2);

  el.scrollTo({ left: targetLeft, behavior });
}

/* ---------------- Main Component ---------------- */
export default function Testimonials({
  title: titleOverride,
  subtitle: subtitleOverride,
  items: itemsOverride,
  autoplayMs = 4500,
  showMarquee = true,
  theme,
}: Props) {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ui, setUI] = useState<General | null>(null);

  useEffect(() => {
    fetchLandingContent("en")
      .then(setContent)
      .catch((e) => setErr(e.message));
    fetchGeneral("en")
      .then(setUI)
      .catch((e) => setErr(e.message));
  }, []);

  const section = content?.testimonialSection;
  const items = useMemo<TestimonialItem[]>(
    () => itemsOverride ?? section?.testimonials ?? DEFAULT_ITEMS,
    [itemsOverride, section?.testimonials]
  );
  const title = titleOverride ?? section?.title ?? "What our community is saying";
  const subtitle =
    subtitleOverride ?? section?.subtitle ?? "Real stories across faith, education, health, finance, and social life.";

  const containerRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);

  // clamp index if items length changes
  useEffect(() => {
    setIndex((i) => (items.length ? Math.min(Math.max(0, i), items.length - 1) : 0));
  }, [items.length]);

  const prefersReducedMotion = useMemo(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }, []);

  // Mobile flag
  const [isMobile, setIsMobile] = useState(() =>
    typeof window === "undefined" ? true : window.matchMedia("(max-width: 640px)").matches
  );
  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(max-width: 640px)");
    const onChange = () => setIsMobile(mq.matches);
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, []);

  // Auto-advance on mobile
  useEffect(() => {
    if (!isMobile || !autoplayMs || prefersReducedMotion) return;
    if (isHovering || isUserPaused || isInteracting) return;
    if (items.length === 0) return;

    const id = setInterval(() => {
      setIndex((prev) => {
        const next = (prev + 1) % items.length;
        scrollToIndex(containerRef.current, next, prefersReducedMotion ? "auto" : "smooth");
        return next;
      });
    }, Math.max(autoplayMs, 2000));

    return () => clearInterval(id);
  }, [
    isMobile,
    autoplayMs,
    prefersReducedMotion,
    isHovering,
    isUserPaused,
    isInteracting,
    items.length,
  ]);

  // Keyboard arrows for carousel container
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!isMobile || items.length === 0) return;
    if (e.key === "ArrowRight") {
      e.preventDefault();
      goTo((index + 1) % items.length);
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      goTo((index - 1 + items.length) % items.length);
    }
  };

  const goTo = (next: number) => {
    if (items.length === 0) return;
    setIndex(next);
    scrollToIndex(containerRef.current, next, prefersReducedMotion ? "auto" : "smooth");
  };

  // Basic swipe support
  const touchStartX = useRef<number | null>(null);
  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    setIsInteracting(true);
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartX.current;
    setIsInteracting(false);
    if (start == null || items.length === 0) return;
    const dx = e.changedTouches[0].clientX - start;
    const threshold = 40;
    if (dx > threshold) goTo((index - 1 + items.length) % items.length);
    if (dx < -threshold) goTo((index + 1) % items.length);
    touchStartX.current = null;
  };

  // THEME
  const themeClass = theme === "dark" ? "t--dark" : "t--light";

  if (err) {
    return (
      <section className={`t-wrap ${themeClass}`} data-theme={theme} aria-labelledby="t-title">
        <div className="t-bg" aria-hidden="true" />
        <header className="t-head">
          <h2 id="t-title" className="t-title">{ui?.error}</h2>
          <p className="t-subtitle">{err}</p>
        </header>
      </section>
    );
  }

  if (!content && itemsOverride == null) {
    return (
      <section className={`t-wrap ${themeClass}`} data-theme={theme} aria-labelledby="t-title">
        <div className="t-bg" aria-hidden="true" />
        <header className="t-head">
          <h2 id="t-title" className="t-title">{ui?.loading}</h2>
        </header>
      </section>
    );
  }

  return (
    <section className={`t-wrap ${themeClass}`} data-theme={theme} aria-labelledby="t-title">
      <div className="t-bg" aria-hidden="true" />
      <header className="t-head">
        <h2 id="t-title" className="t-title">{title}</h2>
        <p className="t-subtitle">{subtitle}</p>
      </header>

      {/* Mobile carousel */}
      <div
        className="t-snap"
        ref={containerRef}
        role="listbox"
        aria-label="Testimonials"
        aria-activedescendant={items.length ? `t-item-${index}` : undefined}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {items.length === 0 ? (
          <div className="t-snap__empty">No testimonials yet.</div>
        ) : (
          items.map((t, i) => (
            <div
              key={i}
              id={`t-item-${i}`}
              role="option"
              aria-selected={i === index}
              className="t-snap__item"
            >
              <Card t={t} idx={i} />
            </div>
          ))
        )}
      </div>

      {/* Mobile controls */}
      {items.length > 0 && (
        <div className="t-controls sm-hidden">
          <button
            type="button"
            className="t-btn"
            aria-label="Previous testimonial"
            onClick={() => goTo((index - 1 + items.length) % items.length)}
          >
            ‹
          </button>
          <div className="t-dots" role="tablist" aria-label="Testimonials pagination">
            {items.map((_, i) => (
              <button
                key={i}
                role="tab"
                aria-selected={i === index}
                aria-controls={`t-item-${i}`}
                className={`t-dot ${i === index ? "is-active" : ""}`}
                onClick={() => goTo(i)}
                title={`Go to testimonial ${i + 1}`}
              >
                <span
                  className="t-dot__progress"
                  style={{ animationDuration: `${Math.max(autoplayMs, 2000)}ms` }}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            className={`t-btn ${isUserPaused ? "is-active" : ""}`}
            aria-pressed={isUserPaused}
            onClick={() => setIsUserPaused((p) => !p)}
            aria-label={isUserPaused ? "Resume autoplay" : "Pause autoplay"}
          >
            {isUserPaused ? "▶" : "❚❚"}
          </button>
        </div>
      )}

      {/* Desktop grid */}
      {items.length > 0 && (
        <div className="t-grid">
          {items.map((t, i) => (
            <Card key={`g-${i}`} t={t} idx={i} />
          ))}
        </div>
      )}

      {/* Logos marquee (optional) */}
      {showMarquee && items.length > 0 && (
        <div className="t-marquee" aria-hidden="true">
          <div className="t-marquee__track">
            {items.concat(items).map((t, i) => (
              <div key={i} className="t-marquee__item">
                {t.orgLogo ? (
                  <img src={t.orgLogo} alt={t.org || "Organization"} loading="lazy" decoding="async" />
                ) : (
                  <span className="t-marquee__fallback">{t.org || t.name}</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
