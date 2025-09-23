// src/content/docsContent.ts

export type StatItem = { value: string; label: string };
export type CardItem = { title: string; desc: string; href: string };
export type LinkItem = { label: string; href: string };

export type ApiEndpoint = { method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; path: string; desc: string; href: string };
export type ApiGroup = { title: string; endpoints: ApiEndpoint[] };

export type SdkItem = { lang: string; pkg: string; install: string; href: string };
export type ChangelogItem = { version: string; date: string; summary: string; href: string };

export type DocsContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string }; search: { placeholder: string } };
  stats: StatItem[];
  quickstarts: CardItem[];
  guides: CardItem[];
  collections: { title: string; items: LinkItem[] }[];
  api: { groups: ApiGroup[] };
  sdks: SdkItem[];
  changelog: ChangelogItem[];
  newsletter: { placeholder: string; ctaLabel: string };
};

export function docsContentUrl(lang: string, file = 'docs.json') {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/${file}`;
}

export async function fetchDocsContent(lang = 'en'): Promise<DocsContent> {
  const url = docsContentUrl(lang);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch docs content (${res.status}): ${url}`);
  return (await res.json()) as DocsContent;
}
