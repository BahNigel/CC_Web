// --- HEADER (helpers + types + fetcher) ---

export type HeaderNavChild = { label: string; href: string; desc?: string };
export type HeaderNavItem = { label: string; href: string; children?: HeaderNavChild[] };

export type HeaderBrand = {
  homeHref: string;
  abbr: string;
  nameMain: string;
  nameAccent: string;
  ariaHome: string;
};

export type HeaderContent = {
  error?: string;
  loading?: string;
  brand: HeaderBrand;
  a11y: { skipToContent: string; primaryNav: string };
  search: { placeholder: string; toggleAria: string; inputAria: string };
  locale: { code: string; ariaLabel: string };
  notifications: { ariaLabel: string };
  theme: { ariaLabel: string; srToggle: string };
  user: { ariaLabel: string; defaultName: string };
  cta: { label: string; href: string };
  mobile: { openMenuAria: string; closeMenuAria: string };
  nav: HeaderNavItem[];
};

/** Build URL to /languages/<lang>/header.json without relying on `contentUrl`. */
export function headerContentUrl(lang: string, file = "header.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

export async function fetchHeaderContent(lang = "en"): Promise<HeaderContent> {
  const url = headerContentUrl(lang, "header.json");
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`Failed to fetch header (${res.status}): ${url}`);
  }
  return (await res.json()) as HeaderContent;
}
