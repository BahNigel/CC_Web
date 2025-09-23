// src/content/resourcesContent.ts

export type LinkItem = { label: string; href: string };
export type CardItem = { title: string; desc: string; href: string };
export type VideoItem = { title: string; length: string; href: string };

export type ResourcesContent = {
  meta?: { version?: number };
  hero: {
    title: string;
    a11y: { quickNav: string };
  };
  featured: CardItem[];
  guides: CardItem[];
  videos: VideoItem[];
  links: {
    categories: { title: string; items: LinkItem[] }[];
  };
  newsletter: { placeholder: string; ctaLabel: string };
};

export function resourcesContentUrl(lang: string, file = "resources.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

export async function fetchResourcesContent(lang = "en"): Promise<ResourcesContent> {
  const url = resourcesContentUrl(lang, "resources.json");
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) {
    throw new Error(`Failed to fetch resources content (${res.status}): ${url}`);
  }
  return (await res.json()) as ResourcesContent;
}
