'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { TopBar } from '@/components/layout/TopBar';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { Award, Download, ShieldCheck, Printer, Eye, CheckCircle2, Building, Calendar, MapPin } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function DemoCertificatesPage() {
  const [activeTab, setActiveTab] = useState<'Best Paper' | 'Best Student Paper' | 'Best Poster' | 'Participant' | 'Volunteer Certificate'>('Best Paper');
  const [showWatermark, setShowWatermark] = useState(true);

  const categories = [
    {
      code: 'Best Paper',
      title: 'Certificate of Best Paper Award',
      subtitle: 'Awarded for outstanding technical quality, methodology, and scientific rigor.',
      recipient: 'Dr. Priya Sharma',
      institution: 'IIT Patna',
      refId: 'ETIMS27-T1-014',
      track: 'Track T1: Computer Science and AI'
    },
    {
      code: 'Best Student Paper',
      title: 'Certificate of Best Student Paper Award',
      subtitle: 'Conferred to exceptional original research authored and presented by students.',
      recipient: 'Rohan Verma',
      institution: 'NSIT Bihta',
      refId: 'ETIMS27-T4-029',
      track: 'Track T4: Mechanical and Manufacturing Engineering'
    },
    {
      code: 'Best Poster',
      title: 'Certificate of Best Poster Presentation',
      subtitle: 'Awarded for clarity, visual communication, and depth of technical discussion.',
      recipient: 'Ananya Kumari',
      institution: 'NIT Patna',
      refId: 'ETIMS27-T6-011',
      track: 'Track T6: Applied Science'
    },
    {
      code: 'Participant',
      title: 'Certificate of Participation',
      subtitle: 'Awarded to registered conference participants, presenters, and physical attendees.',
      recipient: 'Aditya Raj',
      institution: 'NSIT Bihta',
      refId: 'REG-ETIMS27-6883',
      track: 'Physical Mode • Technical Sessions & Workshops'
    },
    {
      code: 'Volunteer Certificate',
      title: 'Certificate of Appreciation — Student Volunteer',
      subtitle: 'Awarded to approved NSIT Student Volunteers for dedicated conference service.',
      recipient: 'Mr. Nilanjan Manna',
      institution: 'Netaji Subhas Institute of Technology (NSIT), Bihta',
      refId: 'VOL-ETIMS27-042',
      track: 'Registration Desk & On-Ground Operations'
    }
  ];

  const currentCert = categories.find(c => c.code === activeTab) || categories[0];

  const handlePrint = () => {
    window.print();
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg)' }}>
      <TopBar />
      <Navbar />

      <main style={{ flex: 1, padding: '3.5rem 1rem 6rem 1rem' }}>
        <div className="container-custom" style={{ maxWidth: '1100px' }}>
          
          {/* Header */}
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="badge-pill">College Leadership Showcase</div>
            <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(2rem, 4vw, 2.75rem)', marginBottom: '0.5rem', fontFamily: 'var(--font-heading)' }}>
              ETIMS 2027 Demo Certificates Showcase
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.95rem', maxWidth: '700px', margin: '0 auto 1.5rem auto' }}>
              Official presentation preview of all 5 ETIMS 2027 certificate categories featuring institutional emblems, anti-fraud QR payloads, and executive signatory blocks.
            </p>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                onClick={() => setShowWatermark(!showWatermark)}
                className="btn-secondary"
                style={{ fontSize: '0.8125rem', padding: '0.5rem 1.1rem' }}
              >
                <Eye size={15} />
                <span>{showWatermark ? 'Hide DEMO Watermark' : 'Show DEMO Watermark'}</span>
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="btn-primary"
                style={{ fontSize: '0.8125rem', padding: '0.5rem 1.25rem', backgroundColor: 'var(--navy-900)', borderColor: 'var(--navy-900)' }}
              >
                <Printer size={15} />
                <span>Print / Export PDF</span>
              </button>
            </div>
          </div>

          {/* Category Switcher Tabs */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', overflowX: 'auto', paddingBottom: '1rem', marginBottom: '2rem' }}>
            {categories.map(cat => (
              <button
                key={cat.code}
                type="button"
                onClick={() => setActiveTab(cat.code as any)}
                style={{
                  padding: '0.7rem 1.25rem',
                  borderRadius: 'var(--radius-pill)',
                  fontWeight: 750,
                  fontSize: '0.85rem',
                  border: activeTab === cat.code ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                  backgroundColor: activeTab === cat.code ? 'var(--blue-50)' : 'var(--surface)',
                  color: activeTab === cat.code ? 'var(--blue-800)' : 'var(--text)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  boxShadow: activeTab === cat.code ? 'var(--shadow-md)' : 'none',
                  transition: 'all 0.2s ease'
                }}
              >
                {cat.code}
              </button>
            ))}
          </div>

          {/* Certificate Preview Frame (A4 Landscape aspect ratio) */}
          <div
            id="printable-certificate-showcase"
            style={{
              backgroundColor: '#FFFDF9',
              color: '#0F172A',
              border: '8px double #0B1F3A',
              borderRadius: '20px',
              padding: '3.5rem',
              position: 'relative',
              boxShadow: '0 25px 50px -12px rgba(11, 31, 58, 0.25)',
              overflow: 'hidden',
              marginBottom: '2.5rem'
            }}
          >
            {/* Corner Decorative Ornaments */}
            <div style={{ position: 'absolute', top: '16px', left: '16px', width: '40px', height: '40px', borderTop: '3px solid #D97706', borderLeft: '3px solid #D97706' }} />
            <div style={{ position: 'absolute', top: '16px', right: '16px', width: '40px', height: '40px', borderTop: '3px solid #D97706', borderRight: '3px solid #D97706' }} />
            <div style={{ position: 'absolute', bottom: '16px', left: '16px', width: '40px', height: '40px', borderBottom: '3px solid #D97706', borderLeft: '3px solid #D97706' }} />
            <div style={{ position: 'absolute', bottom: '16px', right: '16px', width: '40px', height: '40px', borderBottom: '3px solid #D97706', borderRight: '3px solid #D97706' }} />

            {/* DEMO SAMPLE Watermark */}
            {showWatermark && (
              <div style={{ position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-30deg)', fontSize: '6rem', fontWeight: 900, color: 'rgba(217, 119, 6, 0.07)', pointerEvents: 'none', letterSpacing: '0.15em', zIndex: 1, whiteSpace: 'nowrap', textTransform: 'uppercase' }}>
                DEMO SAMPLE
              </div>
            )}

            <div style={{ position: 'relative', zIndex: 2 }}>
              
              {/* Header with Emblems */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #0B1F3A', paddingBottom: '1.5rem', marginBottom: '2rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div style={{ width: '64px', height: '64px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #D97706', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src="/college-logo.png" alt="NSIT Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                  </div>
                  <div>
                    <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.05rem', fontWeight: 800, color: '#0B1F3A', margin: 0 }}>
                      Netaji Subhas Institute of Technology (NSIT)
                    </h4>
                    <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 600 }}>
                      Amhara, Bihta, Patna – 801106, Bihar, India • Est. 2007
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <div>
                    <div style={{ fontSize: '0.8rem', fontWeight: 800, color: '#D97706', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      ETIMS 2027
                    </div>
                    <div style={{ fontSize: '0.7rem', color: '#64748B' }}>
                      23–24 July 2027 • Physical Mode
                    </div>
                  </div>
                  <div style={{ width: '56px', height: '56px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #0B1F3A', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <img src="/etims-logo.png" alt="ETIMS Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                  </div>
                </div>
              </div>

              {/* Certificate Title */}
              <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 800, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#D97706', marginBottom: '0.5rem' }}>
                  1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies
                </div>
                <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: 'clamp(2rem, 3vw, 2.75rem)', fontWeight: 800, color: '#0B1F3A', marginBottom: '0.5rem', lineHeight: 1.2 }}>
                  {currentCert.title}
                </h2>
                <p style={{ fontSize: '0.9rem', color: '#475569', maxWidth: '600px', margin: '0 auto', fontFamily: 'var(--font-serif)' }}>
                  {currentCert.subtitle}
                </p>
              </div>

              {/* Recipient Block */}
              <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
                <div style={{ fontSize: '0.875rem', color: '#64748B', marginBottom: '0.5rem', fontStyle: 'italic' }}>
                  This certificate is proudly presented to
                </div>
                <div style={{ fontFamily: 'var(--font-heading)', fontSize: '2.5rem', fontWeight: 800, color: '#0B1F3A', borderBottom: '3px solid #D97706', display: 'inline-block', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>
                  {currentCert.recipient}
                </div>
                <div style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1E293B', marginBottom: '0.35rem' }}>
                  {currentCert.institution}
                </div>
                <div style={{ fontSize: '0.85rem', color: '#64748B', fontFamily: 'var(--font-mono)' }}>
                  {currentCert.track} • Reference ID: {currentCert.refId}
                </div>
              </div>

              {/* Footer: QR Code, Signatures, Venue */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: '2rem', alignItems: 'flex-end', borderTop: '2px solid #E2E8F0', paddingTop: '2rem' }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B', fontWeight: 700, textTransform: 'uppercase', marginBottom: '0.2rem' }}>
                    Venue &amp; Dates:
                  </div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 700, color: '#0B1F3A' }}>
                    NSIT Bihta, Patna – 801106
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#64748B' }}>
                    23–24 July 2027 • Verified Physical Attendance
                  </div>
                </div>

                <div style={{ textAlign: 'center', backgroundColor: '#FFFFFF', padding: '0.5rem', borderRadius: '8px', border: '1px solid #CBD5E1', boxShadow: 'var(--shadow-sm)' }}>
                  <QRCodeSVG
                    value={JSON.stringify({
                      registry: 'ETIMS 2027 Official Certificate Registry',
                      organisation: 'ETIMS 2027 organised by NSIT Bihta',
                      certificateId: `CERT-ETIMS27-DEMO-${currentCert.refId}`,
                      category: currentCert.code,
                      recipientName: currentCert.recipient,
                      institution: currentCert.institution,
                      referenceId: currentCert.refId,
                      issueDate: '24 July 2027',
                      venue: 'NSIT Bihta, Patna',
                      verifyUrl: `http://localhost:3000/verify-certificate?id=CERT-ETIMS27-DEMO-${currentCert.refId}`
                    })}
                    size={84}
                    level="H"
                  />
                </div>

                <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '2rem' }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'cursive', fontSize: '1.25rem', color: '#0B1F3A', fontWeight: 800 }}>Dr. Jyotirmayee Dalei</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, borderTop: '1px solid #94A3B8', paddingTop: '2px' }}>Director, NSIT Bihta</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontFamily: 'cursive', fontSize: '1.25rem', color: '#0B1F3A', fontWeight: 800 }}>Dr. Atif Hussain</div>
                      <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 700, borderTop: '1px solid #94A3B8', paddingTop: '2px' }}>Convenor, ETIMS 2027</div>
                    </div>
                  </div>
                </div>
              </div>

            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <Link href="/admin/certificates" className="btn-secondary">
              <span>Return to Super Admin Certificate Manager</span>
            </Link>
          </div>

        </div>
      </main>

      <Footer />
    </div>
  );
}
