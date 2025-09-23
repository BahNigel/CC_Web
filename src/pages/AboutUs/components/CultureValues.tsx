// src/pages/About/components/CultureValues/CultureValues.tsx
import React from 'react';
import './styles/cultureValues.css';

const values = [
  { k: 'Faith',       d: 'Grounded in purpose; we act with humility and courage.' },
  { k: 'Excellence',  d: 'We raise the bar with craftsmanship and discipline.' },
  { k: 'Integrity',   d: 'We do the right thing—especially when it’s hard.' },
  { k: 'Compassion',  d: 'We build with empathy for users and teammates.' },
];

export const CultureValues: React.FC = () => {
  return (
    <section className="wrap" aria-labelledby="culture-title">
      <h2 id="culture-title" className="title">Culture &amp; Values</h2>

      <ul className="grid" role="list">
        {values.map(v => (
          <li key={v.k} className="card">
            <h3 className="key">{v.k}</h3>
            <p className="desc">{v.d}</p>
          </li>
        ))}
      </ul>

      <div className="footerNote" role="note">
        We invest in mentorship, thoughtful code reviews, observability, and continuous learning.
      </div>
    </section>
  );
};
