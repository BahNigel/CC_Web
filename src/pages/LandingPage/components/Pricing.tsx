import React, { useMemo, useRef, useEffect, useState } from "react";
import "./styles/Pricing.css";

/* ---------------------------------
   Types & Data
---------------------------------- */
type Plan = {
  id: string;
  name: string;
  blurb: string;
  monthly?: number | null;     // null -> custom
  yearly?: number | null;      // null -> custom
  badge?: string;              // e.g., "Most Popular"
  highlight?: boolean;         // visual emphasis
  features: string[];
  missing?: string[];          // shown with “–”
  cta?: { label: string; href: string };
};

const PLANS: Plan[] = [
  {
    id: "free",
    name: "Starter",
    blurb: "Great for trying things out and small personal projects.",
    monthly: 0,
    yearly: 0,
    features: [
      "Access to counseling resources",
      "List up to 10 products in marketplace",
      "Community & uplifting content",
      "Basic support (email)"
    ],
    missing: ["Custom branding", "Team seats", "Advanced analytics"],
    cta: { label: "Start for Free", href: "#get-started" }
  },
  {
    id: "pro",
    name: "Pro",
    blurb: "For creators and small teams who need more power.",
    monthly: 15,
    yearly: 144, // 20% off vs. $180
    badge: "Most Popular",
    highlight: true,
    features: [
      "Everything in Starter",
      "Priority support",
      "Marketplace: up to 50 products",
      "Custom shop domain",
      "Course enrollments & certificates"
    ],
    missing: ["SSO (SAML/OIDC)", "Dedicated success manager"],
    cta: { label: "Choose Pro", href: "#choose-pro" }
  },
  {
    id: "business",
    name: "Business",
    blurb: "Scale with reliability, security, and deeper insights.",
    monthly: 29,
    yearly: 276, // ~20% off vs. $348
    features: [
      "Everything in Pro",
      "Team seats (5 included)",
      "Advanced analytics & exports",
      "API access & webhooks",
      "Brand kit (graphics & themes)"
    ],
    missing: ["24/7 hotline", "Dedicated infra region"],
    cta: { label: "Get Business", href: "#get-business" }
  },
  {
    id: "enterprise",
    name: "Enterprise",
    blurb: "Security, scale, and support for large organizations.",
    monthly: null,  // Custom
    yearly: null,   // Custom
    features: [
      "SSO (SAML / OIDC)",
      "Uptime SLA & custom DPA",
      "Dedicated success manager",
      "White-label & multi-tenant",
      "Volume discounts"
    ],
    cta: { label: "Contact Sales", href: "#contact-sales" }
  }
];

/* ---------------------------------
   Helpers
---------------------------------- */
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

type Billing = "monthly" | "yearly";

