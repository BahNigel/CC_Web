// src/content/marketContent.ts

export type Seller = {
  id: string;
  name: string;
  avatar?: string;
  type: 'business' | 'individual';
  rating?: number;
  location?: string;
};

export type BaseItem = {
  id: string;
  type: 'good' | 'service' | 'business';
  title: string;
  desc?: string;
  images?: string[];
  category: string;
  tags?: string[];
  rating?: number;
  reviews?: number;
  sellerId: string;
  location?: string;
  distanceKm?: number;
  createdAt: string; // ISO
  verified?: boolean;
};

// Goods
export type GoodItem = BaseItem & {
  type: 'good';
  price: number;
  currency: string;
  condition: 'new' | 'refurbished' | 'used';
  stock: number;
  delivery?: string;
};

// Services
export type ServiceItem = BaseItem & {
  type: 'service';
  hourlyRate?: number;
  fixedPrice?: number;
  currency: string;
  remote?: boolean;
};

// Businesses
export type BusinessItem = BaseItem & {
  type: 'business';
  openNow?: boolean;
  website?: string;
};

export type MarketItem = GoodItem | ServiceItem | BusinessItem;

export type MarketContent = {
  meta?: { version?: number };
  hero: { title: string; a11y: { quickNav: string } };
  types: string[];                 // ["All", "Goods", "Services", "Businesses"]
  categories: { type: 'good' | 'service' | 'business'; label: string }[];
  tags: string[];
  sellers: Seller[];
  items: MarketItem[];
};

export function marketContentUrl(lang: string, file = 'market.json') {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/${file}`;
}

export async function fetchMarketContent(lang = 'en'): Promise<MarketContent> {
  const url = marketContentUrl(lang);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch market content (${res.status}): ${url}`);
  return (await res.json()) as MarketContent;
}

// helpers
export function priceOrRate(it: MarketItem): number | null {
  if (it.type === 'good') return it.price;
  if (it.type === 'service') return typeof it.fixedPrice === 'number' ? it.fixedPrice : (it.hourlyRate ?? null);
  return null;
}
export function formatMoney(num: number, currency = 'USD') {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(num); }
  catch { return `${currency} ${num.toFixed(2)}`; }
}
export function compact(n: number) {
  try { return Intl.NumberFormat(undefined, { notation: 'compact' }).format(n); }
  catch { return String(n); }
}
