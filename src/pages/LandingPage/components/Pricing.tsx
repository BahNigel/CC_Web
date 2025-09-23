import React, { useRef, useEffect, useState } from "react";
import "./styles/Pricing.css";
import {
  type LandingContent,
  type PricingSectionContent,
  type PricingPlan,
  fetchLandingContent,
} from "../../../lib/landingContent"; // ← adjust relative path if needed

/* ---------------------------------
   Helpers (unchanged behavior)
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

/** Tiny template helper for things like "Save {{pct}}%" or "Prices are in {{currency}}..." */
function tmpl(s: string, vars: Record<string, string | number>) {
  return s.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, k) => String(vars[k] ?? ""));
}

function formatMoney(value: number, currency = "$") {
  return `${currency}${value.toLocaleString(undefined, { maximumFractionDigits: 0 })}`;
}

function priceLabel(
  plan: PricingPlan,
  billing: Billing,
  labels: PricingSectionContent["priceLabels"],
  currency = "$"
) {
  const v = billing === "monthly" ? plan.monthly : plan.yearly;
  if (v === 0) return labels.free;
  if (v == null) return labels.custom;
  return formatMoney(v, currency);
}

function savingsPct(plan: PricingPlan) {
  if (plan.monthly == null || plan.yearly == null) return 0;
  const fullYear = plan.monthly * 12;
  const saved = fullYear - plan.yearly;
  return saved > 0 ? Math.round((saved / fullYear) * 100) : 0;
}

/* ---------------------------------
   Icons (unchanged)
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
   Main Component (now data-driven)
---------------------------------- */
export default function PricingSection({
  currency = "$",
  defaultBilling = "monthly" as Billing,
  theme,
  lang = "en", // optional, default to 'en'
}: {
  currency?: string;
  defaultBilling?: Billing;
  theme: any;
  lang?: string;
}) {
  const [billing, setBilling] = useState<Billing>(defaultBilling);
  const [content, setContent] = useState<LandingContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [isLoading, setLoading] = useState<boolean>(true);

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
    return () => { mounted = false; };
  }, [lang]);

  if (isLoading) {
    const loadingText = content?.loading || "Loading content...";
    return <section className={`pr-wrap ${theme === 'dark' ? 'p--dark' : 'p--light'}`}>
      <div className="pr-bg" aria-hidden="true" />
      <div className="pr-head"><p className="pr-subtitle">{loadingText}</p></div>
    </section>;
  }

  if (err || !content) {
    const errorText = content?.error || err || "Failed to load content";
    return <section className={`pr-wrap ${theme === 'dark' ? 'p--dark' : 'p--light'}`}>
      <div className="pr-bg" aria-hidden="true" />
      <div className="pr-head"><p className="pr-subtitle">{String(errorText)}</p></div>
    </section>;
  }

  const pricing = content.pricing;
  const note = tmpl(pricing.footer.noteTemplate, { currency });
  const saveTpl = pricing.priceLabels.savePercentTemplate;

  const badgeFor = (p: PricingPlan) => {
    const pct = savingsPct(p);
    if (billing === "yearly" && pct >= 5) return tmpl(saveTpl, { pct });
    return p.badge || "";
    };

  return (
    <section className={`pr-wrap ${theme === 'dark' ? 'p--dark' : 'p--light'}`}>
      <div className="pr-bg" aria-hidden="true" />
      <header className="pr-head">
        <h2 id="pr-title" className="pr-title">{pricing.title}</h2>
        <p className="pr-subtitle">{pricing.subtitle}</p>

        {/* Billing Toggle */}
        <div className="pr-billing" role="group" aria-label="Billing period">
          <button
            type="button"
            className={`pr-pill ${billing === "monthly" ? "is-active" : ""}`}
            onClick={() => setBilling("monthly")}
            aria-pressed={billing === "monthly"}
          >
            {pricing.billingLabels.monthly}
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
            title={pricing.billingLabels.yearly}
          >
            <span className={`pr-switch__knob ${billing === "yearly" ? "is-on" : ""}`} />
            <span className="pr-switch__label">{pricing.billingLabels.yearly}</span>
          </div>
        </div>
      </header>

      <div className="pr-grid">
        {pricing.plans.map((p, i) => (
          <PlanCard
            key={p.id}
            plan={p}
            index={i}
            billing={billing}
            currency={currency}
            labels={pricing.priceLabels}
            billedAnnuallyLabel={pricing.billingLabels.billedAnnually}
            badge={badgeFor(p)}
          />
        ))}
      </div>

      <footer className="pr-foot">
        <p className="pr-note">{note}</p>
        <div className="pr-cta">
          <a href={pricing.footer.contact.href} className="pr-btn pr-btn--ghost">
            {pricing.footer.contact.label}
          </a>
          <a href={pricing.footer.getStarted.href} className="pr-btn pr-btn--primary">
            {pricing.footer.getStarted.label}
          </a>
        </div>
      </footer>
    </section>
  );
}

/* ---------------------------------
   Card (reads labels from JSON)
---------------------------------- */
function PlanCard({
  plan, index, billing, currency, labels, billedAnnuallyLabel, badge
}: {
  plan: PricingPlan;
  index: number;
  billing: Billing;
  currency: string;
  labels: PricingSectionContent["priceLabels"];
  billedAnnuallyLabel: string;
  badge: string;
}) {
  const tiltRef = useTilt();
  const price = priceLabel(plan, billing, labels, currency);
  const unit =
    price === labels.free || price === labels.custom
      ? ""
      : billing === "monthly"
      ? labels.perMonth
      : labels.perYear;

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
        {(billing === "yearly" && plan.monthly != null && plan.yearly != null) && (
          <span className="pr-price__sub">{billedAnnuallyLabel}</span>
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
