// src/lib/content.ts

/** Icon names as stored in JSON. Extend this union as you add more icons. */
export type LogoName = 'Cpu' | 'Server' | 'Database' | 'Shield';

export type LogoCloudItem = {
  abbr: string;
  full: string;
  desc: string;
  /** String name of the icon (e.g., "Cpu"). */
  logo: LogoName | (string & {});
  /** Optional: Coming Soon label */
  comingSoon?: string;
};

export type AboutSection = {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  image: string;
};

/** Testimonial section types to match your JSON */
export type TestimonialItem = {
  quote: string;
  name: string;
  role: string;
  avatar: string;
  org: string;
  orgLogo: string;
  /** Supports decimals like 4.5 */
  rating: number;
};

export type TestimonialSection = {
  title: string;
  subtitle: string;
  testimonials: TestimonialItem[];
};

/** Services section types to match your JSON */
export type ServiceIconName =
  | 'Counseling'
  | 'Freelancing'
  | 'Graphics'
  | 'Marketplace'
  | 'Health'
  | 'Education'
  | 'Uplift';

export type ServiceCTA = {
  label: string;
  href: string;
};

export type ServiceItem = {
  key: string;
  name: string;
  tagline: string;
  bullets: string[];
  cta?: ServiceCTA; // optional to be resilient
  /** String name of the icon component to map in the UI layer */
  icon: ServiceIconName | (string & {});
};

export type ServicesSection = {
  title: string;
  description: string;
  /** Optional section-level CTAs if you add them later to JSON */
  contactCta: ServiceCTA;
  learnMoreCta: ServiceCTA;
  items: ServiceItem[];
};

/** FEATURES — structured to match your JSON exactly */
export type FeatureIconName =
  | 'Shield'
  | 'Zap'
  | 'Layers'
  | 'Users'
  | 'Globe'
  | 'Bag'
  | 'Heart'
  | 'Chart';

export type FeatureCategory = 'platform' | 'community' | 'commerce' | (string & {});

export type FeatureItem = {
  key: string;
  title: string;
  blurb: string;
  bullets: string[];
  icon: FeatureIconName | (string & {});
  /** Optional visual marker like "Security", "New", etc. */
  badge?: string;
  /** Optional grouping from JSON (e.g., platform/community/commerce). */
  category?: FeatureCategory;
};

export type FeaturesSection = {
  title: string;
  subtitle: string;
  /** Primary CTA label in the features block */
  getStarted: string;
  /** Secondary CTA label typically linking to docs */
  viewDoc: string;
  /** Tertiary CTA label shown per-section (matches JSON key name) */
  learnMoreCta: string;
  items: FeatureItem[];
};

/** Separate "general" copy (loaded independently) */
export type General = {
  error: string;
  loading: string;
  retry: string;   // NEW
};

/** ---------- PRICING ---------- */
export type PricingPlan = {
  id: string;
  name: string;
  blurb: string;
  monthly?: number | null;
  yearly?: number | null;
  badge?: string;
  highlight?: boolean;
  features: string[];
  missing?: string[];
  cta?: { label: string; href: string };
};

export type PricingSectionContent = {
  title: string;
  subtitle: string;
  billingLabels: {
    monthly: string;
    yearly: string;
    billedAnnually: string;
  };
  priceLabels: {
    free: string;
    custom: string;
    perMonth: string;
    perYear: string;
    /** Template like "Save {{pct}}%" */
    savePercentTemplate: string;
  };
  footer: {
    /** Template like "Prices are in {{currency}}..." */
    noteTemplate: string;
    contact: { label: string; href: string };
    getStarted: { label: string; href: string };
  };
  plans: PricingPlan[];
};
/** ----------------------------------- */

/** ---------- FAQ (NEW) ---------- */
export type FAQCatKey =
  | 'general'
  | 'services'
  | 'marketplace'
  | 'counseling'
  | 'health'
  | 'education'
  | 'billing'
  | 'account'
  | 'technical'
  | 'privacy'
  | (string & {});

export type FAQCategory = { key: FAQCatKey; label: string };

export type FAQItem = {
  id: string;      // used for deep-links: #faq-{id}
  cat: FAQCatKey;
  q: string;
  a: string;
};

export type FAQSectionContent = {
  title: string;
  subtitle: string;
  search: { placeholder: string; ariaLabel: string };
  labels: {
    all: string;
    expandAll: string;
    collapseAll: string;
    copyLinkTitle: string;
    copied: string;
    empty: string;
  };
  categories: FAQCategory[];
  items: FAQItem[];
  footer: {
    pre: string;
    contact: { label: string; href: string };
    post?: string;
  };
};
/** ----------------------------------- */

/** Landing page content (no 'general' here) */
export type LandingContent = {
  /** Optional root-level copy (present in your JSON) */
  error?: string;
  loading?: string;

  hero: {
    title: { title_1: string; title_2: string; title_3: string };
    subtitle: string;
    cta: string;
    blog: string;
    faword: {
      faword_1: { title: string; description: string };
      faword_2: { title: string; description: string };
    };
    /** Optional: only if your JSON includes them */
    error?: string;
    loading?: string;
  };

  /** Matches "logoCloud.items" from your JSON */
  logoCloud: {
    items: LogoCloudItem[];
    /** Optional: only if your JSON includes them */
    error?: string;
    loading?: string;
  };

  /** Matches "aboutUs.sections" from your JSON */
  aboutUs: {
    title: string;
    sections: AboutSection[];
  };

  /** Matches "testimonialSection" from your JSON */
  testimonialSection: TestimonialSection;

  /** Matches "services" from your JSON */
  services: ServicesSection;

  /** Matches structured "features" section from your JSON */
  features: FeaturesSection;

  /** Pricing */
  pricing: PricingSectionContent;

  /** FAQ (NEW) */
  faq: FAQSectionContent;

  /** (Legacy blocks left for backward compatibility if still referenced elsewhere) */
  testimonials: Record<string, { quote: string; author: string }>;
  footer: { contact: string; privacy: string; terms: string };
};

/** Resolve base URL from env (Vite or CRA) with a dev fallback. */
const BASE =
  (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
  (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
  '/languages'; // e.g., /languages/en/landing.json in dev (public folder)

/** Build the URL to a language JSON file. */
export function contentUrl(lang: string, file = 'landing.json') {
  // e.g., /languages/en/landing.json or https://cdn.example.com/languages/en/landing.json
  return `${String(BASE).replace(/\/+$/, '')}/${lang}/${file}`;
}

/** Fetch and parse the landing content JSON. */
export async function fetchLandingContent(lang = 'en'): Promise<LandingContent> {
  const url = contentUrl(lang, 'landing.json');
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to fetch content (${res.status}): ${url}`);
  }
  return (await res.json()) as LandingContent;
}

/** Optional helper: fetch 'general' copy separately if you keep it in /languages/<lang>/general.json */
export async function fetchGeneral(lang = 'en'): Promise<General> {
  const url = contentUrl(lang, 'general.json');
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to fetch general (${res.status}): ${url}`);
  }
  return (await res.json()) as General;
}
