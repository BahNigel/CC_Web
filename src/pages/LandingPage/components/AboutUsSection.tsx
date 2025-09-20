import React, { useCallback, useEffect, useRef, useState } from "react";
import "./styles/AboutUsSection.css";

type AboutUsItem = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
};

export default function AboutUsSection() {
  const items: AboutUsItem[] = [
    {
      id: "faith",
      title: "Rooted in Faith",
      subtitle: "Values that guide every decision",
      body:
        "We integrate timeless Christian principles into modern life—shaping how we learn, heal, build wealth, and connect. Our culture champions integrity, compassion, and service.",
      image:
        "https://media.istockphoto.com/id/163689960/photo/paper-men-joining-together-as-team-union-family-or-network.jpg?s=1024x1024&w=is&k=20&c=c9qYl7pIkGHIgR8yMvbZtX6mvMEvuHOgAnKG07y174g=",
    },
    {
      id: "education",
      title: "Education",
      subtitle: "From core understanding to real-world application",
      body:
        "Curricula, mentorship, and tools that turn knowledge into practice. We focus on strong fundamentals, clear structure, and measurable growth across disciplines.",
      image:
        "https://images.unsplash.com/photo-1513258496099-48168024aec0?q=80&w=1600&auto=format&fit=crop",
    },
    {
      id: "health",
      title: "Health",
      subtitle: "Whole-person well-being",
      body:
        "Practical guidance for body and mind—preventive care, healthy habits, and supportive communities that make consistency easier than willpower.",
      image:
        "https://images.unsplash.com/photo-1554284126-aa88f22d8b74?q=80&w=1600&auto=format&fit=crop",
    },
    {
      id: "finance",
      title: "Finance & Marketing",
      subtitle: "Stewardship, skill, and sustainable growth",
      body:
        "We teach ethical finance, smart budgeting, and entrepreneurial marketing—so people can build resilient income streams without compromising their values.",
      image:
        "https://images.unsplash.com/photo-1553729459-efe14ef6055d?q=80&w=1600&auto=format&fit=crop",
    },
    {
      id: "social",
      title: "Social Life",
      subtitle: "Community that actually helps you grow",
      body:
        "A healthy social graph: meaningful connections, accountability, and joyful experiences—online and offline—that reinforce your goals.",
      image:
        "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?q=80&w=1600&auto=format&fit=crop",
    },
  ];

  const [index, setIndex] = useState(0);
  const sectionRef = useRef<HTMLElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastSwitchRef = useRef(0);

  // compute using page scrollY vs section offsetTop (more reliable with sticky)
  const computeAndSetIndex = useCallback(() => {
    const el = sectionRef.current;
    if (!el) return;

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
    if (!el) return;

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

  return (
    <section
      id="about"
      ref={sectionRef}
      className="aboutus"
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
            <article
              key={item.id}
              className={`aboutus__panel ${i === index ? "is-active" : ""}`}
              aria-hidden={i !== index}
            >
              <div className="aboutus__eyebrow">About Us</div>
              <h2 className="aboutus__title">{item.title}</h2>
              <h3 className="aboutus__subtitle">{item.subtitle}</h3>
              <p className="aboutus__body">{item.body}</p>
            </article>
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
        </div>
      </div>
    </section>
  );
}
