// src/pages/About/components/MissionVision/MissionVision.tsx
import React from 'react';
import './styles/missionVision.css';

export const MissionVision: React.FC = () => {
  return (
    <section className="mv-wrap" aria-labelledby="mission-vision-title">
      <header className="mv-head">
        <h2 id="mission-vision-title" className="mv-title">
          Mission &amp; Vision
        </h2>
        <p className="mv-sub">
          Grounded purpose. Clear direction. Software that serves people first.
        </p>
      </header>

      <div className="mv-grid">
        {/* Mission */}
        <article className="mv-card" aria-label="Mission">
          <h3 className="mv-card-title">Our Mission</h3>
          <p className="mv-card-text">
            We exist to solve meaningful problems with technology that is reliable, secure,
            and accessible—elevating people and organizations to do their best work.
          </p>

          <ul className="mv-list" role="list">
            <li>Make knowledge broadly accessible</li>
            <li>Build resilient, observable systems</li>
            <li>Deliver value with small, safe releases</li>
          </ul>
        </article>

        {/* Vision */}
        <article className="mv-card" aria-label="Vision">
          <h3 className="mv-card-title">Our Vision</h3>
          <p className="mv-card-text">
            A world where trustworthy software augments every team—turning complexity
            into clarity and unlocking human potential at scale.
          </p>

          <div className="mv-kpis" role="list" aria-label="Key outcomes">
            <div className="mv-kpi" role="listitem">
              <span className="mv-kpi-value">99.95%</span>
              <span className="mv-kpi-label">Uptime Target</span>
            </div>
            <div className="mv-kpi" role="listitem">
              <span className="mv-kpi-value">15m</span>
              <span className="mv-kpi-label">Mean Time to Restore</span>
            </div>
            <div className="mv-kpi" role="listitem">
              <span className="mv-kpi-value">NPS 70+</span>
              <span className="mv-kpi-label">Customer Delight</span>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
};
