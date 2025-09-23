// src/content/productContent.ts

export type SellerCore = {
  id: string;
  name: string;
  avatar?: string;
  type: 'business' | 'individual';
  rating?: number;
  location?: string;
  verified?: boolean;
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
  location?: string;
  distanceKm?: number;
  createdAt: string;
  verified?: boolean;
};

export type GoodItem = BaseItem & {
  type: 'good';
  price: number;
  currency: string;
  condition: 'new' | 'refurbished' | 'used';
  stock: number;
  delivery?: string;
};

export type ServiceItem = BaseItem & {
  type: 'service';
  hourlyRate?: number;
  fixedPrice?: number;
  currency: string;
  remote?: boolean;
};

export type BusinessItem = BaseItem & {
  type: 'business';
  openNow?: boolean;
  website?: string;
};

export type ProductItem = GoodItem | ServiceItem | BusinessItem;

export type ContactInfo = {
  email?: string;
  phone?: string;      // E.164 string
  whatsapp?: string;   // E.164 string
  website?: string;
};

export type SpecKV = { k: string; v: string };
export type FaqItem = { q: string; a: string };

export type RecItem = {
  id: string;
  type: 'good' | 'service' | 'business';
  title: string;
  image?: string;
  price?: number;
  hourlyRate?: number;
  fixedPrice?: number;
  currency?: string;
  rating?: number;
  reviews?: number;
};

export type ProductContent = {
  meta?: { version?: number };
  item: ProductItem;
  seller: SellerCore;
  contact?: ContactInfo;
  specs?: SpecKV[];
  faqs?: FaqItem[];
  recommended?: RecItem[];
};

export function productContentUrl(lang: string, id: string, file = `${id}.json`) {
  const base =
    (import.meta as any).env?.VITE_CONTENT_BASE_URL ||
    (process as any).env?.REACT_APP_CONTENT_BASE_URL ||
    '/languages';
  return `${String(base).replace(/\/+$/, '')}/${lang}/market/products/${file}`;
}

export async function fetchProductContent(lang: string, id: string): Promise<ProductContent> {
  const url = productContentUrl(lang, id);
  const res = await fetch(url, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Failed to fetch product (${res.status}): ${url}`);
  return (await res.json()) as ProductContent;
}

// helpers
export function formatMoney(num: number, currency = 'USD') {
  try { return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(num); }
  catch { return `${currency} ${num.toFixed(2)}`; }
}
export function compact(n: number) {
  try { return Intl.NumberFormat(undefined, { notation: 'compact' }).format(n); }
  catch { return String(n); }
}
export function priceLabel(it: ProductItem): string | null {
  if (it.type === 'good') return formatMoney(it.price, it.currency);
  if (it.type === 'service') {
    if (typeof it.fixedPrice === 'number') return formatMoney(it.fixedPrice, it.currency);
    if (typeof it.hourlyRate === 'number') return `${formatMoney(it.hourlyRate, it.currency)} / hr`;
  }
  return null;
}
