// src/pages/LandingPage/components/ServicesSection.tsx
import React, { useEffect, useMemo, useRef, useState } from "react";
import "./styles/Services.css";
import {
  fetchLandingContent,
  fetchGeneral,
  type General,
  type LandingContent,
  type ServiceIconName,
} from "../../../lib/landingContent";

/** ------------------------
 * Inline icon set to match your JSON icon names
 * ------------------------ */
const baseIconProps = { viewBox: "0 0 24 24", className: "svc-ic", "aria-hidden": true } as const;

const CounselingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M12 12a5 5 0 1 0-5-5 5 5 0 0 0 5 5Zm-4 2a6 6 0 0 0-6 6 1 1 0 0 0 1 1h18a1 1 0 0 0 1-1 6 6 0 0 0-6-6Z" />
  </svg>
);
const FreelancingIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M3 5a2 2 0 0 1 2-2h6l2 2h6a2 2 0 0 1 2 2v3H3Zm0 5h20v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
  </svg>
);
const GraphicsIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M4 4h16v16H4zM8 8l8 8M8 16l8-8" />
  </svg>
);
const MarketplaceIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M4 4h16l-1.5 9.5A3 3 0 0 1 15.6 16H9.4a3 3 0 0 1-2.9-2.5L4 4Zm4 16a2 2 0 1 0 0-4h8a2 2 0 1 0 0 4" />
  </svg>
);
const HealthIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M12 21s-7-4.35-9.5-8.22A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6.78C19 16.65 12 21 12 21Zm1-11V7h-2v3H8v2h3v3h2v-3h3v-2Z" />
  </svg>
);
const EducationIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M12 3 1 9l11 6 9-4.91V17h2V9ZM3 10.2V17l9 4 5-2.22V14l-5 2.73Z" />
  </svg>
);
const UpliftIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M12 2v8l3-3m-3 3-3-3M4 14a8 8 0 1 0 16 0" />
  </svg>
);
const DefaultIcon = (props: React.SVGProps<SVGSVGElement>) => (
  <svg {...baseIconProps} {...props}>
    <path d="M12 2a10 10 0 1 1-9.95 9h3.1A7 7 0 1 0 12 5.05V2z" />
  </svg>
);

const serviceIconMap: Record<ServiceIconName, React.FC<React.SVGProps<SVGSVGElement>>> = {
  Counseling: CounselingIcon,
  Freelancing: FreelancingIcon,
  Graphics: GraphicsIcon,
  Marketplace: MarketplaceIcon,
  Health: HealthIcon,
  Education: EducationIcon,
  Uplift: UpliftIcon,
};

/** ------------------------
 * View model for rendering (icon is a React node)
 * ------------------------ */
type ServiceVM = {
  key: string;
  name: string;
  tagline: string;
  bullets: string[];
  cta?: { label: string; href: string };
  note?: string;
  icon: React.ReactNode;
};

/** ------------------------
 * 3D tilt on hover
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

/** ------------------------
 * Pill Filter (optional)
 * ------------------------ */
const CATEGORIES = [
  { key: "all", label: "All" },
  { key: "care", label: "Care" },
  { key: "tech", label: "Tech" },
  { key: "growth", label: "Growth" },
] as const;

function inferCategory(s: ServiceVM): "care" | "tech" | "growth" {
  if (s.key === "counseling" || s.key === "health") return "care";
  if (s.key === "freelancing" || s.key === "graphics" || s.key === "marketplace") return "tech";
  return "growth";
}

/** ------------------------
 * Main Component
 * ------------------------ */
export default function ServicesSection({ theme }: { theme: "dark" | "light" | any }) {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [general, setGeneral] = useState<General | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    fetchLandingContent("en")
      .then(setContent)
      .catch((e) => setErr(e.message));
    fetchGeneral("en")
      .then(setGeneral)
      .catch((e) => setErr(e.message));
  }, []);

  // Map JSON → view model (with real icon nodes)
  const services: ServiceVM[] = useMemo(() => {
    const items = content?.services?.items ?? [];
    return items.map((it) => {
      const Icon = serviceIconMap[it.icon as ServiceIconName] ?? DefaultIcon;
      return {
        key: it.key,
        name: it.name,
        tagline: it.tagline,
        bullets: it.bullets,
        cta: it.cta,
        icon: <Icon />,
      };
    });
  }, [content?.services?.items]);

  const title = content?.services?.title ?? "Our Services";
  const subtitle =
    content?.services?.description ??
    "Practical help, modern tech, and a community that lifts people up.";

  const [active, setActive] =
    useState<(typeof CATEGORIES)[number]["key"]>("all");

  const filtered = useMemo(
    () => services.filter((s) => (active === "all" ? true : inferCategory(s) === active)),
    [active, services]
  );

  const [marqueePaused, setMarqueePaused] = useState(false);

  if (err) {
    return (
      <section className={`svc-wrap ${theme === "dark" ? "s--dark" : "s--light"}`}>
        <div className="svc-bg" aria-hidden="true" />
        <header className="svc-head">
          <h2 className="svc-title">{general?.error}</h2>
          <p className="svc-subtitle">{err}</p>
        </header>
      </section>
    );
  }

  if (!content) {
    return (
      <section className={`svc-wrap ${theme === "dark" ? "s--dark" : "s--light"}`}>
        <div className="svc-bg" aria-hidden="true" />
        <header className="svc-head">
          <h2 className="svc-title">{general?.loading}</h2>
        </header>
      </section>
    );
  }

  return (
    <section className={`svc-wrap ${theme === "dark" ? "s--dark" : "s--light"}`}>
      <div className="svc-bg" aria-hidden="true" />
      <header className="svc-head">
        <h2 id="svc-title" className="svc-title">{title}</h2>
        <p className="svc-subtitle">{subtitle}</p>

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

      {/* Responsive grid */}
      <div className="svc-grid">
        {filtered.length === 0 ? (
          <div className="svc-empty">No services available.</div>
        ) : (
          filtered.map((s, i) => <ServiceCard key={s.key} service={s} index={i} />)
        )}
      </div>

      {/* Adaptive marquee */}
      <div
        className={`svc-marquee ${marqueePaused ? "is-paused" : ""}`}
        onMouseEnter={() => setMarqueePaused(true)}
        onMouseLeave={() => setMarqueePaused(false)}
        aria-hidden="true"
      >
        <div className="svc-marquee__track">
          {services
            .map((s) => s.name)
            .concat(services.map((s) => s.name))
            .map((txt, i) => (
              <span key={i} className="svc-marquee__item">
                {txt}
              </span>
            ))}
        </div>
      </div>

      <div className="svc-cta">
        <a href={content?.services?.learnMoreCta?.href} className="svc-btn svc-btn--primary">{content?.services?.learnMoreCta.label}</a>
        <a href={content?.services?.contactCta?.href} className="svc-btn svc-btn--ghost">{content?.services?.contactCta.label}</a>
      </div>
    </section>
  );
}

/** ------------------------
 * Card
 * ------------------------ */
function ServiceCard({ service, index }: { service: ServiceVM; index: number }) {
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
