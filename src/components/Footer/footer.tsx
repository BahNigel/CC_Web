import React, { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Github,
  Linkedin,
  Twitter,
  Mail,
  Rocket,
  Globe,
  ArrowUp
} from "lucide-react";
import "./styles/footer-theme.css";

/**
 * Enterprise-grade React Footer (accessibility-first, responsive, SSR-safe)
 *
 * Props:
 *  - brand: { name: string, href?: string }
 *  - columns: Array<{ title: string, links: Array<{ label: string, href: string, external?: boolean }> }>
 *  - legal: { privacy?: string, terms?: string, status?: string }
 *  - social: { github?: string, linkedin?: string, twitter?: string }
 *  - onSubscribe?: (email: string) => void | Promise<void>
 *  - locale?: string
 *  - theme?: string ('dark' to enable dark mode class gate)
 */

const Brand = ({ name = "NeuraTech", href = "#" }) => (
  <a
    href={href}
    aria-label={`${name} homepage`}
    className="relative inline-flex items-center gap-2 font-semibold text-lg"
  >
    <span className="grid place-content-center size-8 rounded-xl bg-gradient-to-tr text-white shadow-custom-blue">
      <Rocket className="size-4" />
    </span>
    <span className="tracking-tight">
      {name.replace(/Tech$/, "")}
      <span className="text-sky-400">Tech</span>
    </span>
  </a>
);

type FooterProps = {
  brand?: { name: string; href?: string };
  columns?: Array<{
    title: string;
    links: Array<{ label: string; href: string; external?: boolean }>;
  }>;
  legal?: { privacy?: string; terms?: string; status?: string };
  social?: { github?: string; linkedin?: string; twitter?: string };
  onSubscribe?: (email: string) => void | Promise<void>;
  locale?: string;
  theme?: string;
};

