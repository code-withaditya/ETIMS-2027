'use client';

import React from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { BROCHURE_DATA } from '@/data/brochureData';
import { VenueMap } from '@/components/venue/VenueMap';
import { ArrowLeft, MapPin, Mail, Phone, Building, Info } from 'lucide-react';

export default function DelegateVenueContactPage() {
  const { contact, conference } = BROCHURE_DATA;

  return (
    <DelegateGate>
      <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
        <div className="container-custom">
          <div style={{ marginBottom: '2rem' }}>
            <Link
              href="/participant"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--blue-600)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
            <div className="badge-pill">Venue & Logistics</div>
            <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
              Venue & Convenor Contact
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.9375rem' }}>
              NSIT Amhara, Bihta campus travel directions and direct Convenor desk.
            </p>
          </div>

          <div className="row g-4 mb-5">
            <div className="col-lg-6">
              <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                  <div className="icon-tile icon-tile-blue">
                    <Building size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    Host Institution & Campus
                  </h3>
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '1.25rem', lineHeight: 1.6 }}>
                  <strong>{conference.venueName}</strong>
                  <div style={{ color: 'var(--muted)', marginTop: '0.25rem' }}>
                    {conference.venueAddress} ({conference.venueDistance})
                  </div>
                </div>

                <div style={{ backgroundColor: 'var(--amber-50)', border: '1px solid var(--amber-100)', padding: '1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', color: '#78350F' }}>
                  <strong>Accommodation Notice:</strong> {conference.accommodationNote}
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="card-academic" style={{ height: '100%', padding: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.25rem' }}>
                  <div className="icon-tile icon-tile-green">
                    <Mail size={20} />
                  </div>
                  <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    Conference Convenor Desk
                  </h3>
                </div>

                <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '1.25rem' }}>
                  <strong>{contact.convenor}</strong>
                  <div style={{ color: 'var(--muted)', fontSize: '0.8125rem' }}>{contact.convenorDesignation}</div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.875rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Mail size={16} style={{ color: 'var(--blue-600)' }} />
                    <a href={`mailto:${contact.email}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
                      {contact.email}
                    </a>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Phone size={16} style={{ color: 'var(--blue-600)' }} />
                    <a href={`tel:${contact.phone.replace(/\s+/g, '')}`} style={{ color: 'var(--blue-600)', fontWeight: 600 }}>
                      {contact.phone}
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive map */}
          <VenueMap />

        </div>
      </div>
    </DelegateGate>
  );
}
