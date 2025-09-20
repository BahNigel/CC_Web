import { useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Sparkles,
} from "lucide-react";
import './styles/Hero.css';


const HERO_IMG = "/images/hero-img.avif"; // Update the path as needed
export default function Hero() {
  const reduce = useReducedMotion();

  const fadeUp = {
    initial: { opacity: 0, y: 14 },
    whileInView: { opacity: 1, y: 0 },
    transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] },
    viewport: { once: true, amount: 0.6 },
  } as const;

  return (
    <section className="relative overflow-hidden min-h-[80vh]">
      {/* Background image + animated layers */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div
          className="hero-bg"
          style={{ backgroundImage: `url(${HERO_IMG})` }}
        />
        <svg
          className="hero-lines"
          viewBox="0 0 1000 600"
          preserveAspectRatio="none"
        >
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

          {/* Curved paths between corners (short glowing segment “bounces”) */}
          <path
            className="blip blip-a"
            d="M 0 0 Q 250 120 500 300 T 1000 600"
            stroke="url(#lineGrad1)"
          />
          <path
            className="blip blip-b"
            d="M 1000 0 Q 750 120 500 300 T 0 600"
            stroke="url(#lineGrad2)"
          />
          <path
            className="blip blip-c"
            d="M 0 600 Q 300 420 500 300 T 1000 0"
            stroke="url(#lineGrad1)"
          />
          <path
            className="blip blip-d"
            d="M 1000 600 Q 700 420 500 300 T 0 0"
            stroke="url(#lineGrad2)"
          />
        </svg>

        <div className="hero-vignette" />
        <div className="hero-grain" />
      </div>

      {/* Content on top */}
      <div className="mx-auto flex min-h-[80vh] items-center px-4 py-16 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <h1
            {...fadeUp}
            className="text-5xl font-extrabold tracking-tight sm:text-6xl"
          >
            Christian Community{" - "}
            <span style={{borderRadius: 10, padding: "0px 4px  0px 4px"}} className="hero-gradient bg-clip-text text-transparent">
              Kingdom Impact Venture
            </span>
          </h1>

          <p
            {...fadeUp}
            className="mt-5 text-base text-neutral-100 drop-shadow-[0_1px_0_rgba(0,0,0,.25)] dark:text-neutral-200"
          >
            Discover your God-given purpose, and step into a place where
            the Father has designed you to unleash the full
            potential He planted within you.
          </p>

          <div
            {...fadeUp}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
            style={{display: 'flex', justifyContent: 'center', alignItems: 'center', marginBottom: 20}}
          >
            <a
              href="#get-started"
              style={{margin: 5, padding: 5}}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-tr from-indigo-600 via-sky-600 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-10px_rgba(14,165,233,.6)] hover:brightness-110"
            >
              <Sparkles className="size-4" /> Save My Spot
            </a>
            <a
              href="#blogs"
              style={{margin: 5, padding: 5}}
              className="inline-flex items-center gap-2 rounded-xl border border-white/40 bg-white/10 px-6 py-3 text-sm font-semibold text-white backdrop-blur hover:bg-white/20"
            >
              Read Blogs <ArrowRight className="size-4" />
            </a>
          </div>

          <div
            {...fadeUp}
            className="mt-10 grid gap-6 sm:grid-cols-2"
          >
            <a
              href="/kiv"
              className="card-custom"
              style={{textDecoration: 'none', color: "white"}}
            >
              <div className="mb-1 text-md font-bold">KIV - Kingdom Impact Ventures</div>
              <p className="text-sm text-white/80">
                We are the faith-driven innovation branch of CC, dedicated to creating an environment 
                where you can discover your God-given purpose and fully express the unique potential 
                He has placed within you.
              </p>
            </a>

            <a
              href="/shekina"
              style={{textDecoration: 'none', color: "white"}}
              className="card-custom"
            >
              <div className="mb-1 text-md font-bold">Shekina Global</div>
              <p className="text-sm text-white/80">
                As the ministry arm of CC, we nurture the spiritual, physical, and mental well-being 
                of every member, ensuring that each venture remains deeply rooted in God our Father 
                while thriving in excellence.
              </p>
            </a>
          </div>


        </div>
      </div>
    </section>
  );
}