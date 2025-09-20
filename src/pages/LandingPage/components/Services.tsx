import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/Services.css";

/** ------------------------
 * Types & Service Catalog
 * ------------------------ */
type Service = {
  key: string;
  name: string;
  tagline: string;
  bullets: string[];
  cta?: { label: string; href: string };
  note?: string;
  icon: React.ReactNode;
};

const Icons = {
  Counseling: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm-4 2a6 6 0 0 0-6 6 1 1 0 0 0 1 1h18a1 1 0 0 0 1-1 6 6 0 0 0-6-6Z" />
    </svg>
  ),
  Freelancing: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M3 5a2 2 0 0 1 2-2h6l2 2h6a2 2 0 0 1 2 2v3H3Zm0 5h20v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
    </svg>
  ),
  Graphics: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M4 4h16v16H4zM8 8l8 8M8 16l8-8" />
    </svg>
  ),
  Marketplace: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M4 4h16l-1.5 9.5A3 3 0 0 1 15.6 16H9.4a3 3 0 0 1-2.9-2.5L4 4Zm4 16a2 2 0 1 0 0-4h8a2 2 0 1 0 0 4" />
    </svg>
  ),
  Health: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M12 21s-7-4.35-9.5-8.22A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6.78C19 16.65 12 21 12 21Zm1-11V7h-2v3H8v2h3v3h2v-3h3v-2Z" />
    </svg>
  ),
  Education: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M12 3 1 9l11 6 9-4.91V17h2V9ZM3 10.2V17l9 4 5-2.22V14l-5 2.73Z" />
    </svg>
  ),
  Uplift: (
    <svg viewBox="0 0 24 24" className="svc-ic" aria-hidden="true">
      <path d="M12 2v8l3-3m-3 3-3-3M4 14a8 8 0 1 0 16 0" />
    </svg>
  ),
};

const SERVICES: Service[] = [
  {
    key: "counseling",
    name: "Counseling",
    tagline: "Confidential guidance for life, faith, and family.",
    bullets: [
      "One-on-one or group sessions",
      "Goal-oriented plans and follow-ups",
      "In-person and virtual appointments",
    ],
    cta: { label: "Book a Session", href: "#book-counseling" },
    icon: Icons.Counseling,
  },
  {
    key: "freelancing",
    name: "Freelancing (Web · PC · Mobile)",
    tagline: "From idea to launch — we build reliable software.",
    bullets: [
      "Web apps, desktop tools, Android/iOS",
      "Clean architecture & secure auth",
      "CI/CD with canary releases & rollbacks",
    ],
    cta: { label: "Start a Project", href: "#start-project" },
    icon: Icons.Freelancing,
  },
  {
    key: "graphics",
    name: "Graphic Designing",
    tagline: "Brand-ready visuals that communicate clearly.",
    bullets: [
      "Logos, banners, posters, social kits",
      "Print & digital brand systems",
      "Fast iterations with shared previews",
    ],
    cta: { label: "Request a Design", href: "#design-request" },
    icon: Icons.Graphics,
  },
  {
    key: "marketplace",
    name: "Marketplace Listings",
    tagline: "List your shop & products — we bring the buyers.",
    bullets: [
      "Door-to-door delivery & in-store pickup",
      "Seller dashboard & inventory basics",
      "Searchable, shareable product pages",
    ],
    cta: { label: "List Your Shop", href: "#list-shop" },
    icon: Icons.Marketplace,
  },
  {
    key: "health",
    name: "Health Consultation",
    tagline: "Practical, compassionate health advice.",
    bullets: [
      "Wellness checks & lifestyle planning",
      "Referral network where needed",
      "Clear next steps after every visit",
    ],
    cta: { label: "Talk to a Consultant", href: "#health-consult" },
    icon: Icons.Health,
  },
  {
    key: "education",
    name: "Education (Online Courses)",
    tagline: "Learn anywhere — structured courses, real outcomes.",
    bullets: [
      "Foundations to advanced topics",
      "Certificates and progress tracking",
      "Live sessions & community support",
    ],
    cta: { label: "Browse Courses", href: "#courses" },
    icon: Icons.Education,
  },
  {
    key: "uplift",
    name: "Uplifting Content",
    tagline: "Weekly content to inspire, encourage, and equip.",
    bullets: [
      "Short videos, articles, and podcasts",
      "Community challenges & reflections",
      "Shareable moments worth saving",
    ],
    cta: { label: "Explore Content", href: "#uplift" },
    icon: Icons.Uplift,
  },
];

