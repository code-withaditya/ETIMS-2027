'use client';

import React from 'react';
import { CheckCircle2, MapPin, Building, GraduationCap, Compass, BookOpen } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function AboutNsitPage() {
  const { institution } = BROCHURE_DATA;

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">Host Institution</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            {institution.name}
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Approved by AICTE & Government of Bihar • Established 2007 • Amhara, Bihta, Patna
          </p>
        </div>

        {/* Profile Card & Campus Side Panel */}
        <div className="row g-4 mb-5">
          <div className="col-lg-7">
            <div className="card-academic" style={{ height: '100%', padding: '2.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <div className="icon-tile icon-tile-blue">
                  <Building size={22} />
                </div>
                <h2 style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Institute Profile & Accreditations
                </h2>
              </div>

              <p style={{ fontSize: '0.9375rem', color: 'var(--muted)', lineHeight: 1.7, marginBottom: '1.75rem' }}>
                Netaji Subhas Institute of Technology (NSIT), Bihta was established in 2007 with a commitment to impart high-quality technical and management education in Bihar. Located approximately 30 km west of Patna, the institute provides an academically enriching environment supported by dedicated faculty and modern engineering infrastructure.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                    Approved by All India Council for Technical Education (AICTE), New Delhi & Department of Science and Technology, Government of Bihar.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                    B.Tech degree programmes affiliated with Bihar Engineering University (BEU), Patna.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                    Polytechnic Diploma engineering programmes affiliated with State Board of Technical Education (SBTE), Bihar.
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
                  <CheckCircle2 size={18} style={{ color: 'var(--green-600)', marginTop: '0.2rem', flexShrink: 0 }} />
                  <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                    Management programmes affiliated with Aryabhatta Knowledge University (AKU), Patna.
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card-academic" style={{ height: '100%', padding: '2.25rem', backgroundColor: 'var(--surface-alt)' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '1.25rem' }}>
                Campus Highlights
              </h3>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginBottom: '1.75rem' }}>
                {institution.campusHighlights.map((highlight, idx) => (
                  <div
                    key={idx}
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.75rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      fontWeight: 600,
                      fontSize: '0.875rem',
                      color: 'var(--navy-900)'
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: 'var(--blue-600)' }} />
                    {highlight}
                  </div>
                ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.25rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--navy-900)', fontWeight: 700, fontSize: '0.875rem', marginBottom: '0.25rem' }}>
                  <MapPin size={16} style={{ color: 'var(--amber-500)' }} />
                  <span>Campus Location</span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                  {institution.location} ({institution.campusArea}, ~30 km west of Patna)
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 7 Academic Departments (Section 8: Show department name only) */}
        <div style={{ marginTop: '4rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <span className="eyebrow">ACADEMICS</span>
            <h2 style={{ color: 'var(--navy-900)' }}>Academic Departments</h2>
            <p style={{ color: 'var(--muted)', fontSize: '0.9375rem' }}>
              Faculties and departments driving education and technical research at NSIT Bihta.
            </p>
          </div>

          <div className="row g-4">
            {institution.departments.map((dept, idx) => (
              <div key={idx} className="col-lg-4 col-md-6">
                <div
                  className="card-academic"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '1rem',
                    padding: '1.5rem'
                  }}
                >
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      backgroundColor: 'var(--blue-50)',
                      color: 'var(--blue-600)',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: 800,
                      fontSize: '0.875rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0
                    }}
                  >
                    0{idx + 1}
                  </div>
                  <div>
                    <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900)', margin: 0, lineHeight: 1.4 }}>
                      {dept}
                    </h4>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}
