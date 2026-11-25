'use client';

import React from 'react';
import Link from 'next/link';
import { Cpu, Building2, Zap, Cog, Radio, Atom, BarChart3, BookOpen, ArrowRight } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const TracksTeaser: React.FC = () => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'Cpu': return <Cpu size={20} />;
      case 'Building2': return <Building2 size={20} />;
      case 'Zap': return <Zap size={20} />;
      case 'Cog': return <Cog size={20} />;
      case 'Radio': return <Radio size={20} />;
      case 'Atom': return <Atom size={20} />;
      case 'BarChart3': return <BarChart3 size={20} />;
      case 'BookOpen': return <BookOpen size={20} />;
      default: return <Cpu size={20} />;
    }
  };

  return (
    <section style={{ padding: '3.5rem 0', backgroundColor: 'var(--surface)' }}>
      <div className="container-custom">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '1rem', marginBottom: '2.5rem' }}>
          <div>
            <span className="eyebrow">RESEARCH TRACKS</span>
            <h2 style={{ color: 'var(--navy-900)' }}>Explore the 8 Technical Tracks</h2>
            <p style={{ color: 'var(--muted)', margin: '0.35rem 0 0 0', fontSize: '0.95rem' }}>
              Full papers across multidisciplinary technical disciplines are welcome.
            </p>
          </div>

          <Link
            href="/tracks"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.375rem',
              color: 'var(--blue-600)',
              fontWeight: 700,
              fontSize: '0.9375rem',
              textDecoration: 'none'
            }}
          >
            <span>View All Tracks & Topics</span>
            <ArrowRight size={16} />
          </Link>
        </div>

        <div className="row g-4">
          {BROCHURE_DATA.tracks.map((track) => (
            <div key={track.id} className="col-lg-3 col-md-6">
              <Link
                href={`/tracks#${track.id}`}
                style={{ textDecoration: 'none', color: 'inherit' }}
              >
                <div
                  className="card-academic"
                  style={{
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    padding: '1.5rem',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div className="icon-tile icon-tile-blue">
                      {getIcon(track.icon)}
                    </div>
                    <span className="mono-track-pill">{track.code}</span>
                  </div>

                  <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem', lineHeight: 1.3 }}>
                    {track.title}
                  </h3>

                  <p
                    style={{
                      fontSize: '0.8125rem',
                      color: 'var(--muted)',
                      lineHeight: 1.5,
                      flex: 1,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      marginBottom: '1rem'
                    }}
                  >
                    {track.description}
                  </p>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', color: 'var(--blue-600)', fontWeight: 600, fontSize: '0.8125rem' }}>
                    <span>Explore Topics</span>
                    <ArrowRight size={14} />
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
