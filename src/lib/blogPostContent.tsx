// src/content/blogPostContent.ts

export type PostAuthor = { name: string; avatar?: string; href?: string };

export type BlockHeading = { type: 'heading'; depth: 2 | 3 | 4; text: string };
export type BlockParagraph = { type: 'paragraph'; text: string };
export type BlockList = { type: 'list'; ordered?: boolean; items: string[] };
export type BlockCode = { type: 'code'; lang?: string; caption?: string; code: string };
export type BlockImage = { type: 'image'; src: string; alt?: string; caption?: string };
export type BlockQuote = { type: 'quote'; text: string; cite?: string };
export type BlockCallout = { type: 'callout'; kind?: 'tip' | 'note' | 'warn'; text: string };

export type PostBlock =
  | BlockHeading
  | BlockParagraph
  | BlockList
  | BlockCode
  | BlockImage
  | BlockQuote
  | BlockCallout;

export type RelatedPost = { title: string; href: string; cover?: string; date?: string };

export type BlogPostContent = {
  meta?: { version?: number; slug?: string };
  hero: { title: string; excerpt?: string };
  date: string;
  readingTime?: string;
  category?: string;
  cover?: string;
  author: PostAuthor;
  tags?: string[];
  blocks: PostBlock[];
  related?: RelatedPost[];
};

export function blogPostContentUrl(lang: string, slug: string, file = `${slug}.json`) {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/blogs/${file}`;
}

export async function fetchBlogPostContent(lang: string, slug: string): Promise<BlogPostContent> {
  const url = blogPostContentUrl(lang, slug);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) {
    throw new Error(`Failed to fetch blog post (${res.status}): ${url}`);
  }
  return (await res.json()) as BlogPostContent;
}
