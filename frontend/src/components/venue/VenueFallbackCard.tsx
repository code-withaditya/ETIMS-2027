'use client';

import React from 'react';
import { MapPin, Navigation, ExternalLink, WifiOff } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export const VenueFallbackCard: React.FC = () => {
  const { coordinates, venueName, venueAddress, venueDistance } = BROCHURE_DATA.conference;

  return (
    <div
      style={{
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '2.5rem',
        textAlign: 'center',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div
        style={{
          width: '56px',
          height: '56px',
          borderRadius: '50%',
          backgroundColor: 'var(--blue-50)',
          color: 'var(--blue-600)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 1.25rem auto'
        }}
      >
        <MapPin size={28} />
      </div>

      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', backgroundColor: 'var(--amber-50)', color: 'var(--amber-600)', padding: '0.2rem 0.75rem', borderRadius: 'var(--radius-pill)', fontSize: '0.75rem', fontWeight: 600, marginBottom: '0.75rem' }}>
        <WifiOff size={12} />
        <span>Offline / Static Map Coordinates</span>
      </div>

      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
        {venueName}
      </h3>

      <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', maxWidth: '550px', margin: '0 auto 1.25rem auto', lineHeight: 1.6 }}>
        {venueAddress} ({venueDistance})
      </p>

      <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem 1.25rem', borderRadius: 'var(--radius-md)', display: 'inline-block', fontFamily: 'var(--font-mono)', fontSize: '0.875rem', color: 'var(--navy-900)', marginBottom: '1.5rem' }}>
        Lat: {coordinates.lat}° N, Lng: {coordinates.lng}° E <span style={{ color: 'var(--amber-600)', fontWeight: 600 }}>(approximate location)</span>
      </div>

      <div>
        <a
          href={`https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lng}#map=15/${coordinates.lat}/${coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-secondary"
          style={{ fontSize: '0.875rem', padding: '0.5rem 1.25rem' }}
        >
          <span>Open full map on OpenStreetMap</span>
          <ExternalLink size={14} />
        </a>
      </div>
    </div>
  );
};
