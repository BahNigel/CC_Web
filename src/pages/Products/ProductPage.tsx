// src/pages/Product/ProductPage.tsx
import React from 'react';
import './styles/product.css';

import Header from '../../components/Header/header';
import Footer from '../../components/Footer/footer';
import PartnersSection from '../../components/Prtners/Partners';

import {
  fetchProductContent,
  type ProductContent,
  type ProductItem,
  priceLabel,
  formatMoney,
  compact,
} from '../../lib/productContent';

import { useParams, useNavigate } from 'react-router-dom';

type Theme = 'light' | 'dark';
type Params = { id?: string };

export interface ProductPageProps {
  theme: Theme;
  toggle: () => void;
  lang?: string; // default "en"
}

function formatDistance(km?: number) {
  if (km == null) return '';
  return `${km.toFixed(km < 10 ? 1 : 0)} km`;
}

export default function ProductPage({ theme, toggle, lang = 'en' }: ProductPageProps) {
  const { id } = useParams<Params>();
  const navigate = useNavigate();

  const [data, setData] = React.useState<ProductContent | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [hero, setHero] = React.useState<string | null>(null);

  // share URL (lint-safe)
  const pageUrl = typeof window !== 'undefined' ? window.location.href : '';

  React.useEffect(() => {
    let mounted = true;
    if (!id) {
      if (mounted) { setError('No product id.'); setData(null); }
      return () => { mounted = false; };
    }
    setError(null);
    fetchProductContent(lang, id)
      .then((c) => {
        if (!mounted) return;
        setData(c);
        const first = c.item.images?.[0] || null;
        setHero(first);
      })
      .catch((e) => mounted && setError(e.message || String(e)));
    return () => { mounted = false; };
  }, [lang, id]);

  const it: ProductItem | undefined = data?.item;

  // inline copy (not JSON)
  const shareLabel = 'Share';
  const contactLabel = 'Contact seller';
  const verifiedText = 'Verified';
  const notVerifiedText = 'Not verified';
  const safetyNote = 'Tip: meet in public places, verify documents where applicable, and never share sensitive info.';

  return (
    <div className="product" data-theme={theme}>
      <Header theme={theme} onToggleTheme={toggle} onSearch={() => {}} />

      <main id="main">
        <div className="wrap page">
          {/* MAIN COLUMN */}
          <section>
            {/* Title */}
            <h1 className="title">{it?.title ?? (error ? 'Product not found' : 'Loading…')}</h1>
            {it && (
              <p className="subtitle">
                {it.category} • {it.location || '—'} {it.distanceKm != null ? `• ${formatDistance(it.distanceKm)}` : ''}{' '}
                {typeof it.rating === 'number' ? `• ${it.rating.toFixed(1)}★ (${compact(it.reviews || 0)})` : ''}
              </p>
            )}

            {/* Gallery */}
            <div className="gallery">
              {hero && <img className="hero-img" src={hero} alt="" />}
              {it?.images && it.images.length > 1 && (
                <div className="thumbs">
                  {it.images.map((src, i) => (
                    <img
                      key={src + i}
                      className={`thumb ${src === hero ? 'active' : ''}`}
                      src={src}
                      alt=""
                      onClick={() => setHero(src)}
                      loading="lazy"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Info card */}
            {it && (
              <div className="info">
                <div className="row">
                  <span className="price">{priceLabel(it) || 'Contact for price'}</span>
                  {it.verified ? <span className="badge green">✔ {verifiedText}</span> : <span className="badge">ⓘ {notVerifiedText}</span>}
                  {it.type === 'good' && (it as any).stock > 0 && <span className="badge green">In stock</span>}
                  {it.type === 'service' && (it as any).remote && <span className="badge">Remote</span>}
                  {it.type === 'business' && (it as any).openNow && <span className="badge green">Open now</span>}

                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                    <button
                      className="btn secondary"
                      onClick={() => pageUrl && window.navigator.clipboard?.writeText(pageUrl)}
                    >
                      🔗 {shareLabel}
                    </button>
                  </div>
                </div>

                {/* Goods/Service specifics */}
                <div className="kv">
                  {it.type === 'good' && (
                    <>
                      <div className="k">Condition</div><div className="v">{(it as any).condition}</div>
                      <div className="k">Delivery</div><div className="v">{(it as any).delivery || '—'}</div>
                      <div className="k">Stock</div><div className="v">{(it as any).stock ?? 0}</div>
                    </>
                  )}
                  {it.type === 'service' && (
                    <>
                      <div className="k">Pricing</div>
                      <div className="v">
                        {typeof (it as any).fixedPrice === 'number'
                          ? formatMoney((it as any).fixedPrice, (it as any).currency)
                          : typeof (it as any).hourlyRate === 'number'
                          ? `${formatMoney((it as any).hourlyRate, (it as any).currency)} / hr`
                          : 'Contact for quote'}
                      </div>
                      <div className="k">Remote</div><div className="v">{(it as any).remote ? 'Yes' : 'No'}</div>
                    </>
                  )}
                  {it.type === 'business' && (
                    <>
                      <div className="k">Open now</div><div className="v">{(it as any).openNow ? 'Yes' : 'No'}</div>
                      <div className="k">Website</div>
                      <div className="v">{(it as any).website ? <a className="inline" href={(it as any).website} target="_blank" rel="noreferrer">Visit</a> : '—'}</div>
                    </>
                  )}
                </div>

                {/* Tags */}
                {it.tags?.length ? (
                  <div className="tags">
                    {it.tags.map((t) => <span key={t} className="tag">#{t}</span>)}
                  </div>
                ) : null}

                {/* Description */}
                {it.desc && <div className="sep" />}
                {it.desc && <p style={{ margin: 0 }}>{it.desc}</p>}
              </div>
            )}

            {/* Specs */}
            {data?.specs?.length ? (
              <>
                <h2 className="section-title" style={{ marginTop: 14 }}>Specifications</h2>
                <div className="info">
                  {data.specs.map((s, i) => (
                    <div key={s.k + i} className="kv">
                      <div className="k">{s.k}</div>
                      <div className="v">{s.v}</div>
                    </div>
                  ))}
                </div>
              </>
            ) : null}

            {/* FAQs */}
            {data?.faqs?.length ? (
              <>
                <h2 className="section-title" style={{ marginTop: 14 }}>FAQs</h2>
                <div className="faq">
                  {data.faqs.map((f, i) => (
                    <details key={i} style={{ padding: '8px 0', borderBottom: i < (data.faqs!.length - 1) ? '1px solid var(--border)' : 'none' }}>
                      <summary style={{ cursor: 'pointer', fontWeight: 600 }}>{f.q}</summary>
                      <p style={{ marginTop: 6 }}>{f.a}</p>
                    </details>
                  ))}
                </div>
              </>
            ) : null}

            {/* Recommended */}
            {data?.recommended?.length ? (
              <>
                <h2 className="section-title" style={{ marginTop: 14 }}>You might also like</h2>
                <div className="grid recs">
                  {data.recommended.map((r) => (
                    <article key={r.id} className="card" onClick={() => navigate(`/market/${r.id}`)} aria-label={`Open ${r.title}`}>
                      <img className="recthumb" src={r.image || '/media/market/placeholder.jpg'} alt="" loading="lazy" />
                      <div className="box">
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8 }}>
                          <h3 style={{ margin: 0, fontSize: '1rem' }}>{r.title}</h3>
                          <div className="meta">
                            {typeof r.fixedPrice === 'number'
                              ? formatMoney(r.fixedPrice, r.currency || 'USD')
                              : typeof r.hourlyRate === 'number'
                              ? `${formatMoney(r.hourlyRate, r.currency || 'USD')} / hr`
                              : typeof r.price === 'number'
                              ? formatMoney(r.price, r.currency || 'USD')
                              : ''}
                          </div>
                        </div>
                        {typeof r.rating === 'number' ? <div className="meta">{r.rating.toFixed(1)}★ ({compact(r.reviews || 0)})</div> : <div className="meta">&nbsp;</div>}
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : null}

            <p className="note" style={{ marginTop: 10 }}>{safetyNote}</p>
          </section>

          {/* SIDEBAR */}
          <aside>
            {/* Seller card */}
            {data?.seller && (
              <div className="seller">
                <div className="srow">
                  <img className="avatar" src={data.seller.avatar || ''} alt="" />
                  <div>
                    <div className="sname">
                      {data.seller.name} {data.seller.verified ? <span className="badge green" style={{ marginLeft: 6 }}>✔ Verified</span> : <span className="badge" style={{ marginLeft: 6 }}>ⓘ Not verified</span>}
                    </div>
                    <div className="smeta">
                      {data.seller.type === 'business' ? 'Business' : 'Individual'}
                      {typeof data.seller.rating === 'number' ? ` • ${data.seller.rating.toFixed(1)}★` : ''}
                      {data.seller.location ? ` • ${data.seller.location}` : ''}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                  <a
                    className="btn"
                    href={`mailto:${encodeURIComponent(data.contact?.email || 'sales@example.com')}?subject=${encodeURIComponent('Inquiry: ' + (it?.title || 'Listing'))}&body=${encodeURIComponent('Hi,\nI\'m interested in ' + (it?.title || '') + ' (' + (it?.id || '') + ').\n\nThanks!')}`}
                  >
                    ✉ Contact
                  </a>
                  {data.contact?.phone && <a className="btn secondary" href={`tel:${data.contact.phone}`}>📞 Call</a>}
                  {data.contact?.whatsapp && <a className="btn secondary" href={`https://wa.me/${data.contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">💬 WhatsApp</a>}
                  {data.contact?.website && <a className="btn secondary" href={data.contact.website} target="_blank" rel="noreferrer">🌐 Website</a>}
                </div>
              </div>
            )}

            {/* Contact box */}
            {data?.contact && (
              <div className="contact" style={{ marginTop: 12 }}>
                <div><strong>Email:</strong> {data.contact.email ? <a className="inline" href={`mailto:${data.contact.email}`}>{data.contact.email}</a> : '—'}</div>
                <div><strong>Phone:</strong> {data.contact.phone ? <a className="inline" href={`tel:${data.contact.phone}`}>{data.contact.phone}</a> : '—'}</div>
                <div><strong>WhatsApp:</strong> {data.contact.whatsapp ? <a className="inline" href={`https://wa.me/${data.contact.whatsapp.replace(/\D/g, '')}`} target="_blank" rel="noreferrer">{data.contact.whatsapp}</a> : '—'}</div>
                <div><strong>Website:</strong> {data.contact.website ? <a className="inline" href={data.contact.website} target="_blank" rel="noreferrer">{data.contact.website}</a> : '—'}</div>
              </div>
            )}
          </aside>
        </div>
      </main>

      <Footer theme={theme} />
      <PartnersSection />
    </div>
  );
}
