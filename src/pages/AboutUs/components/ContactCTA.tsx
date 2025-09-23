// src/pages/About/components/ContactCTA/ContactCTA.tsx
import React from 'react';
import './styles/contactCta.css';

export const ContactCTA: React.FC = () => {
  return (
    <div className="wrap">
      <h2 id="contact-title" className="title">Get in touch</h2>
      <p className="text">
        We’d love to hear from you—partnerships, careers, or media.
      </p>
      <div className="row">
        <a className="link" href="/contact">Contact form</a>
        <a className="link" href="mailto:hello@example.com">hello@example.com</a>
      </div>
    </div>
  );
};