export default function Footer({
  brand = { name: "NeuraTech", href: "#" },
  columns = [
    {
      title: "Company",
      links: [
        { label: "About", href: "#" },
        { label: "Careers", href: "#" },
        { label: "Press", href: "#" },
        { label: "Contact", href: "#" },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Docs", href: "#" },
        { label: "API", href: "#" },
        { label: "Guides", href: "#" },
        { label: "Security", href: "#" },
      ],
    },
  ],
  legal = { privacy: "#", terms: "#", status: "#" },
  social = { github: "#", linkedin: "#", twitter: "#" },
  onSubscribe,
  locale = "EN",
  theme,
}: FooterProps) {
  const prefersReducedMotion = useReducedMotion();
  const year = useMemo(() => new Date().getFullYear(), []);
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const inputRef = useRef(null);

  interface NewsletterFormEvent extends React.FormEvent<HTMLFormElement> {}

  interface NewsletterInputRef {
    focus(): void;
  }

  const handleSubmit = async (e: NewsletterFormEvent) => {
    e.preventDefault();
    if (!onSubscribe) return;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      (inputRef.current as NewsletterInputRef | null)?.focus();
      return;
    }
    try {
      setSubmitting(true);
      await onSubscribe(email);
      setEmail("");
    } finally {
      setSubmitting(false);
    }
  };

  const socialItems = [
    { key: "github", Icon: Github, href: social.github, label: "GitHub" },
    { key: "linkedin", Icon: Linkedin, href: social.linkedin, label: "LinkedIn" },
    { key: "twitter", Icon: Twitter, href: social.twitter, label: "Twitter" },
  ].filter((s) => !!s.href);

  const variants = {
    meshTop: {
      initial: { opacity: 0, y: prefersReducedMotion ? 0 : -8 },
      animate: { opacity: 1, y: 0 },
    },
    meshBottom: {
      initial: { opacity: 0, y: prefersReducedMotion ? 0 : 8 },
      animate: { opacity: 1, y: 0 },
    },
  };

  return (
    <footer
      role="contentinfo"
      data-testid="footer-root"
      style={{backgroundColor: "var(--nt-bg)"}}
      className={`${theme === "dark" ? "dark" : ""} border-t border-neutral-200/60 bg-white/50 backdrop-blur-xl dark:border-neutral-800/60 dark:bg-neutral-950/60`}
    >
      {/* Gradient mesh background */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <motion.div
          {...variants.meshTop}
          transition={{ duration: 0.6 }}
          className="absolute -top-24 left-1/3 h-64 w-64 rounded-full bg-sky-500/20 blur-3xl"
        />
        <motion.div
          {...variants.meshBottom}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="absolute -bottom-24 right-1/4 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
        />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Brand {...brand} />
            <p className="mt-3 text-sm text-neutral-600 dark:text-neutral-400">
              Building resilient, AI-powered experiences.
            </p>
            {socialItems.length > 0 && (
              <div className="mt-4 flex gap-3" aria-label="Social media">
                {socialItems.map(({ key, Icon, href, label }) => (
                  <a
                    key={key}
                    href={href}
                    aria-label={label}
                    className="rounded-xl border border-neutral-200/60 p-2 hover:bg-neutral-100/60 focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:border-neutral-700/60 dark:hover:bg-neutral-800/60"
                  >
                    <Icon className="size-4" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {columns.map((col) => (
            <nav key={col.title} aria-label={col.title} className="min-w-0">
              <div className="text-sm font-semibold mb-3">{col.title}</div>
              <ul className="space-y-2 text-sm text-neutral-600 dark:text-neutral-400">
                {col.links.map((lnk) => (
                  <li key={lnk.label}>
                    <a
                      className="hover:underline focus:outline-none focus:ring-2 focus:ring-sky-400/50 rounded"
                      href={lnk.href}
                      target={lnk.external ? "_blank" : undefined}
                      rel={lnk.external ? "noopener noreferrer" : undefined}
                    >
                      {lnk.label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}

          {/* Newsletter */}
          <div>
            <div className="text-sm font-semibold mb-3">Newsletter</div>
            <form
              onSubmit={handleSubmit}
              className="space-y-3"
              aria-label="Newsletter subscription"
              data-testid="newsletter-form"
            >
              <div className="relative">
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  ref={inputRef}
                  id="newsletter-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-2xl border border-neutral-200/70 bg-white/70 px-4 py-3 text-sm shadow-sm outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-sky-400/50 dark:border-neutral-700/70 dark:bg-neutral-900/70"
                />
                <Mail className="pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
              </div>
              <button
                type="submit"
                disabled={submitting || !email}
                className="w-full rounded-2xl bg-gradient-to-tr px-4 py-3 text-sm font-semibold text-white shadow-custom hover:brightness-110 disabled:opacity-60"
              >
                {submitting ? "Subscribing…" : "Subscribe"}
              </button>
            </form>

            {/* Locale switcher (stub) */}
            <div className="mt-4 inline-flex items-center gap-2 rounded-xl border border-neutral-200/60 bg-white/60 px-3 py-2 text-xs shadow-sm dark:border-neutral-700/60 dark:bg-neutral-900/60">
              <Globe className="size-4" /> {locale}
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-neutral-200/60 pt-6 text-xs text-neutral-500 dark:border-neutral-800/60 sm:flex-row">
          <div>
            © {year} {brand?.name || "NeuraTech"}, Inc. All rights reserved.
          </div>
          <div className="flex items-center gap-4" aria-label="Legal links">
            {legal.privacy && (
              <a
                href={legal.privacy}
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-sky-400/50 rounded"
              >
                Privacy
              </a>
            )}
            {legal.terms && (
              <a
                href={legal.terms}
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-sky-400/50 rounded"
              >
                Terms
              </a>
            )}
            {legal.status && (
              <a
                href={legal.status}
                className="hover:underline focus:outline-none focus:ring-2 focus:ring-sky-400/50 rounded"
              >
                Status
              </a>
            )}
          </div>
        </div>

        {/* Back to top */}
        <div className="mt-6 flex justify-end">
          <a
            href="#top"
            className="inline-flex items-center gap-2 rounded-xl border border-neutral-200/60 bg-white/60 px-3 py-2 text-xs shadow-sm hover:bg-neutral-100/60 focus:outline-none focus:ring-2 focus:ring-sky-400/50 dark:border-neutral-700/60 dark:bg-neutral-900/60 dark:hover:bg-neutral-800/60"
            aria-label="Back to top"
          >
            <ArrowUp className="size-4" />
            Back to top
          </a>
        </div>
      </div>
    </footer>
  );
}
