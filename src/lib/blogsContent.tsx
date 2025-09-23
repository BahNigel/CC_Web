// src/content/blogsContent.ts

export type Author = { name: string; avatar?: string; href?: string };
export type BlogPost = {
  title: string;
  excerpt: string;
  date: string;           // ISO date
  readingTime: string;    // "7 min"
  href: string;
  cover?: string;
  author: Author;
  tags: string[];
  category: string;
};

export type Category = { label: string; href: string };

export type BlogsContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string } };
  featured: BlogPost[];
  categories: Category[];
  tags: string[];
  posts: BlogPost[];
  newsletter: { placeholder: string; ctaLabel: string };
};

export function blogsContentUrl(lang: string, file = "blogs.json") {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    "/languages";
  return `${String(base).replace(/\/+$/, "")}/${lang}/${file}`;
}

export async function fetchBlogsContent(lang = "en"): Promise<BlogsContent> {
  const url = blogsContentUrl(lang);
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`Failed to fetch blogs content (${res.status}): ${url}`);
  return (await res.json()) as BlogsContent;
}
