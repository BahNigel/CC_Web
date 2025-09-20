import React, { useEffect, useMemo, useRef, useState } from "react";
import Header from "../../components/Header/header";
import Footer from "../../components/Footer/footer";
import Hero from "./components/Hero";
import LogoCloud from "./components/LogoCloud";
import AboutUsSection from "./components/AboutUsSection";
import Testimonials from "./components/Testimonials";
import './styles/landing.css';
import {
  Zap,
} from "lucide-react";
import ServicesSection from "./components/Services";
import FeaturesSection from "./components/Features";
import PricingSection from "./components/Pricing";
import FAQSection from "./components/FAQ";
import PartnersSection from "../../components/Prtners/Partners";

/************
 * ENTERPRISE LANDING PAGE (Header + Sections + Footer)
 *
 * - Accessibility-first: semantic landmarks, skip links, keyboard nav, focus management
 * - SSR-safe theme detection; prefers-reduced-motion support
 * - Polished visual system: glassmorphism, gradients, subtle motion, tasteful shadows
 * - Production UX: responsive, a11y labels, testids, modular sections
 * - TailwindCSS required; dark mode = 'class'
 ************/

/***********************
 * THEME & UTIL HOOKS
 ***********************/
function useThemeGate(initial = "dark") {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    setMounted(true);
    try {
      const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      setTheme(prefersDark ? "dark" : "light");
    } catch (_) {}
  }, []);
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { mounted, theme, toggle };
}

/***********************
 * PAGE
 ***********************/
export default function LandingPage(){
  const { theme, toggle } = useThemeGate();
  return (
    <div className={theme === "dark" ? "dark bg-neutral-950 text-white" : "bg-white text-neutral-900"}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main" className="relative isolate" style={{backgroundColor: theme==="dark"?"#050508":"#fff"}}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 blur-3xl">
          <div className="mx-auto h-56 w-3/4 rounded-full bg-gradient-to-tr from-indigo-500/20 via-sky-500/20 to-cyan-400/20" />
        </div>

        <Hero/>
        <LogoCloud/>
        <AboutUsSection/>
        <Testimonials theme={theme}/>
        <ServicesSection theme={theme} />
        <FeaturesSection theme={theme} />
        <PricingSection theme={theme} currency="$" defaultBilling="monthly" />
        <FAQSection theme={theme} />
      </main>

      <Footer theme={theme}/>
      
      <PartnersSection
        // optional props:
        // title="Our Partners"
        // rows={2}
        // grayscale={true}
        // speedS={26}
        // logos={[ ...your own logos here... ]}
      />
    </div>
  );
}
