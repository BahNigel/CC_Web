import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import "./styles/header-theme.css";
import {
  Menu,
  X,
  ChevronDown,
  Search as SearchIcon,
  Sun,
  Moon,
  Bell,
  Globe,
  User
} from "lucide-react";

import {
  type HeaderContent,
  type HeaderNavItem,
  fetchHeaderContent,
} from "../../lib/headerContent"; // ⬅️ adjust path if needed

function useScrollShadow(threshold = 8) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > threshold);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [threshold]);
  return scrolled;
}

// SSR-safe theme gate to avoid hydration mismatch
function useThemeGate(initial = "dark") {
  const [mounted, setMounted] = useState(false);
  const [theme, setTheme] = useState(initial);
  useEffect(() => {
    setMounted(true);
    try {
      const prefersDark = window.matchMedia?.("(prefers-color-scheme: dark)").matches;
      setTheme(prefersDark ? "dark" : "light");
    } catch (_) { /* no-op */ }
  }, []);
  const toggle = () => setTheme((t) => (t === "dark" ? "light" : "dark"));
  return { mounted, theme, toggle };
}

// click-outside util
interface ClickOutsideHandler {
  (event: MouseEvent | TouchEvent): void;
}
interface RefObject<T> { current: T | null; }
function useOnClickOutside<T extends HTMLElement>(
  ref: RefObject<T>,
  handler: ClickOutsideHandler
): void {
  useEffect(() => {
    const listener = (e: MouseEvent | TouchEvent) => {
      if (!ref.current || ref.current.contains(e.target as Node)) return;
      handler(e);
    };
    document.addEventListener("mousedown", listener);
    document.addEventListener("touchstart", listener);
    return () => {
      document.removeEventListener("mousedown", listener);
      document.removeEventListener("touchstart", listener);
    };
  }, [ref, handler]);
}

interface HeaderProps {
  theme?: string;
  onToggleTheme?: () => void;
  /** Optional override; if omitted, uses JSON nav */
  nav?: HeaderNavItem[];
  onSearch?: (query: string) => void;
  /** Optional override user name; falls back to JSON default */
  user?: { name?: string };
  /** Language code for loading header.json */
  lang?: string;
}

const Brand: React.FC<{ brand: HeaderContent["brand"] }> = ({ brand }) => (
  <a
    href={brand.homeHref}
    aria-label={brand.ariaHome}
    style={{ textDecoration: "none" }}
    className="relative inline-flex items-center gap-2 font-semibold text-lg"
  >
    <span className="grid place-content-center size-8 rounded-xl bg-gradient-to-tr text-white shadow-custom-blue">
      {brand.abbr}
    </span>
    <span className="tracking-tight">
      {brand.nameMain}
      <span className="text-sky-400">{brand.nameAccent}</span>
    </span>
  </a>
);

