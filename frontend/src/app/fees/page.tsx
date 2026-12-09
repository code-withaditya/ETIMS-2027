'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Award, Calendar } from 'lucide-react';

export default function FeesPage() {
  const feeSlabs = [
    { category: 'Faculty / Academicians', early: '₹ 2,500', regular: '₹ 3,000', desc: 'For university and college faculty members' },
    { category: 'Industry Professionals', early: '₹ 3,500', regular: '₹ 4,000', desc: 'For corporate researchers and practitioners' },
    { category: 'Research Scholars / PG', early: '₹ 1,500', regular: '₹ 2,000', desc: 'For registered PhD scholars and M.Tech / M.Sc / MBA students' },
    { category: 'UG Students', early: '₹ 800', regular: '₹ 1,000', desc: 'For active undergraduate degree students (ID card verification required)' },
    { category: 'Non-Presenting Co-Author / Attendee', early: '₹ 500', regular: '₹ 500', desc: 'For co-authors or academic listeners attending sessions without presenting' }
  ];

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Hero Header Card */}
        <div style={{ 
          background: 'var(--surface, #FFFFFF)', 
          border: '1px solid var(--border, #E2E8F0)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3.5rem', 
          textAlign: 'center', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
          <div style={{ 
            display: 'inline-block',
            background: 'var(--surface-alt, #F1F5F9)', 
            color: 'var(--navy-900, #0B1F3A)', 
            border: '1px solid var(--border, #E2E8F0)', 
            padding: '0.25rem 1rem', 
            borderRadius: '50px', 
            fontSize: '0.8rem', 
            fontWeight: 700, 
            fontFamily: '"Plus Jakarta Sans", sans-serif',
            marginBottom: '0.75rem',
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            REGISTRATION & FEE TIERS
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Registration Fee Tiers & Participation Details
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted, #475569)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Early Bird Deadline: 20 June 2027 · Final Registration Deadline: 10 July 2027
          </p>
        </div>

        {/* Official Fee Table Card */}
        <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2.5rem', marginBottom: '3rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.5rem' }}>
            Official Fee Table (INR)
          </h2>

          <div className="table-responsive">
            <table className="table align-middle" style={{ marginBottom: 0, color: 'var(--text, #0F172A)' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border, #E2E8F0)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.85rem', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--muted, #475569)' }}>
                  <th style={{ padding: '1rem 1.25rem' }}>Delegate Category</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Early Bird (On/Before 20 June)</th>
                  <th style={{ padding: '1rem 1.25rem' }}>Regular (21 June – 10 July)</th>
                </tr>
              </thead>
              <tbody style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '0.95rem' }}>
                {feeSlabs.map((slab, idx) => (
                  <tr key={idx} style={{ borderBottom: idx < feeSlabs.length - 1 ? '1px solid var(--border, #E2E8F0)' : 'none' }}>
                    <td style={{ padding: '1.25rem' }}>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.2rem' }}>{slab.category}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>{slab.desc}</div>
                    </td>
                    <td className="tabular-nums" style={{ padding: '1.25rem', fontWeight: 800, color: '#16A34A', fontSize: '1.1rem' }}>
                      {slab.early}
                    </td>
                    <td className="tabular-nums" style={{ padding: '1.25rem', fontWeight: 700, color: 'var(--text, #0F172A)', fontSize: '1.1rem' }}>
                      {slab.regular}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Inclusions, Remittance & CTA */}
        <div style={{ 
          background: 'linear-gradient(135deg, #0B1F3A 0%, #101D30 100%)', 
          border: '1.5px solid rgba(245, 158, 11, 0.4)', 
          borderRadius: '20px', 
          padding: '2.5rem', 
          color: '#FFFFFF', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '2rem',
          boxShadow: '0 8px 25px rgba(11, 31, 58, 0.25)' 
        }}>
          <div style={{ flex: '1 1 450px', fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', lineHeight: 1.6, color: '#E2E8F0' }}>
            <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: '#FFFFFF', marginBottom: '0.75rem' }}>
              Registration Inclusions & Remittance
            </h3>
            <p style={{ marginBottom: '0.75rem' }}>
              Registration fees cover conference participation, delegate kit and materials, refreshments and buffet lunches during physical sessions, and applicable participation/presentation certificates.
            </p>
            <p style={{ fontSize: '0.95rem', color: '#FCD34D', margin: 0 }}>
              <strong>Note:</strong> Publication charges (if applicable) will be notified separately following publisher confirmation. Official institute remittance details (UPI/NEFT/PhonePe) are available in the delegate registration portal.
            </p>
          </div>

          <div>
            <a
               href="http://localhost:3000/participant/signup/"
              style={{
                background: '#F59E0B',
                color: '#0F172A',
                padding: '0.9rem 2.25rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.95rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)',
                whiteSpace: 'nowrap'
              }}
            >
              <span>Register Now</span>
              <ArrowRight size={17} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
