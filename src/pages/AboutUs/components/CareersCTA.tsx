// src/pages/About/components/CareersCTA/CareersCTA.tsx
import React from 'react';
import './styles/careersCta.css';

type Member = {
  name: string;
  role: string;
  img: string; // link to image
};

const team: Member[] = [
  { name: 'A. Mensah', role: 'Chief Executive Officer', img: 'https://i.pravatar.cc/240?img=12' },
  { name: 'N. Bah', role: 'Head of Engineering',        img: 'https://i.pravatar.cc/240?img=15' },
  { name: 'S. Diallo', role: 'Chief of Staff',          img: 'https://i.pravatar.cc/240?img=49' },
  { name: 'L. Kamga',  role: 'Senior Product Designer', img: 'https://i.pravatar.cc/240?img=32' },
  { name: 'M. Chen',   role: 'SRE / DevOps',            img: 'https://i.pravatar.cc/240?img=8'  },
  { name: 'R. Okoro',  role: 'Operations Lead',         img: 'https://i.pravatar.cc/240?img=23' },
];

export const CareersCTA: React.FC = () => {
  return (
    <section className="wrap" aria-labelledby="careers-title">
      <h2 id="careers-title" className="title">Our Team</h2>
      <p className="lead">
        The people behind the craft — clarity, excellence, integrity, compassion.
      </p>

      <ul className="team-grid" role="list" aria-label="Team members">
        {team.map((m) => (
          <li className="member-card" key={m.name}>
            <img
              className="member-photo"
              src={m.img}
              alt={`${m.name} — ${m.role}`}
              loading="lazy"
              width={96}
              height={96}
            />
            <div className="member-body">
              <h3 className="member-name">{m.name}</h3>
              <p className="member-role">{m.role}</p>
            </div>
          </li>
        ))}
      </ul>

      {/* Optional hiring CTA (kept from your original structure) */}
      <div className="box">
        <p className="lead">Want to build with us?</p>
        <a className="button" href="/careers">See open roles</a>
      </div>
    </section>
  );
};
