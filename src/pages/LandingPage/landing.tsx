// src/pages/LandingPage/landing.tsx
import React from "react";
import Header from "../../components/Header/header";
import Footer from "../../components/Footer/footer";
import Hero from "./components/Hero";
import LogoCloud from "./components/LogoCloud";
import AboutUsSection from "./components/AboutUsSection";
import Testimonials from "./components/Testimonials";
import "./styles/landing.css";
import ServicesSection from "./components/Services";
import FeaturesSection from "./components/Features";
import PricingSection from "./components/Pricing";
import FAQSection from "./components/FAQ";
import PartnersSection from "../../components/Prtners/Partners";

type LandingProps = {
  theme: "light" | "dark";
  toggle: () => void;
};

export default function LandingPage({ theme, toggle }: LandingProps) {
  return (
    <div style={{ backgroundColor: theme === "dark" ? '#050508' : '#ffffff' }} className={theme === "dark" ? "dark bg-neutral-950 text-white" : "bg-white text-neutral-900"}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main" className="relative isolate" style={{ backgroundColor: theme === "dark" ? "#050508" : "#fff" }}>
        <div aria-hidden className="pointer-events-none absolute inset-x-0 -top-24 -z-10 blur-3xl">
          <div className="mx-auto h-56 w-3/4 rounded-full bg-gradient-to-tr from-indigo-500/20 via-sky-500/20 to-cyan-400/20" />
        </div>

        {/* If your Hero accepts theme, pass it too (it does in your About version) */}
        <Hero />
        <LogoCloud />
        <AboutUsSection />
        <Testimonials theme={theme} />
        <ServicesSection theme={theme} />
        <FeaturesSection theme={theme} />
        <PricingSection theme={theme} currency="$" defaultBilling="monthly" />
        <FAQSection theme={theme} />
      </main>

      <Footer theme={theme} />

      <PartnersSection />
    </div>
  );
}