function formatMoney(value: number, currency = "$") {
  // Simple, locale-friendly formatting — adjust as needed
  return `${currency}${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function priceLabel(plan: Plan, billing: Billing, currency = "$") {
  const v = billing === "monthly" ? plan.monthly : plan.yearly;
  if (v === 0) return "Free";
  if (v == null) return "Custom";
  return formatMoney(v, currency);
}

function savingsPct(plan: Plan) {
  if (plan.monthly == null || plan.yearly == null) return 0;
  const fullYear = plan.monthly * 12;
  const saved = fullYear - plan.yearly;
  return saved > 0 ? Math.round((saved / fullYear) * 100) : 0;
}

/* ---------------------------------
   Icons
---------------------------------- */
function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="pr-li__ic" aria-hidden="true">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}
function MinusIcon() {
  return (
    <svg viewBox="0 0 24 24" className="pr-li__ic pr-li__ic--muted" aria-hidden="true">
      <path d="M5 12h14" />
    </svg>
  );
}

/* ---------------------------------
   Main Component
---------------------------------- */
export default function PricingSection({
  currency = "$",
  defaultBilling = "monthly" as Billing,
  theme
}: {
  currency?: string;
  defaultBilling?: Billing;
  theme: any;
}) {
  const [billing, setBilling] = useState<Billing>(defaultBilling);

  const badgeFor = (p: Plan) => {
    const pct = savingsPct(p);
    if (billing === "yearly" && pct >= 5) return `Save ${pct}%`;
    return p.badge || "";
  };

  return (
    <section className={`pr-wrap ${theme === 'dark' ? 'p--dark' : 'p--light'}`}>
      <div className="pr-bg" aria-hidden="true" />
      <header className="pr-head">
        <h2 id="pr-title" className="pr-title">Simple, transparent pricing</h2>
        <p className="pr-subtitle">Start free. Upgrade when you’re ready — no surprises.</p>

        {/* Billing Toggle */}
        <div className="pr-billing" role="group" aria-label="Billing period">
          <button
            type="button"
            className={`pr-pill ${billing === "monthly" ? "is-active" : ""}`}
            onClick={() => setBilling("monthly")}
            aria-pressed={billing === "monthly"}
          >
            Monthly
          </button>
          <div
            className="pr-switch"
            role="switch"
            aria-checked={billing === "yearly"}
            tabIndex={0}
            onClick={() => setBilling(billing === "monthly" ? "yearly" : "monthly")}
            onKeyDown={(e) => {
              if (e.key === " " || e.key === "Enter") {
                e.preventDefault();
                setBilling(billing === "monthly" ? "yearly" : "monthly");
              }
            }}
            title="Toggle yearly billing"
          >
            <span className={`pr-switch__knob ${billing === "yearly" ? "is-on" : ""}`} />
            <span className="pr-switch__label">Yearly</span>
          </div>
        </div>
      </header>

      <div className="pr-grid">
        {PLANS.map((p, i) => (
          <PlanCard
            key={p.id}
            plan={p}
            index={i}
            billing={billing}
            currency={currency}
            badge={badgeFor(p)}
          />
        ))}
      </div>

      <footer className="pr-foot">
        <p className="pr-note">Prices are in {currency}. Taxes may apply. You can change or cancel anytime.</p>
        <div className="pr-cta">
          <a href="#contact" className="pr-btn pr-btn--ghost">Contact Us</a>
          <a href="#get-started" className="pr-btn pr-btn--primary">Get Started</a>
        </div>
      </footer>
    </section>
  );
}

/* ---------------------------------
   Card
---------------------------------- */
function PlanCard({
  plan, index, billing, currency, badge
}: {
  plan: Plan; index: number; billing: Billing; currency: string; badge: string;
}) {
  const tiltRef = useTilt();
  const price = priceLabel(plan, billing, currency);
  const unit = price === "Free" || price === "Custom"
    ? ""
    : billing === "monthly" ? "/mo" : "/yr";

  return (
    <article
      className={`pr-card ${plan.highlight ? "is-highlight" : ""}`}
      style={{ ["--delay" as any]: `${index * 60}ms` }}
      tabIndex={0}
      ref={tiltRef as any}
      aria-labelledby={`pr-${plan.id}-title`}
    >
      <div className="pr-card__border" />
      <div className="pr-card__glow" />

      <header className="pr-card__head">
        <div className="pr-card__titles">
          <h3 id={`pr-${plan.id}-title`} className="pr-card__title">{plan.name}</h3>
          <p className="pr-card__blurb">{plan.blurb}</p>
        </div>
        {badge && <span className="pr-badge">{badge}</span>}
      </header>

      <div className="pr-price">
        <span className="pr-price__main">{price}</span>
        {unit && <span className="pr-price__unit">{unit}</span>}
        {(billing === "yearly" && plan.monthly && plan.yearly) && (
          <span className="pr-price__sub">Billed annually</span>
        )}
      </div>

      <ul className="pr-list">
        {plan.features.map((f, i) => (
          <li key={`inc-${i}`} className="pr-li pr-li--yes">
            <CheckIcon /> <span>{f}</span>
          </li>
        ))}
        {plan.missing?.map((m, i) => (
          <li key={`miss-${i}`} className="pr-li pr-li--no">
            <MinusIcon /> <span>{m}</span>
          </li>
        ))}
      </ul>

      <div className="pr-card__footer">
        {plan.cta ? (
          <a className="pr-btn pr-btn--mini" href={plan.cta.href}>{plan.cta.label}</a>
        ) : (
          <span className="pr-spacer" />
        )}
      </div>
    </article>
  );
}
