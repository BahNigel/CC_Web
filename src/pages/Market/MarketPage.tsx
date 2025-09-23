// src/pages/Market/MarketPage.tsx
import React from 'react';
import './styles/market.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchMarketContent,
  type MarketContent,
  type MarketItem,
  type Seller,
  priceOrRate,
  formatMoney,
  compact,
} from '../../lib/marketContent';

type Theme = 'light' | 'dark';

export interface MarketPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

function formatDistance(km?: number) {
  if (km == null) return '';
  return `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

export default function MarketPage({ theme, toggle, lang = 'en' }: MarketPageProps) {
  const [content, setContent] = React.useState<MarketContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  // Controls
  const [q, setQ] = React.useState('');
  const [type, setType] = React.useState<'All' | 'Goods' | 'Services' | 'Businesses'>('All');
  const [category, setCategory] = React.useState<string>('All');
  const [seller, setSeller] = React.useState<string>('All');
  const [minPrice, setMinPrice] = React.useState<number | ''>('');
  const [maxPrice, setMaxPrice] = React.useState<number | ''>('');
  const [minRating, setMinRating] = React.useState<number>(0);
  const [distance, setDistance] = React.useState<'any' | 5 | 10 | 25 | 50>('any');
  const [tags, setTags] = React.useState<string[]>([]);
  const [quick, setQuick] = React.useState<{ inStock?: boolean; openNow?: boolean; remote?: boolean; verified?: boolean }>({});
  const [sortBy, setSortBy] = React.useState<'newest' | 'priceLow' | 'priceHigh' | 'rating' | 'distance'>('newest');
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 12;

  // Modal
  const [active, setActive] = React.useState<MarketItem | null>(null);

  // Fetch JSON
  React.useEffect(() => {
    let mounted = true;
    fetchMarketContent(lang)
      .then((c) => mounted && setContent(c))
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang]);

  const sellers: Seller[] = content?.sellers ?? [];
  const items: MarketItem[] = content?.items ?? [];
  const categories = React.useMemo(() => {
    const t = type === 'All' ? null : (type.toLowerCase().slice(0, -1) as 'good' | 'service' | 'business'); // crude map
    const list = (content?.categories ?? []).filter(c => !t || c.type === t);
    return ['All', ...list.map(c => c.label)];
  }, [content, type]);

  // Filtering
  const filtered = React.useMemo(() => {
    const t = type === 'All' ? null : (type.toLowerCase().slice(0, -1) as 'good' | 'service' | 'business');
    let list = items;

    if (t) list = list.filter(it => it.type === t);
    if (category !== 'All') list = list.filter(it => it.category === category);
    if (seller !== 'All') list = list.filter(it => it.sellerId === seller);

    if (minRating > 0) list = list.filter(it => (it.rating ?? 0) >= minRating);

    if (distance !== 'any') {
      list = list.filter(it => (it.distanceKm ?? Infinity) <= Number(distance));
    }

    if (tags.length) {
      list = list.filter(it => (it.tags || []).some(tg => tags.includes(tg)));
    }

    // quick toggles
    if (quick.verified) list = list.filter(it => it.verified);
    if (quick.inStock) list = list.filter(it => (it.type === 'good') && (it.stock ?? 0) > 0);
    if (quick.openNow) list = list.filter(it => (it.type === 'business') && !!(it as any).openNow);
    if (quick.remote) list = list.filter(it => (it.type === 'service') && !!(it as any).remote);

    // price / rate
    if (minPrice !== '' || maxPrice !== '') {
      list = list.filter(it => {
        const p = priceOrRate(it);
        if (p == null) return false;
        if (minPrice !== '' && p < Number(minPrice)) return false;
        if (maxPrice !== '' && p > Number(maxPrice)) return false;
        return true;
      });
    }

    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter(it => {
        const sellerName = sellers.find(x => x.id === it.sellerId)?.name?.toLowerCase() || '';
        return (
          it.title.toLowerCase().includes(s) ||
          (it.desc || '').toLowerCase().includes(s) ||
          it.category.toLowerCase().includes(s) ||
          (it.tags || []).some(tg => tg.toLowerCase().includes(s)) ||
          sellerName.includes(s)
        );
      });
    }

    // sort
    list = [...list].sort((a, b) => {
      if (sortBy === 'priceLow' || sortBy === 'priceHigh') {
        const pa = priceOrRate(a) ?? Infinity;
        const pb = priceOrRate(b) ?? Infinity;
        return sortBy === 'priceLow' ? pa - pb : pb - pa;
      }
      if (sortBy === 'rating') return (b.rating ?? 0) - (a.rating ?? 0);
      if (sortBy === 'distance') return (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity);
      // newest
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return list;
  }, [items, type, category, seller, minRating, distance, tags, quick, minPrice, maxPrice, q, sortBy, sellers]);

  // Pagination
  const paged = React.useMemo(() => {
    const start = (page - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, page]);

  React.useEffect(() => { setPage(1); }, [type, category, seller, minRating, distance, tags.join('|'), quick.inStock, quick.openNow, quick.remote, quick.verified, minPrice, maxPrice, q, sortBy]);

  // seller slider controls
  const trackRef = React.useRef<HTMLDivElement | null>(null);
  const scrollBy = (dir: 'left' | 'right') => {
    const el = trackRef.current;
    if (!el) return;
    const delta = Math.max(300, el.clientWidth * 0.7) * (dir === 'left' ? -1 : 1);
    el.scrollBy({ left: delta, behavior: 'smooth' });
  };

  // inline copy (not JSON)
  const heroSubtitle = "Buy goods, hire services, or discover local businesses — verified listings, clear pricing, and powerful filters.";
  const safetyNote = "Stay safe: meet in public places, verify sellers, and never share sensitive information.";

  return (
    <div className="market" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        {/* HERO */}
        <section className="wrap hero" aria-labelledby="market-title">
          <div className="mesh" aria-hidden />
          <h1 id="market-title" className="title">{content?.hero.title ?? 'Marketplace'}</h1>
          <p className="subtitle">{heroSubtitle}</p>

          <div className="chips" role="group" aria-label={content?.hero.a11y.quickNav}>
            <a className="chip" href="#sellers">Sellers</a>
            <a className="chip" href="#listings">Listings</a>
            <a className="chip" href="#filters">Filters</a>
          </div>

          {/* CONTROLS */}
          <div id="filters" className="controls">
            <input
              className="input"
              type="search"
              placeholder="Search listings…"
              aria-label="Search listings"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <select className="select" aria-label="Type" value={type} onChange={(e) => setType(e.target.value as any)}>
              {(content?.types ?? ['All','Goods','Services','Businesses']).map(t => <option key={t} value={t}>{t}</option>)}
            </select>
            <select className="select" aria-label="Category" value={category} onChange={(e) => setCategory(e.target.value)}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className="select" aria-label="Min rating" value={minRating} onChange={(e) => setMinRating(Number(e.target.value))}>
              <option value={0}>Any rating</option>
              <option value={3}>3★+</option>
              <option value={4}>4★+</option>
              <option value={4.5}>4.5★+</option>
            </select>
            <select className="select" aria-label="Distance" value={distance} onChange={(e) => setDistance((e.target.value === 'any' ? 'any' : Number(e.target.value)) as any)}>
              <option value="any">Any distance</option>
              <option value={5}>≤ 5 km</option>
              <option value={10}>≤ 10 km</option>
              <option value={25}>≤ 25 km</option>
              <option value={50}>≤ 50 km</option>
            </select>
            <select className="select" aria-label="Sort by" value={sortBy} onChange={(e) => setSortBy(e.target.value as any)}>
              <option value="newest">Newest</option>
              <option value="priceLow">Price: low → high</option>
              <option value="priceHigh">Price: high → low</option>
              <option value="rating">Rating</option>
              <option value="distance">Distance</option>
            </select>
          </div>

          {/* price / rate */}
          <div className="chips" style={{ marginTop: 10 }}>
            <span className="chip" aria-hidden>Price/Rate:</span>
            <input
              className="input"
              type="number"
              placeholder="min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value === '' ? '' : Number(e.target.value))}
              style={{ width: 110 }}
            />
            <input
              className="input"
              type="number"
              placeholder="max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value === '' ? '' : Number(e.target.value))}
              style={{ width: 110 }}
            />

            {/* quick toggles */}
            <button className={`chip ${quick.verified ? 'active': ''}`} onClick={() => setQuick(v => ({ ...v, verified: !v.verified }))}>Verified</button>
            <button className={`chip ${quick.inStock ? 'active': ''}`} onClick={() => setQuick(v => ({ ...v, inStock: !v.inStock }))}>In stock</button>
            <button className={`chip ${quick.openNow ? 'active': ''}`} onClick={() => setQuick(v => ({ ...v, openNow: !v.openNow }))}>Open now</button>
            <button className={`chip ${quick.remote ? 'active': ''}`} onClick={() => setQuick(v => ({ ...v, remote: !v.remote }))}>Remote</button>
            <button className="chip" onClick={() => { setMinPrice(''); setMaxPrice(''); setQuick({}); }}>Reset</button>
          </div>

          {/* tag chips */}
          {content?.tags?.length ? (
            <div className="chips" style={{ marginTop: 8 }}>
              {content.tags.map((t) => {
                const active = tags.includes(t);
                return (
                  <button
                    key={t}
                    type="button"
                    className={`chip ${active ? 'active' : ''}`}
                    aria-pressed={active}
                    onClick={() => setTags(prev => prev.includes(t) ? prev.filter(x => x !== t) : [...prev, t])}
                  >
                    {t}
                  </button>
                );
              })}
              {tags.length > 0 && <button className="chip" onClick={() => setTags([])}>Clear tags</button>}
            </div>
          ) : null}
        </section>

        <div className="sep" />

        {/* ERROR / LOADING */}
        {error && (
          <section className="wrap">
            <h2 className="section-title">Error</h2>
            <p className="note">{error}</p>
          </section>
        )}
        {!content && !error && (
          <section className="wrap">
            <p className="note">Loading marketplace…</p>
          </section>
        )}

        {/* SELLERS SLIDER */}
        {content && (
          <section id="sellers" className="wrap" aria-labelledby="sellers-title" style={{ paddingTop: 6 }}>
            <h2 id="sellers-title" className="section-title">Sellers & Providers</h2>

            <div className="sellers">
              <button className="arrow left" aria-label="Scroll sellers left" onClick={() => scrollBy('left')}>{'‹'}</button>
              <div className="track" ref={trackRef} role="listbox" aria-label="Seller filter">
                <div
                  role="option"
                  className={`seller ${seller === 'All' ? 'active' : ''}`}
                  aria-selected={seller === 'All'}
                  onClick={() => setSeller('All')}
                  title="All sellers"
                >
                  <img className="avatar" src="https://i.pravatar.cc/120?img=8" alt="" />
                  <div className="sname">All</div>
                </div>
                {sellers.map((s) => (
                  <div
                    key={s.id}
                    role="option"
                    className={`seller ${seller === s.id ? 'active' : ''}`}
                    aria-selected={seller === s.id}
                    onClick={() => setSeller(s.id)}
                    title={s.name}
                  >
                    <img className="avatar" src={s.avatar || ''} alt="" />
                    <div className="sname">{s.name}</div>
                    {typeof s.rating === 'number' && <div className="meta">{s.rating.toFixed(1)}★</div>}
                  </div>
                ))}
              </div>
              <button className="arrow right" aria-label="Scroll sellers right" onClick={() => scrollBy('right')}>{'›'}</button>
            </div>
          </section>
        )}

        {/* LISTINGS GRID */}
        {content && (
          <section id="listings" className="wrap" aria-labelledby="listings-title">
            <h2 id="listings-title" className="section-title">Listings</h2>

            {!paged.length ? (
              <p className="note">No listings match your filters.</p>
            ) : (
              <>
                <div className="grid cards">
                  {paged.map((it) => {
                    const sellerObj = sellers.find(s => s.id === it.sellerId);
                    const price = priceOrRate(it);
                    const priceLabel = price == null ? null :
                      (it.type === 'service' && (it as any).hourlyRate && !(it as any).fixedPrice)
                        ? `${formatMoney(price, (it as any).currency)} / hr`
                        : formatMoney(price, (it as any).currency || 'USD');

                    return (
                      <article key={it.id} className="card" onClick={() => setActive(it)} aria-label={`${it.title} — quick view`}>
                        <div style={{ position: 'relative' }}>
                          <img className="thumb" src={(it.images && it.images[0]) || '/media/market/placeholder.jpg'} alt="" loading="lazy" />
                          {it.type === 'business' && (it as any).openNow && <span className="badge green">Open</span>}
                          {it.type === 'good' && (it as any).stock > 0 && <span className="badge green">In stock</span>}
                        </div>
                        <div className="box">
                          <h3 className="title-sm">{it.title}</h3>
                          <div className="meta">
                            {(sellerObj?.name || 'Seller')} • {it.category}
                            {typeof it.rating === 'number' ? ` • ${it.rating.toFixed(1)}★ (${compact(it.reviews || 0)})` : ''}
                          </div>
                          <div className="meta">
                            {priceLabel ? priceLabel + ' • ' : ''}{formatDistance(it.distanceKm)}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination */}
                <div className="pagination" role="navigation" aria-label="Pagination">
                  <button className="btn secondary" disabled={page <= 1} onClick={() => setPage((n) => Math.max(1, n - 1))}>Previous</button>
                  <span className="note">Page {page} of {Math.max(1, Math.ceil(filtered.length / PAGE_SIZE))}</span>
                  <button className="btn secondary" disabled={page >= Math.ceil(filtered.length / PAGE_SIZE)} onClick={() => setPage((n) => n + 1)}>Next</button>
                </div>
              </>
            )}

            <p className="note" style={{ marginTop: 10 }}>{safetyNote}</p>
          </section>
        )}

        {/* QUICK VIEW MODAL */}
        {active && (
          <div className="modal" role="dialog" aria-modal="true" aria-label={active.title} onClick={() => setActive(null)}>
            <div className="modal-card" onClick={(e) => e.stopPropagation()}>
              <button className="close" aria-label="Close" onClick={() => setActive(null)}>✕</button>
              <div className="modal-grid">
                <div className="modal-media">
                  <img
                    src={(active.images && active.images[0]) || '/media/market/placeholder.jpg'}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </div>
                <div className="modal-body">
                  <h3 className="mtitle">{active.title}</h3>
                  <div className="meta">{active.category} • {formatDistance(active.distanceKm)}{active.verified ? ' • Verified' : ''}</div>
                  {typeof active.rating === 'number' && (
                    <div className="meta" style={{ marginTop: 4 }}>{active.rating.toFixed(1)}★ ({compact(active.reviews || 0)} reviews)</div>
                  )}
                  {active.desc && <p className="mdesc" style={{ marginTop: 8 }}>{active.desc}</p>}

                  {/* price / badges */}
                  <div className="chips" style={{ marginTop: 10 }}>
                    {priceOrRate(active) != null && (
                      <span className="chip">
                        {(() => {
                          const p = priceOrRate(active)!;
                          const cur = (active as any).currency || 'USD';
                          const label = active.type === 'service' && (active as any).hourlyRate && !(active as any).fixedPrice
                            ? `${formatMoney(p, cur)} / hr`
                            : formatMoney(p, cur);
                          return label;
                        })()}
                      </span>
                    )}
                    {active.type === 'good' && (active as any).condition && <span className="chip">{(active as any).condition}</span>}
                    {active.type === 'good' && (active as any).stock > 0 && <span className="chip">In stock</span>}
                    {active.type === 'service' && (active as any).remote && <span className="chip">Remote</span>}
                    {active.type === 'business' && (active as any).openNow && <span className="chip">Open now</span>}
                    {(active.tags || []).map(t => <span key={t} className="chip">#{t}</span>)}
                  </div>

                  <div className="mcta">
                    <a className="btn primary" href={`mailto:sales@example.com?subject=${encodeURIComponent('Inquiry: ' + active.title)}&body=${encodeURIComponent('Hi,\nI\'m interested in this listing: ' + active.title + ' (' + active.id + ').\n\nThanks!')}`}>
                      Contact seller
                    </a>
                    {active.type === 'business' && (active as any).website && (
                      <a className="btn" href={(active as any).website} target="_blank" rel="noreferrer">Visit website</a>
                    )}
                    <button className="btn secondary" onClick={() => setActive(null)}>Close</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
