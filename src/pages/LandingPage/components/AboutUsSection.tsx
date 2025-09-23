// src/pages/LandingPage/components/AboutUsSection.tsx
import React, { useCallback, useEffect, useRef, useState } from "react";
import "./styles/AboutUsSection.css";
import {
  fetchLandingContent,
  fetchGeneral,
  type General,
  type LandingContent,
  type AboutSection,
} from "../../../lib/landingContent";

import { FaUsers, FaCross, FaBible, FaDove, FaPrayingHands } from "react-icons/fa";

export default function AboutUsSection() {
  const [content, setContent] = useState<LandingContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [ui, setUI] = useState<General | null>(null);

  // Fetch content (en) on mount
  useEffect(() => {
    fetchLandingContent("en")
      .then(setContent)
      .catch((e) => setErr(e.message));
    fetchGeneral("en")
      .then(setUI)
      .catch((e) => setErr(e.message));
  }, []);

  // Derived items from JSON (safe fallback to empty array before load)
  const items: AboutSection[] = content?.aboutUs.sections ?? [];

  const [index, setIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastSwitchRef = useRef(0);

  // Keep selected index in range if items length changes
  useEffect(() => {
    setIndex((i) => Math.min(Math.max(0, i), Math.max(0, items.length - 1)));
  }, [items.length]);

  // compute using page scrollY vs section offsetTop (works with sticky)
  const computeAndSetIndex = useCallback(() => {
    const el = sectionRef.current;
    if (!el || items.length === 0) return;

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const pageTop = el.offsetTop; // distance from document top
    const totalScrollable = Math.max(1, el.offsetHeight - vh); // ≈ (items.length - 1) * vh
    const y = window.scrollY || window.pageYOffset || 0;

    // progress within this section [0 .. totalScrollable]
    const local = Math.min(Math.max(y - pageTop, 0), totalScrollable);

    const steps = Math.max(1, items.length - 1);
    const stepSize = totalScrollable / steps;
    const next = Math.round(local / stepSize);

    const now = performance.now();
    if (next !== index && now - lastSwitchRef.current > 120) {
      setIndex(next);
      lastSwitchRef.current = now;
    }
  }, [index, items.length]);

  const onScroll = useCallback(() => {
    if (rafRef.current != null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      computeAndSetIndex();
    });
  }, [computeAndSetIndex]);

  useEffect(() => {
    // initialize after mount and after images load (images affect height)
    computeAndSetIndex();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    window.addEventListener("load", onScroll, { passive: true }); // ensure after images

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("load", onScroll);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [onScroll, computeAndSetIndex]);

  // Smooth scroll + immediate visual switch (don’t wait for the scroll handler)
  const scrollToIndex = (target: number) => {
    const el = sectionRef.current;
    if (!el || items.length === 0) return;

    const clamped = Math.max(0, Math.min(target, items.length - 1));
    setIndex(clamped); // switch panel/image NOW

    const vh = window.innerHeight || document.documentElement.clientHeight;
    const totalScrollable = Math.max(1, el.offsetHeight - vh);
    const steps = Math.max(1, items.length - 1);
    const stepSize = totalScrollable / steps;

    const pageTop = el.offsetTop;
    const targetY = pageTop + stepSize * clamped;

    window.scrollTo({ top: targetY, behavior: "smooth" });
  };

  if (err) {
    return (
      <section className="aboutus">
        <div className="aboutus__right" style={{ padding: 24 }}>
          <p className="text-red-500">{ui?.error}: {err}</p>
        </div>
      </section>
    );
  }

  if (!content || items.length === 0) {
    return (
      <section className="aboutus">
        <div className="aboutus__right" style={{ padding: 24 }}>
          {ui?.loading}
        </div>
      </section>
    );
  }

  return (
    <section
      id="about"
      ref={sectionRef}
      className="aboutus"
      // CSS var to let your styles know how many steps exist
      style={{ ["--steps" as any]: String(items.length) }}
    >
      <div className="aboutus__sticky">
        {/* Left: Images */}
        <div className="aboutus__left" aria-hidden="true">
          {items.map((item, i) => (
            <div
              key={item.id}
              className={`aboutus__image ${i === index ? "is-active" : ""}`}
              style={{ backgroundImage: `url('${item.image}')` }}
            />
          ))}
          <div className="aboutus__vignette" />
        </div>

        {/* Right: Copy */}
        <div className="aboutus__right">
          {items.map((item, i) => (
            <>
            <article
              key={item.id}
              className={`aboutus__panel ${i === index ? "is-active" : ""}`}
              aria-hidden={i !== index}
            >
              <div className="aboutus__eyebrow">{content.aboutUs.title}</div>
              <h2 className="aboutus__title">{item.title}</h2>
              <h3 className="aboutus__subtitle">{item.subtitle}</h3>
              <p className="aboutus__body">{item.body}</p>
            </article>
            
            </>
          ))}

          {/* Progress dots */}
          <div className="aboutus__dots" role="tablist" aria-label="About Us steps">
            {items.map((_, i) => (
              <button
                key={i}
                className={`aboutus__dot ${i === index ? "is-active" : ""}`}
                onClick={() => scrollToIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                aria-selected={i === index}
              />
            ))}
          </div>
          {/* Cube — centered and a few px after the text */}
          <div className="aboutus__cubeWrap" aria-hidden="true">
            <div className="scene">
              <div className="cube">
                <div className="face front"><span className="face__inner">CC</span></div>

                <div className="face back">
                  <span className="face__inner"><FaBible size={28} /></span>
                </div>

                <div className="face right">
                  <span className="face__inner"><FaCross size={28} /></span>
                </div>

                <div className="face left">
                  <span className="face__inner"><FaUsers size={28} /></span>
                </div>

                <div className="face top">
                  <span className="face__inner"><FaDove size={28} /></span>
                </div>

                <div className="face bottom">
                  <span className="face__inner"><FaPrayingHands size={28} /></span>
                </div>
              </div>
            </div>
          </div>


        </div>
      </div>
    </section>
  );
}
