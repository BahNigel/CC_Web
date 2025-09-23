// src/content/mediaContent.ts

export type StatItem = { value: string; label: string };
export type ReleaseItem = { title: string; date: string; summary: string; href: string };
export type CoverageItem = { outlet: string; title: string; date: string; href: string };
export type VideoItem = { title: string; length: string; platform?: string; href: string };
export type PodcastItem = { title: string; length: string; href: string };
export type AssetItem = { label: string; size: string; href: string };
export type LogoItem = { label: string; variant: 'light' | 'dark' | 'mono'; href: string; preview?: string };

export type MediaContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string } };
  highlights: StatItem[];
  releases: ReleaseItem[];
  coverage: CoverageItem[];
  videos: VideoItem[];
  podcasts: PodcastItem[];
  pressKit: { assets: AssetItem[] };
  logos: { items: LogoItem[] };
  contacts: { pressEmail: string; pressFormHref: string };
  subscribe: { placeholder: string; ctaLabel: string };
};

export function mediaContentUrl(lang: string, file = 'media.json') {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/${file}`;
}

export async function fetchMediaContent(lang = 'en'): Promise<MediaContent> {
  const url = mediaContentUrl(lang);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch media content (${res.status}): ${url}`);
  return (await res.json()) as MediaContent;
}
