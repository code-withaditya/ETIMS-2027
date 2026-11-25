'use client';

import React, { useState, useEffect } from 'react';
import { VenueFallbackCard } from './VenueFallbackCard';
import { BROCHURE_DATA } from '@/data/brochureData';
import { MapPin, ExternalLink } from 'lucide-react';

export const VenueMap: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(true);
  const [mapLoaded, setMapLoaded] = useState<boolean>(false);
  const { coordinates } = BROCHURE_DATA.conference;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setIsOnline(navigator.onLine);

      const handleOnline = () => setIsOnline(true);
      const handleOffline = () => setIsOnline(false);

      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);

      return () => {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
      };
    }
  }, []);

  const googleMapsApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

  if (!isOnline) {
    return <VenueFallbackCard />;
  }

  return (
    <div className="card-academic" style={{ padding: '1.5rem', overflow: 'hidden' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: '0.5rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <MapPin size={18} style={{ color: 'var(--blue-600)' }} />
          <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Interactive Venue Map
          </h3>
          <span style={{ fontSize: '0.75rem', color: 'var(--amber-600)', fontWeight: 600 }}>
            ({googleMapsApiKey ? 'Google Maps' : 'OpenStreetMap'})
          </span>
        </div>

        <a
          href={googleMapsApiKey ? `https://www.google.com/maps/search/?api=1&query=${coordinates.lat},${coordinates.lng}` : `https://www.openstreetmap.org/?mlat=${coordinates.lat}&mlon=${coordinates.lng}#map=16/${coordinates.lat}/${coordinates.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', color: 'var(--blue-600)', fontSize: '0.8125rem', fontWeight: 600, textDecoration: 'none' }}
        >
          <span>{googleMapsApiKey ? 'Open full map on Google Maps' : 'Open full map on OpenStreetMap'}</span>
          <ExternalLink size={13} />
        </a>
      </div>

      <div
        style={{
          width: '100%',
          height: '420px',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
          border: '1px solid var(--border)',
          position: 'relative'
        }}
      >
        {googleMapsApiKey ? (
          <iframe
            title="NSIT Bihta Google Venue Map"
            width="100%"
            height="100%"
            frameBorder="0"
            style={{ border: 0 }}
            src={`https://www.google.com/maps/embed/v1/place?key=${googleMapsApiKey}&q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna&center=${coordinates.lat},${coordinates.lng}&zoom=16`}
            allowFullScreen
          />
        ) : (
          <iframe
            title="NSIT Bihta OpenStreetMap Venue Map"
            width="100%"
            height="100%"
            frameBorder="0"
            scrolling="no"
            marginHeight={0}
            marginWidth={0}
            src={`https://www.openstreetmap.org/export/embed.html?bbox=${coordinates.lng - 0.008}%2C${coordinates.lat - 0.008}%2C${coordinates.lng + 0.008}%2C${coordinates.lat + 0.008}&layer=mapnik&marker=${coordinates.lat}%2C${coordinates.lng}`}
            style={{ border: 0 }}
            onLoad={() => setMapLoaded(true)}
          />
        )}
      </div>

      <div style={{ marginTop: '0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--muted)' }}>
        <span>Coordinates: {coordinates.lat}° N, {coordinates.lng}° E (NSIT Bihta Campus)</span>
        <span>
          Map data © {googleMapsApiKey ? 'Google Maps' : <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--muted)', textDecoration: 'underline' }}>OpenStreetMap</a>} contributors
        </span>
      </div>
    </div>
  );
};
