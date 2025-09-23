// src/content/communityContent.ts

export type StatItem = { value: string; label: string };
export type ChannelItem = { label: string; href: string; desc?: string };
export type DiscussionItem = { title: string; tags?: string[]; href: string };
export type EventItem = { title: string; date: string; time?: string; href: string };
export type AmbassadorItem = { name: string; role: string; avatar?: string; href: string };
export type RepoItem = { name: string; desc: string; href: string };

export type CommunityContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string } };
  stats: StatItem[];
  channels: ChannelItem[];
  discussions: DiscussionItem[];
  events: EventItem[];
  ambassadors: AmbassadorItem[];
  repos: RepoItem[];
  newsletter: { placeholder: string; ctaLabel: string };
};

export function communityContentUrl(lang: string, file = "community.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

export async function fetchCommunityContent(lang = "en"): Promise<CommunityContent> {
  const url = communityContentUrl(lang);
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to fetch community content (${res.status}): ${url}`);
  return (await res.json()) as CommunityContent;
}