/** ------------------------
 * Helper: 3D tilt on hover
 * ------------------------ */
function useTilt() {
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((y / rect.height) - 0.5) * -6; // tilt X
      const ry = ((x / rect.width) - 0.5) * 6;  // tilt Y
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

/** ------------------------
 * Pill Filter (optional UX)
 * ------------------------ */
const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "care", label: "Care" },
  { key: "tech", label: "Tech" },
  { key: "growth", label: "Growth" },
] as const;

function inferCategory(s: Service): "care" | "tech" | "growth" {
  if (s.key === "counseling" || s.key === "health") return "care";
  if (s.key === "freelancing" || s.key === "graphics" || s.key === "marketplace") return "tech";
  return "growth";
}

/** ------------------------
 * Main Component (highly responsive)
 * ------------------------ */
export default function ServicesSection({ theme }: { theme: any}) {
  const [active, setActive] = useState<(typeof CATEGORIES)[number]["key"]>("all");
  const filtered = useMemo(
    () => SERVICES.filter(s => active === "all" ? true : inferCategory(s) === active),
    [active]
  );

  const [marqueePaused, setMarqueePaused] = useState(false);

  return (
    <section className={`svc-wrap ${theme === 'dark' ? 's--dark' : 's--light'}`}>
      <div className="svc-bg" aria-hidden="true" />
      <header className="svc-head">
        <h2 id="svc-title" className="svc-title">Our Services</h2>
        <p className="svc-subtitle">
          Practical help, modern tech, and a community that lifts people up.
        </p>

        {/* Scrollable pills on small screens */}
        <div className="svc-pills" role="tablist" aria-label="Service categories">
          {CATEGORIES.map((c) => (
            <button
              key={c.key}
              role="tab"
              aria-selected={active === c.key}
              className={`svc-pill ${active === c.key ? "is-active" : ""}`}
              onClick={() => setActive(c.key)}
            >
              {c.label}
            </button>
          ))}
        </div>
      </header>

      {/* Responsive grid auto-fits cards from phone to wide desktop */}
      <div className="svc-grid">
        {filtered.map((s, i) => (
          <ServiceCard key={s.key} service={s} index={i} />
        ))}
      </div>

      {/* Adaptive marquee */}
      <div
        className={`svc-marquee ${marqueePaused ? "is-paused" : ""}`}
        onMouseEnter={() => setMarqueePaused(true)}
        onMouseLeave={() => setMarqueePaused(false)}
        aria-hidden="true"
      >
        <div className="svc-marquee__track">
          {[
            "Counseling", "Freelancing", "Graphics", "Marketplace",
            "Health", "Education", "Uplifting", "Community",
          ].concat([
            "Counseling", "Freelancing", "Graphics", "Marketplace",
            "Health", "Education", "Uplifting", "Community",
          ]).map((txt, i) => (
            <span key={i} className="svc-marquee__item">{txt}</span>
          ))}
        </div>
      </div>

      <div className="svc-cta">
        <a href="#contact" className="svc-btn svc-btn--primary">Contact Us</a>
        <a href="#learn-more" className="svc-btn svc-btn--ghost">Learn More</a>
      </div>
    </section>
  );
}

/** ------------------------
 * Card
 * ------------------------ */
function ServiceCard({ service, index }: { service: Service; index: number }) {
  const tiltRef = useTilt();

  return (
    <article
      className="svc-card"
      style={{ ["--delay" as any]: `${index * 60}ms` }}
      tabIndex={0}
      ref={tiltRef as any}
      aria-labelledby={`svc-${service.key}-title`}
    >
      <div className="svc-card__border" />
      <div className="svc-card__glow" />
      <div className="svc-card__icon" aria-hidden="true">{service.icon}</div>

      <h3 id={`svc-${service.key}-title`} className="svc-card__title">
        {service.name}
      </h3>
      <p className="svc-card__tagline">{service.tagline}</p>

      <ul className="svc-card__list">
        {service.bullets.map((b, i) => (
          <li key={i} className="svc-li">
            <svg viewBox="0 0 24 24" className="svc-li__ic" aria-hidden="true">
              <path d="M20 6 9 17l-5-5" />
            </svg>
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className="svc-card__footer">
        {service.cta && (
          <a className="svc-btn svc-btn--mini" href={service.cta.href}>
            {service.cta.label}
          </a>
        )}
        {service.note && <span className="svc-note">{service.note}</span>}
      </div>
    </article>
  );
}
