// src/pages/About/components/Structure/Structure.tsx
import React from 'react';
import './styles/structure.css';

export const Structure: React.FC = () => {
  return (
    <section className="wrap" aria-labelledby="structure-title">
      <h2 id="structure-title" className="title">Organizational Structure</h2>
      <p className="intro">
        Clear domains, strong interfaces, and ownership boundaries enable speed with safety.
      </p>

      <div className="map" role="group" aria-label="Organization map">
        <div className="node">
          <h3>Core Company</h3>
          <ul>
            <li>Engineering</li>
            <li>Product</li>
            <li>Design</li>
            <li>Operations</li>
          </ul>
        </div>

        <div className="arrow" aria-hidden="true" title="Interfaces and contracts">⇄</div>

        <div className="node">
          <h3>Ventures</h3>
          <ul>
            <li>Healthcare</li>
            <li>Education</li>
            <li>AI/ML Platforms</li>
          </ul>
        </div>
      </div>

      <div className="notes" role="note">
        <p><strong>Principles:</strong> separation of concerns, contracts over coupling, and shared platforms for leverage.</p>
      </div>
    </section>
  );
};
