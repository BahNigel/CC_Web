// src/pages/About/components/Leadership/Leadership.tsx
import React from 'react';
import './styles/leadership.css';

type Leader = {
  name: string;
  title: string;
  bio: string;
};

const leaders: Leader[] = [
  { name: 'A. Mensah', title: 'Chief Executive Officer', bio: 'Vision, strategy, and high-trust culture.' },
  { name: 'N. Bah', title: 'Head of Engineering', bio: 'Resilient systems, clean architecture, measurable outcomes.' },
  { name: 'S. Diallo', title: 'Chief of Staff', bio: 'Execution cadence, governance, and enablement.' },
];

export const Leadership: React.FC = () => {
  return (
    <section className="lead-wrap" aria-labelledby="leadership-title">
      <h2 id="leadership-title" className="lead-title">Leadership &amp; Governance</h2>
      <p className="lead-intro">
        Our leadership blends technical depth with operational excellence, accountable to strong governance.
      </p>

      <ul className="lead-grid" role="list">
        {leaders.map(l => (
          <li key={l.name} className="lead-card">
            <div className="lead-avatar" aria-hidden="true">
              {l.name.split(' ').map(w => w[0]).join('')}
            </div>
            <div>
              <h3 className="lead-name">{l.name}</h3>
              <div className="lead-role">{l.title}</div>
              <p className="lead-bio">{l.bio}</p>
            </div>
          </li>
        ))}
      </ul>

      <div className="lead-panel">
        <h4>Oversight</h4>
        <p>
          We maintain independent reviews, clear risk ownership, and transparent reporting to stakeholders.
        </p>
      </div>
    </section>
  );
};
