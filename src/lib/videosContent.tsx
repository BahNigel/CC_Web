// src/content/videosContent.ts

export type ChannelItem = { id: string; name: string; avatar?: string };
export type VideoItem = {
  videoId: string;
  title: string;
  channelId: string;
  category: string;
  tags?: string[];
  durationSec: number;
  publishedAt: string; // ISO
};

export type VideosContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string } };
  categories: string[];
  tags: string[];
  channels: ChannelItem[];
  videos: VideoItem[];
};

export function videosContentUrl(lang: string, file = 'videos.json') {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/${file}`;
}

export async function fetchVideosContent(lang = 'en'): Promise<VideosContent> {
  const url = videosContentUrl(lang);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch videos content (${res.status}): ${url}`);
  return (await res.json()) as VideosContent;
}

// Helpers (YouTube-only, no storage needed)
export function ytThumb(videoId: string, quality: 'hq' | 'mq' | 'sd' = 'hq') {
  const q = quality === 'sd' ? 'sddefault' : quality === 'mq' ? 'mqdefault' : 'hqdefault';
  return `https://i.ytimg.com/vi/${videoId}/${q}.jpg`;
}
export function ytEmbed(videoId: string) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}
export function ytWatch(videoId: string) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
