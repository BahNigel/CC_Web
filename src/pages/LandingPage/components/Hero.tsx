// src/pages/LandingPage/components/Hero.tsx
import { useEffect, useState } from "react";
import { ArrowRight, Sparkles } from "lucide-react";
import "./styles/Hero.css";
import { fetchLandingContent, fetchGeneral, type General, type LandingContent } from "../../../lib/landingContent";

const HERO_IMG = "/images/hero-img.avif";

export default function Hero() {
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

  if (err) return <p className="text-red-500">{ui?.error}: {err}</p>;
  if (!content) return <p>{ui?.loading}</p>;

  return (
    <section className="relative overflow-hidden min-h-[80vh]">
      {/* Background image + layers */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="hero-bg" style={{ backgroundImage: `url(${HERO_IMG})` }} />

        <svg className="hero-lines" viewBox="0 0 1000 600" preserveAspectRatio="none">
          <defs>
            <linearGradient id="lineGrad1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#60a5fa" stopOpacity="0" />
              <stop offset="35%" stopColor="#38bdf8" stopOpacity=".95" />
              <stop offset="65%" stopColor="#22d3ee" stopOpacity=".95" />
              <stop offset="100%" stopColor="#a78bfa" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="lineGrad2" x1="100%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#a78bfa" stopOpacity="0" />
              <stop offset="35%" stopColor="#6366f1" stopOpacity=".95" />
              <stop offset="65%" stopColor="#06b6d4" stopOpacity=".95" />
              <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
            </linearGradient>
          </defs>

          <path className="blip blip-a" d="M 0 0 Q 250 120 500 300 T 1000 600" stroke="url(#lineGrad1)" />
          <path className="blip blip-b" d="M 1000 0 Q 750 120 500 300 T 0 600" stroke="url(#lineGrad2)" />
          <path className="blip blip-c" d="M 0 600 Q 300 420 500 300 T 1000 0" stroke="url(#lineGrad1)" />
          <path className="blip blip-d" d="M 1000 600 Q 700 420 500 300 T 0 0" stroke="url(#lineGrad2)" />
        </svg>

        <div className="hero-vignette" />
        <div className="hero-grain" />
      </div>

      {/* Content */}
      <div className="mx-auto flex min-h-[80vh] items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl">
            {content.hero.title.title_1}
            {content.hero.title.title_2}
            <span
              style={{ borderRadius: 10, padding: "0px 4px" }}
              className="hero-gradient bg-clip-text text-transparent"
            >
              {content.hero.title.title_3}
            </span>
          </h1>

          <p className="mt-5 text-base text-neutral-100 drop-shadow-[0_1px_0_rgba(0,0,0,.25)] dark:text-neutral-200">
            {content.hero.subtitle}
          </p>

          <div
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{ display: "flex", justifyContent: "center", alignItems: "center", marginBottom: 20 }}
          >
            <a
              href="#get-started"
              style={{ margin: 5, padding: 5 }}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-tr from-indigo-600 via-sky-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(14,165,233,.6)] hover:brightness-110"
            >
              <Sparkles className="size-4" /> {content.hero.cta}
            </a>
            <a
              href="#blogs"
              style={{ margin: 5, padding: 5 }}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
            >
              {content.hero.blog} <ArrowRight className="size-4" />
            </a>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2">
            <a href="/kiv" className="card-custom" style={{ textDecoration: "none", color: "white" }}>
              <div style={{ fontWeight: 900 }} className="mb-1 text-md font-bold">{content.hero.faword.faword_1.title}</div>
              <p className="text-sm text-white/80">{content.hero.faword.faword_1.description}</p>
            </a>

            <a href="/shekina" className="card-custom" style={{ textDecoration: "none", color: "white" }}>
              <div style={{ fontWeight: 900 }} className="mb-1 text-md font-bold">{content.hero.faword.faword_2.title}</div>
              <p className="text-sm text-white/80">{content.hero.faword.faword_2.description}</p>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
