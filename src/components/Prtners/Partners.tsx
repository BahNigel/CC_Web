import React, { useEffect, useMemo, useState } from "react";
import "./styles/Partners.css";
import { fetchGeneral, type General } from "../../lib/landingContent"; // ⬅️ adjust path if needed

type PartnerLogo = {
  name: string;
  src: string;    // image URL (svg/png)
  href?: string;  // optional click-through
};

const LOGOS: PartnerLogo[] = [
  { name: "Google", src: "https://upload.wikimedia.org/wikipedia/commons/2/2f/Google_2015_logo.svg", href: "https://about.google" },
  { name: "Microsoft", src: "https://upload.wikimedia.org/wikipedia/commons/9/96/Microsoft_logo_%282012%29.svg", href: "https://microsoft.com" },
  { name: "AWS", src: "https://upload.wikimedia.org/wikipedia/commons/9/93/Amazon_Web_Services_Logo.svg", href: "https://aws.amazon.com" },
  { name: "Stripe", src: "https://upload.wikimedia.org/wikipedia/commons/4/41/Stripe_Logo%2C_revised_2016.svg", href: "https://stripe.com" },
  { name: "Shopify", src: "https://upload.wikimedia.org/wikipedia/commons/4/4d/Shopify_logo_2018.svg", href: "https://shopify.com" },
  { name: "Twilio", src: "https://upload.wikimedia.org/wikipedia/commons/6/6f/Twilio-logo-red.svg", href: "https://twilio.com" },
  { name: "Figma", src: "https://upload.wikimedia.org/wikipedia/commons/3/33/Figma-logo.svg", href: "https://figma.com" },
  { name: "GitHub", src: "https://upload.wikimedia.org/wikipedia/commons/9/91/Octicons-mark-github.svg", href: "https://github.com" },
  { name: "React", src: "https://upload.wikimedia.org/wikipedia/commons/a/a7/React-icon.svg", href: "https://react.dev" },
  { name: "Node.js", src: "https://upload.wikimedia.org/wikipedia/commons/d/d9/Node.js_logo.svg", href: "https://nodejs.org" },
  { name: "Django", src: "https://upload.wikimedia.org/wikipedia/commons/7/75/Django_logo.svg", href: "https://www.djangoproject.com" },
  { name: "Firebase", src: "https://upload.wikimedia.org/wikipedia/commons/3/37/Firebase_Logo.svg", href: "https://firebase.google.com" },
];

function splitIntoRows(list: PartnerLogo[], rows = 2) {
  const out: PartnerLogo[][] = Array.from({ length: rows }, () => []);
  list.forEach((item, i) => out[i % rows].push(item));
  return out;
}

export default function PartnersSection({
  title = "Partners & Friends",
  subtitle = "Organizations and tools we collaborate with or draw inspiration from.",
  logos = LOGOS,
  rows = 2,
  grayscale = true,
  speedS = 26,            // base speed (seconds per loop)
  copies = 2,             // how many copies per row to render (2+ makes it circular)
  lang = "en",            // NEW: which /languages/<lang>/general.json to read
}: {
  title?: string;
  subtitle?: string;
  logos?: PartnerLogo[];
  rows?: number;
  grayscale?: boolean;
  speedS?: number;
  copies?: number;
  lang?: string;
}) {
  // general.json (loading/error/retry)
  const [general, setGeneral] = useState<General | null>(null);
  const [genErr, setGenErr] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const g = await fetchGeneral(lang);
        if (!mounted) return;
        setGeneral(g);
        setGenErr(null);
      } catch (e: any) {
        if (!mounted) return;
        setGenErr(e?.message || "Failed to load");
      }
    })();
    return () => { mounted = false; };
  }, [lang]);

  // ensure at least 2 copies for seamless loop
  const copiesSafe = Math.max(2, Math.floor(copies));
  const data = useMemo(() => splitIntoRows(logos, rows), [logos, rows]);

  const loadingText = general?.loading ?? "Loading…";
  const errorText = general?.error ?? "Failed to load";
  const retryText = general?.retry ?? "Try again later";

  return (
    <section id="partners" className="pt-wrap" aria-labelledby="pt-title">
      <div className="pt-bg" aria-hidden="true" />
      <header className="pt-head">
        <h2 id="pt-title" className="pt-title">{title}</h2>
        <p className="pt-subtitle">{subtitle}</p>
      </header>

      {/* Empty/No logos state (uses general.json copy) */}
      {logos.length === 0 ? (
        <div className="pt-empty" role="status" aria-live="polite">
          <p className="pt-empty__text">{errorText}</p>
          <p className="pt-empty__hint">{retryText}</p>
        </div>
      ) : (
        <>
          {/* Marquees */}
          <div className="pt-marquees" aria-label="Partner logos carousel">
            {data.map((row, rIdx) => (
              <div
                key={rIdx}
                className={`pt-marquee ${rIdx % 2 ? "is-reverse" : ""}`}
                style={
                  {
                    ["--speed" as any]: `${Math.max(12, speedS - rIdx * 4)}s`,
                    ["--copies" as any]: copiesSafe,
                  } as React.CSSProperties
                }
              >
                <div className="pt-marquee__track">
                  {Array.from({ length: copiesSafe })
                    .flatMap(() => row)
                    .map((logo, i) => {
                      const content = (
                        <img
                          src={logo.src}
                          alt={logo.name}
                          title={logo.name}
                          loading="lazy"
                          decoding="async"
                          className={`pt-logo__img ${grayscale ? "is-muted" : ""}`}
                        />
                      );
                      return (
                        <div className="pt-logo" key={`${logo.name}-${i}`}>
                          {logo.href ? (
                            <a
                              href={logo.href}
                              target="_blank"
                              rel="noreferrer"
                              aria-label={logo.name}
                              title={logo.name}
                            >
                              {content}
                            </a>
                          ) : (
                            content
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>
            ))}
          </div>

          {/* Reduced-motion fallback grid */}
          <ul className="pt-grid" role="list" aria-busy={general ? "false" : "true"} aria-label={general ? undefined : loadingText}>
            {logos.map((l, i) => (
              <li key={i} className="pt-grid__item">
                {l.href ? (
                  <a href={l.href} target="_blank" rel="noreferrer" aria-label={l.name}>
                    <img src={l.src} alt={l.name} loading="lazy" decoding="async" />
                  </a>
                ) : (
                  <img src={l.src} alt={l.name} loading="lazy" decoding="async" />
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