export default function Header({
  theme: themeProp,
  onToggleTheme,
  nav: navOverride,
  onSearch,
  user,
  lang = "en",
}: HeaderProps) {
  const prefersReducedMotion = useReducedMotion();
  const scrolled = useScrollShadow(4);

  const { theme, toggle } = useThemeGate("dark");
  const effectiveTheme = themeProp || theme;
  const toggleTheme = onToggleTheme || toggle;

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState(-1);
  const [showSearch, setShowSearch] = useState(false);

  const drawerRef = useRef<HTMLDivElement | null>(null);
  useOnClickOutside(drawerRef, () => setMobileOpen(false));

  // Load header content
  const [content, setContent] = useState<HeaderContent | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const data = await fetchHeaderContent(lang);
        if (!mounted) return;
        setContent(data);
        setErr(null);
      } catch (e: any) {
        if (!mounted) return;
        setErr(e?.message || "Failed to load header");
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, [lang]);

  // Focus trap for mobile drawer
  useEffect(() => {
    if (!mobileOpen) return;
    const drawer = drawerRef.current;
    if (!drawer) return;
    const focusable = drawer.querySelectorAll(
      'a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    const first = focusable[0] as HTMLElement | undefined;
    const last = focusable[focusable.length - 1] as HTMLElement | undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
      if (e.key !== "Tab") return;
      if (focusable.length === 0) return;
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault(); last?.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first?.focus();
      }
    };
    drawer.addEventListener("keydown", onKeyDown);
    first?.focus();
    return () => drawer.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  interface NavKeyDownEvent extends React.KeyboardEvent<HTMLAnchorElement> {}
  type NavKeyDownHandler = (e: NavKeyDownEvent) => void;
  const onNavKeyDown = (i: number): NavKeyDownHandler => (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setActiveMenu((prev) => (prev === i ? -1 : i));
    }
    if (e.key === "Escape") setActiveMenu(-1);
    if (e.key === "ArrowDown") setActiveMenu(i);
  };

  const variants = {
    drawer: {
      initial: { x: -320 },
      animate: { x: 0 },
      exit: { x: -320 },
      transition: { type: "spring" as const, stiffness: 300, damping: 30 },
    },
  };

  // Fallbacks while loading/error
  const brand = content?.brand ?? {
    homeHref: "#",
    abbr: "CC",
    nameMain: "Christian",
    nameAccent: "Community",
    ariaHome: "Homepage",
  };
  const a11y = content?.a11y ?? { skipToContent: "Skip to content", primaryNav: "Primary" };
  const search = content?.search ?? {
    placeholder: "Search…",
    toggleAria: "Toggle search",
    inputAria: "Search site",
  };
  const locale = content?.locale ?? { code: "EN", ariaLabel: "Change language" };
  const notifications = content?.notifications ?? { ariaLabel: "Notifications" };
  const themeMeta = content?.theme ?? { ariaLabel: "Toggle theme", srToggle: "Toggle theme" };
  const userMeta = content?.user ?? { ariaLabel: "Account menu", defaultName: "Guest" };
  const cta = content?.cta ?? { label: "Get Started", href: "#get-started" };
  const mobileMeta = content?.mobile ?? { openMenuAria: "Open menu", closeMenuAria: "Close menu" };

  const nav: HeaderNavItem[] = navOverride ?? content?.nav ?? [];

  const userName = user?.name ?? userMeta.defaultName;

  return (
    <div
      className={`sticky top-0 z-50 ${effectiveTheme === "dark" ? "dark" : ""}`}
      data-testid="header-root"
    >
      {/* Skip link */}
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-neutral-900 focus:px-3 focus:py-2 focus:text-white"
      >
        {a11y.skipToContent}
      </a>

      {/* Glow bar */}
      <div className="pointer-events-none h-px w-full bg-gradient-to-r" />

      <header
        role="banner"
        className={[
          "backdrop-blur-xl",
          "supports-[backdrop-filter]:bg-white/60 dark:supports-[backdrop-filter]:bg-neutral-900/60",
          scrolled ? "shadow-lg" : "",
        ].join(" ")}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between" aria-label="Top Navigation">
            {/* Left: brand & mobile menu */}
            <div className="flex items-center gap-3">
              <button
                className="sm:hidden grid place-content-center rounded-xl border border-neutral-200/60 dark:border-neutral-700/60 p-2"
                onClick={() => setMobileOpen(true)}
                aria-label={mobileMeta.openMenuAria}
                aria-controls="mobile-drawer"
                aria-expanded={mobileOpen}
                data-testid="open-mobile"
              >
                <Menu className="size-5" />
              </button>
              <Brand brand={brand} />
            </div>

            {/* Center: primary nav */}
            <nav className="hidden sm:flex items-center gap-1" role="navigation" aria-label={a11y.primaryNav}>
              {nav.map((item, i) => (
                <div
                  key={item.label}
                  className="relative px-2"
                  onMouseEnter={() => setActiveMenu(i)}
                  onMouseLeave={() => setActiveMenu(-1)}
                >
                  <a
                    href={item.href}
                    className="group inline-flex items-center gap-1 px-3 py-2 rounded-xl text-sm font-medium text-neutral-700 hover:text-neutral-900 dark:text-neutral-200 dark:hover:text-white"
                    aria-haspopup={!!item.children}
                    aria-expanded={activeMenu === i}
                    onKeyDown={onNavKeyDown(i)}
                  >
                    <span>{item.label}</span>
                    {item.children && <ChevronDown className="size-4" />}
                  </a>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {item.children && activeMenu === i && (
                      <motion.div
                        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: prefersReducedMotion ? 0 : 6 }}
                        transition={{
                          type: prefersReducedMotion ? "tween" : "spring",
                          stiffness: 380,
                          damping: 28,
                        }}
                        className="absolute left-0 mt-2 w-80 overflow-hidden rounded-2xl border border-neutral-200/60 bg-white/80 p-2 shadow-xl backdrop-blur-xl dark:border-neutral-700/60 dark:bg-neutral-900/80"
                        role="menu"
                      >
                        {item.children.map((c) => (
                          <a
                            key={c.label}
                            href={c.href}
                            role="menuitem"
                            className="block rounded-xl p-3 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/60"
                          >
                            <div className="text-sm font-semibold">{c.label}</div>
                            {c.desc && (
                              <div className="text-xs text-neutral-600 dark:text-neutral-400">
                                {c.desc}
                              </div>
                            )}
                          </a>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            {/* Right: utilities */}
            <div className="flex items-center gap-2">
              {/* Search reveal */}
              <div className="relative hidden sm:block" data-testid="search">
                <AnimatePresence initial={false}>
                  {showSearch ? (
                    <motion.form
                      key="search-form"
                      initial={{ width: 0, opacity: 0 }}
                      animate={{ width: 240, opacity: 1 }}
                      exit={{ width: 0, opacity: 0 }}
                      transition={{ type: "tween", duration: 0.25 }}
                      onSubmit={(e) => {
                        e.preventDefault();
                        const form = e.currentTarget;
                        const input = form.elements.namedItem("query");
                        const q = (input instanceof HTMLInputElement) ? input.value : "";
                        onSearch?.(q);
                      }}
                    >
                      <input
                        name="query"
                        type="search"
                        autoComplete="off"
                        placeholder={search.placeholder}
                        aria-label={search.inputAria}
                        className="w-full rounded-xl border border-neutral-200/70 bg-white/70 px-3 py-2 text-sm shadow-sm outline-none placeholder:text-neutral-400 focus:ring-2 focus:ring-sky-400/50 dark:border-neutral-700/70 dark:bg-neutral-900/70"
                      />
                    </motion.form>
                  ) : null}
                </AnimatePresence>
                <button
                  onClick={() => setShowSearch((s) => !s)}
                  className="absolute right-0 top-1/2 -translate-y-1/2 grid place-content-center rounded-lg p-2 hover:bg-neutral-100/60 dark:hover:bg-neutral-800/60"
                  aria-label={search.toggleAria}
                >
                  <SearchIcon className="size-4" />
                </button>
              </div>

              {/* Locale switcher (display code only) */}
              <button
                className="hidden sm:inline-flex items-center gap-1 rounded-xl border border-neutral-200/60 bg-white/60 px-2.5 py-2 text-xs shadow-sm hover:bg-neutral-100/60 dark:border-neutral-700/60 dark:bg-neutral-900/60 dark:hover:bg-neutral-800/60"
                aria-label={locale.ariaLabel}
              >
                <Globe className="size-4" /> {locale.code}
              </button>

              {/* Notifications */}
              <button
                className="hidden sm:grid place-content-center rounded-xl border border-neutral-200/60 bg-white/60 p-2 shadow-sm hover:bg-neutral-100/60 dark:border-neutral-700/60 dark:bg-neutral-900/60 dark:hover:bg-neutral-800/60"
                aria-label={notifications.ariaLabel}
              >
                <Bell className="size-4" />
              </button>

              {/* Theme toggle */}
              <button
                onClick={toggleTheme}
                className="grid place-content-center rounded-xl border border-neutral-200/60 bg-white/60 p-2 shadow-sm hover:bg-neutral-100/60 dark:border-neutral-700/60 dark:bg-neutral-900/60 dark:hover:bg-neutral-800/60"
                aria-label={themeMeta.ariaLabel}
                data-testid="toggle-theme"
              >
                <span className="sr-only">{themeMeta.srToggle}</span>
                <Sun className="size-4 block dark:hidden" />
                <Moon className="size-4 hidden dark:block" />
              </button>

              {/* User menu */}
              <button
                className="hidden sm:inline-flex items-center gap-2 rounded-xl border border-neutral-200/60 bg-white/60 px-3 py-2 text-sm shadow-sm hover:bg-neutral-100/60 dark:border-neutral-700/60 dark:bg-neutral-900/60 dark:hover:bg-neutral-800/60"
                aria-label={userMeta.ariaLabel}
              >
                <User className="size-4" />
                <span className="max-w-[10ch] truncate">{userName}</span>
              </button>

              {/* CTA */}
              <a
                href={cta.href}
                className="hidden sm:inline-flex items-center gap-2 rounded-xl bg-gradient-to-tr px-4 py-2 text-sm font-semibold text-white shadow-custom hover:brightness-110"
              >
                {cta.label}
              </a>
            </div>
          </div>
        </div>

        {/* Mobile drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.aside
              id="mobile-drawer"
              role="dialog"
              aria-modal="true"
              className="fixed inset-y-0 left-0 w-80 overflow-y-auto border-r border-neutral-200/60 bg-white/90 backdrop-blur-xl dark:border-neutral-700/60 dark:bg-neutral-900/90"
              initial={variants.drawer.initial}
              animate={variants.drawer.animate}
              exit={variants.drawer.exit}
              transition={variants.drawer.transition}
            >
              <div ref={drawerRef} className="h-full flex flex-col" data-testid="mobile-drawer">
                <div className="flex items-center justify-between p-4">
                  <Brand brand={brand} />
                  <button
                    className="rounded-xl border border-neutral-200/60 p-2 dark:border-neutral-700/60"
                    onClick={() => setMobileOpen(false)}
                    aria-label={mobileMeta.closeMenuAria}
                  >
                    <X className="size-5" />
                  </button>
                </div>
                <div className="px-3 pb-6">
                  {nav.map((item) => (
                    <div key={item.label} className="mb-2">
                      <a
                        href={item.href}
                        className="block rounded-xl px-3 py-2 text-sm font-semibold hover:bg-neutral-100/70 dark:hover:bg-neutral-800/70"
                      >
                        {item.label}
                      </a>
                      {item.children && (
                        <div className="ml-2">
                          {item.children.map((c) => (
                            <a
                              key={c.label}
                              href={c.href}
                              className="block rounded-lg px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100/70 dark:text-neutral-400 dark:hover:bg-neutral-800/70"
                            >
                              {c.label}
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </header>
    </div>
  );
}
