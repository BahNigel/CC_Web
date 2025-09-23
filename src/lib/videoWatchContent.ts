// src/content/videoWatchContent.ts

export type ChapterItem = { t: number; label: string };
export type CommentItem = {
  id: string;
  author: { name: string; avatar?: string };
  text: string;
  publishedAt: string; // ISO
  likes?: number;
  pinned?: boolean;
};
export type RecommendedItem = {
  videoId: string;
  title: string;
  channelName: string;
  channelAvatar?: string;
  durationSec: number;
  publishedAt: string;
};

export type VideoCore = {
  videoId: string;
  title: string;
  description?: string;
  category: string;
  tags?: string[];
  durationSec: number;
  publishedAt: string;
};

export type ChannelCore = {
  id: string;
  name: string;
  avatar?: string;
  subscribers?: string;
};

export type VideoWatchContent = {
  meta?: { version?: number };
  video: VideoCore;
  channel: ChannelCore;
  stats: { views: number; likes: number };
  chapters?: ChapterItem[];
  recommended?: RecommendedItem[];
  comments?: CommentItem[];
};

export function videoWatchContentUrl(
  lang: string,
  videoId: string,
  file = `${videoId}.json`,
) {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/videos/watch/${file}`;
}

export async function fetchVideoWatchContent(
  lang: string,
  videoId: string,
): Promise<VideoWatchContent> {
  const url = videoWatchContentUrl(lang, videoId);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch video (${res.status}): ${url}`);
  return (await res.json()) as VideoWatchContent;
}

// YouTube helpers (no storage needed)
export function ytThumb(videoId: string, q: 'hq' | 'mq' | 'sd' = 'hq') {
  const suf = q === 'sd' ? 'sddefault' : q === 'mq' ? 'mqdefault' : 'hqdefault';
  return `https://i.ytimg.com/vi/${videoId}/${suf}.jpg`;
}
export function ytEmbed(videoId: string) {
  return `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
}
export function ytWatch(videoId: string) {
  return `https://www.youtube.com/watch?v=${videoId}`;
}
