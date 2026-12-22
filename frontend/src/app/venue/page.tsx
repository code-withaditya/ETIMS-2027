'use client';

import React from 'react';
import Link from 'next/link';
import { MapPin, Train, Plane, Car, Building, ArrowRight, Phone, Mail, User } from 'lucide-react';
import { BROCHURE_DATA } from '@/data/brochureData';

export default function VenuePage() {
  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        
        {/* Hero Header Card */}
        <div style={{ 
          background: 'var(--surface)', 
          border: '1px solid var(--border)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3.5rem', 
          textAlign: 'center', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt)', 
            color: 'var(--burgundy)', 
            border: '1px solid var(--border)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            CONFERENCE LOCATION & LOGISTICS
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Venue & Access
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            ETIMS 2027 will be held in physical mode at Netaji Subhas Institute of Technology (NSIT), Amhara, Bihta, Patna, Bihar.
          </p>
        </div>

        {/* Main Two-Column Content */}
        <div className="row g-4">
          
          {/* Left Column: Campus Overview, How to Reach, Accommodation */}
          <div className="col-lg-7" style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
            
            {/* Campus Overview Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Campus Overview
                </h3>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                NSIT is spread across approximately 9.2 acres in Amhara, Bihta, situated in the expanding education and research corridor west of Patna. The campus features modern academic facilities, air-conditioned auditoriums, multimedia presentation halls, advanced computing clusters, and student hostels.
              </p>
            </div>

            {/* How to Reach NSIT Bihta (3 Side-by-Side Rounded Cards) */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '1.25rem' }}>
                How to Reach NSIT Bihta
              </h3>

              <div className="row g-3">
                <div className="col-md-4">
                  <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', height: '100%' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                      <Train size={16} />
                    </div>
                    <h4 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                      By Train
                    </h4>
                    <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                      Bihta Railway Station is ~5 km away. Danapur Junction (~20 km) and Patna Junction (~30 km) connect to major express trains nationwide.
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', height: '100%' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                      <Plane size={16} />
                    </div>
                    <h4 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                      By Air
                    </h4>
                    <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                      Jay Prakash Narayan International Airport (PAT) in Patna is approximately 28 km from the campus, with frequent domestic flight connectivity.
                    </p>
                  </div>
                </div>

                <div className="col-md-4">
                  <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', height: '100%' }}>
                    <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'rgba(5, 150, 105, 0.12)', color: '#059669', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '0.75rem' }}>
                      <Car size={16} />
                    </div>
                    <h4 style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                      Road / Cab
                    </h4>
                    <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.85rem', color: 'var(--muted)', lineHeight: 1.5, margin: 0 }}>
                      Conveniently accessible via the Patna–Bihta Elevated Corridor / NH-922. Taxis, app-based cabs (Ola/Uber), and regional buses operate frequently.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Accommodation Information Card */}
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
                <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Building size={20} />
                </div>
                <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                  Accommodation Information
                </h3>
              </div>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', lineHeight: 1.7, margin: 0 }}>
                Limited accommodation may be available upon prior request, subject to availability. Delegates desiring on-campus guest rooms or nearby hotel suggestions are requested to inform the conference secretariat early.
              </p>
            </div>

          </div>

          {/* Right Column: Location Card */}
          <div className="col-lg-5">
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2.25rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.12)', color: '#DC2626', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <MapPin size={20} />
                  </div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.4rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                    Location & Secretariat
                  </h3>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.9rem', marginBottom: '2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Institution:</span>
                    <span style={{ color: 'var(--burgundy)', fontWeight: 700, textAlign: 'right' }}>Netaji Subhas Institute of Technology</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Campus:</span>
                    <span style={{ color: 'var(--burgundy)', fontWeight: 700, textAlign: 'right' }}>Amhara, Bihta</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>District / State:</span>
                    <span style={{ color: 'var(--burgundy)', fontWeight: 700, textAlign: 'right' }}>Patna, Bihar – 801106, India</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Convenor:</span>
                    <span style={{ color: 'var(--burgundy)', fontWeight: 700, textAlign: 'right' }}>Dr. Atif Hussain</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Phone:</span>
                    <span className="tabular-nums" style={{ color: 'var(--burgundy)', fontWeight: 700, textAlign: 'right' }}>+91 83402 58426</span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                    <span style={{ color: 'var(--muted)', fontWeight: 600 }}>Email:</span>
                    <span style={{ color: 'var(--info-blue)', fontWeight: 700, textAlign: 'right' }}>etims2027@nsiterp.in</span>
                  </div>
                </div>

                {/* Campus Quick Distances & Secretariat Hours (fills card balance cleanly) */}
                <div style={{ marginTop: '1.25rem', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.75rem' }}>
                  <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '0.85rem' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>
                      Transit Distances
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text)', fontWeight: 600, lineHeight: 1.45 }}>
                      • Bihta Rly Stn: ~4.5 km (12 min)<br />
                      • Bihta Airport: ~6 km (15 min)<br />
                      • Patna Airport / Jn: ~30 km
                    </div>
                  </div>
                  <div style={{ background: 'var(--bg-blush)', border: '1px solid var(--border)', borderRadius: '12px', padding: '0.85rem' }}>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--info-blue)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '0.25rem' }}>
                      Secretariat &amp; Helpdesk
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text)', fontWeight: 600, lineHeight: 1.45 }}>
                      Mon–Sat • 09:30 AM – 05:00 PM IST<br />
                      Registration Desk opens 08:30 AM on conference days.
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem', marginTop: '1.25rem' }}>
                <a
                  href="https://maps.google.com/?q=Netaji+Subhas+Institute+of+Technology+Bihta+Patna"
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                    color: '#FFFFFF',
                    padding: '0.85rem 1.5rem',
                    borderRadius: '50px',
                    fontWeight: 700,
                    fontSize: '0.9rem',
                    textDecoration: 'none',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.5rem',
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    boxShadow: '0 4px 15px rgba(190, 24, 93, 0.28)',
                    width: '100%'
                  }}
                >
                  <MapPin size={16} />
                  <span>NAVIGATE ON GOOGLE MAPS</span>
                </a>
              </div>

            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
