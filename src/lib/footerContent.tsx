// ---------- FOOTER (NEW) ----------

export type FooterLink = { label: string; href: string; external?: boolean };
export type FooterColumn = { title: string; links: FooterLink[] };

export type FooterBrand = {
  abbr: string;
  nameMain: string;
  nameAccent: string;
  href?: string;
  tagline?: string;
};

export type FooterSocial = {
  github?: string;
  linkedin?: string;
  twitter?: string;
  facebook?: string;
  instagram?: string;
  youtube?: string;
};

export type FooterLegalLink = { label: string; href: string };
export type FooterLegal = {
  privacy?: FooterLegalLink;
  terms?: FooterLegalLink;
  status?: FooterLegalLink;
};

export type FooterNewsletter = {
  title: string;
  placeholder: string;
  button: string;
  buttonSubmitting: string;
  ariaForm: string;
  inputLabel: string;
};

export type FooterLocale = { code: string; ariaLabel: string };

export type FooterBackToTop = { href: string; label: string; ariaLabel?: string };

export type FooterContent = {
  error?: string;
  loading?: string;
  brand: FooterBrand;
  columns: FooterColumn[];
  social?: FooterSocial;
  newsletter?: FooterNewsletter;
  locale?: FooterLocale;
  legal?: FooterLegal;
  copyright?: { template: string };
  backToTop?: FooterBackToTop;
  a11y?: { social?: string };
};

/** Build URL to /languages/<lang>/footer.json (self-contained) */
export function footerContentUrl(lang: string, file = "footer.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

/** Fetch footer content JSON */
export async function fetchFooterContent(lang = "en"): Promise<FooterContent> {
  const url = footerContentUrl(lang, "footer.json");
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`Failed to fetch footer (${res.status}): ${url}`);
  }
  return (await res.json()) as FooterContent;
}
