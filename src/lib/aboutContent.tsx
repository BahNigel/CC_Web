// src/content/aboutContent.ts

// ---- Types ----
export type AboutNavItem = { label: string; href: string; desc?: string };

export type AboutHero = {
  title: string;
  subtitle: string;
  a11y: { quickNav: string };
  nav: AboutNavItem[];
};

export type AboutMissionVision = {
  title: string;
  subtitle: string;
  mission: {
    title: string;
    text: string;
    bullets: string[];
  };
  vision: {
    title: string;
    text: string;
    kpis: { value: string; label: string }[];
  };
};

export type AboutLeadership = {
  title: string;
  intro: string;
  leaders: { name: string; title: string; bio: string }[];
  oversight: { title: string; text: string };
};

export type AboutStructure = {
  title: string;
  intro: string;
  a11y: { map: string; interfaces: string };
  core: { title: string; items: string[] };
  ventures: { title: string; items: string[] };
  principlesNote: string;
};

export type AboutValues = {
  title: string;
  items: { key: string; desc: string }[];
  footerNote: string;
};

export type AboutCareers = {
  title: string;
  lead: string;
  a11y: { teamList: string };
  team: { name: string; role: string; img: string }[];
  cta: { label: string; href: string };
};

export type AboutContact = {
  title: string;
  text: string;
  links: { label: string; href: string }[];
};

export type AboutContent = {
  meta?: { version?: number };
  hero: AboutHero;
  missionVision: AboutMissionVision;
  leadership: AboutLeadership;
  structure: AboutStructure;
  values: AboutValues;
  careers: AboutCareers;
  contact: AboutContact;
};

// ---- URL builder (like header) ----
export function aboutContentUrl(lang: string, file = "about.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

// ---- Fetcher ----
export async function fetchAboutContent(lang = "en"): Promise<AboutContent> {
  const url = aboutContentUrl(lang, "about.json");
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`Failed to fetch about content (${res.status}): ${url}`);
  }
  return (await res.json()) as AboutContent;
}
