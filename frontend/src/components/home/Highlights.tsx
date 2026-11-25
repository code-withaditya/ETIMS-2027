'use client';

import React from 'react';
import { Layers, Compass, Users, Award } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const Highlights: React.FC = () => {
  const highlights = [
    {
      title: '4 Multidisciplinary Themes',
      desc: 'Science · Engineering · Management · Humanities bringing together cross-domain innovations.',
      icon: <Layers size={22} />,
      iconClass: 'icon-tile-blue'
    },
    {
      title: '8 Technical Tracks',
      desc: 'Deep coverage across AI, Infrastructure, Energy, Robotics, Telecom, Materials, and Digital Humanities.',
      icon: <Compass size={22} />,
      iconClass: 'icon-tile-amber'
    },
    {
      title: '200–300 Expected Delegates',
      desc: 'Academicians, scientists, post-graduate scholars, students, and industry professionals from across India.',
      icon: <Users size={22} />,
      iconClass: 'icon-tile-green'
    },
    {
      title: 'Paper, Student & Poster Awards',
      desc: 'Best Paper, Best Student Paper, and Best Poster Awards recognizing exceptional technical quality.',
      icon: <Award size={22} />,
      iconClass: 'icon-tile-purple'
    }
  ];

  return (
    <section style={{ padding: '4.5rem 0 3.5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <span className="eyebrow">MULTIDISCIPLINARY EXCELLENCE</span>
          <h2 style={{ color: 'var(--navy-900)' }}>Why Attend ETIMS 2027?</h2>
          <p style={{ color: 'var(--muted)', maxWidth: '650px', margin: '0.5rem auto 0 auto', fontSize: '1rem' }}>
            A national confluence of researchers, innovators, educators, and industry leaders at NSIT Bihta.
          </p>
        </div>

        <div className="row g-4">
          {highlights.map((h, idx) => (
            <div key={idx} className="col-lg-3 col-md-6">
              <div
                className="card-academic"
                style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
              >
                <div className={`icon-tile ${h.iconClass}`} style={{ marginBottom: '1.25rem' }}>
                  {h.icon}
                </div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.625rem' }}>
                  {h.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'var(--muted)', lineHeight: 1.6, flex: 1, margin: 0 }}>
                  {h.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
