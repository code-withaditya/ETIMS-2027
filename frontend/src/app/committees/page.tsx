'use client';

import React from 'react';
import Image from 'next/image';

export default function CommitteesPage() {
  const structureCards = [
    {
      role: 'CHIEF PATRON',
      name: 'Mr. M. M. Singh',
      designation: 'Chairman',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'MS',
      image: '/faculty/msi.png'
    },
    {
      role: 'PATRON',
      name: 'Mrs. Nitu Singh',
      designation: 'Managing Director',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'NS',
      image: '/faculty/managing_director.jpg'
    },
    {
      role: 'CO-PATRON',
      name: 'Dr. Jyotirmayee Dalei',
      designation: 'Director',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'JD',
      image: '/faculty/director_jyotirmayee_dalei.jpg'
    },
    {
      role: 'CONVENOR',
      name: 'Dr. Atif Hussain',
      designation: 'Assistant Professor, Department of Civil Engineering',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'AH',
      image: '/faculty/Dr. Atif Hussain.jpeg'
    }
  ];

  const coConvenors = [
    {
      name: 'Mr. Nilanjan Manna',
      role: 'Faculty Member',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'NM',
      image: ''
    },
    {
      name: 'Dr. Rajan Kumar',
      role: 'Faculty Member',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'RK',
      image: ''
    },
    {
      name: 'Mr. Deepansh Yadav',
      role: 'Faculty Member',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'DY',
      image: ''
    },
    {
      name: 'Md. Farrukh',
      role: 'Faculty Member',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'MF',
      image: ''
    },
    {
      name: 'Dr. Gautam',
      role: 'Faculty Member',
      institution: 'Netaji Subhas Institute of Technology (NSIT)',
      initials: 'DG',
      image: ''
    }
  ];

  const advisoryCommittee = [
    {
      name: 'Dr. Kailash Chandra Ray',
      designation: 'Associate Professor, Electrical Engineering',
      institution: 'IIT Patna',
      initials: 'KR',
      image: ''
    },
    {
      name: 'Dr. Raju Halder',
      designation: 'Associate Professor, Computer Science and Engineering',
      institution: 'IIT Patna',
      initials: 'RH',
      image: ''
    },
    {
      name: 'Dr. Akhilendra Singh',
      designation: 'Associate Professor, Mechanical Engineering',
      institution: 'IIT Patna',
      initials: 'AS',
      image: ''
    },
    {
      name: 'Dr. Debashisha Jena',
      designation: 'Professor, Electrical and Electronics Engineering',
      institution: 'NIT Surathkal',
      initials: 'DJ',
      image: ''
    },
    {
      name: 'Dr. Yatendra Kumar Singh',
      designation: 'Associate Professor, Electrical Engineering',
      institution: 'IIT Patna',
      initials: 'YS',
      image: ''
    },
    {
      name: 'Mr. Gopal Krishna',
      designation: 'Assistant Professor, Computer Science Engineering (AI & Data Science)',
      institution: 'GEC Munger',
      initials: 'GK',
      image: ''
    },
    {
      name: 'Mr. Chandan Kumar Sharma',
      designation: 'Assistant Professor, Civil Engineering',
      institution: 'GEC Bhojpur',
      initials: 'CS',
      image: ''
    }
  ];

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Hero Banner Card */}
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
            CONFERENCE GOVERNANCE
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Organising Structure & Committees
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted, #475569)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Distinguished leadership and academic advisory committee for the 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027).
          </p>
        </div>

        {/* Section 1 — Organising Structure (4 Large Portrait Cards) */}
        <div style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.75rem', textAlign: 'center' }}>
            Organising Structure
          </h2>

          <div className="row g-4">
            {structureCards.map((card, idx) => (
              <div key={idx} className="col-lg-3 col-md-6">
                <div style={{ 
                  background: 'var(--surface, #FFFFFF)', 
                  border: '1px solid var(--border, #E2E8F0)', 
                  borderRadius: '16px', 
                  padding: '2rem 1.5rem', 
                  textAlign: 'center', 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.03)' 
                }}>
                  <div style={{ width: '76px', height: '76px', borderRadius: '50%', margin: '0 auto 1.25rem auto', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#0B1F3A', flexShrink: 0 }}>
                    {card.image ? (
                      <Image 
                        src={card.image} 
                        alt={card.name} 
                        fill 
                        style={{ objectFit: 'cover', objectPosition: 'top' }} 
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 700, fontSize: '1.2rem', fontFamily: '"Playfair Display", Georgia, serif' }}>
                        {card.initials}
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#D97706', textTransform: 'uppercase', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>
                    {card.role}
                  </div>

                  <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.3rem' }}>
                    {card.name}
                  </h3>

                  <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text, #0F172A)', marginBottom: '0.2rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {card.designation}
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif', margin: 0 }}>
                    {card.institution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2 — Co-Convenors (5-Column Horizontal Light-Blue Cards) */}
        <div style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1.75rem', textAlign: 'center' }}>
            Co-Convenors
          </h2>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', 
            gap: '16px' 
          }} className="co-convenors-grid">
            {coConvenors.map((person, idx) => (
              <div key={idx} style={{ 
                background: 'var(--co-convenor-bg, #EEF7FF)', 
                border: '1.5px solid var(--co-convenor-border, #93C5FD)', 
                borderRadius: '16px', 
                padding: '16px 18px', 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                height: '100%',
                minWidth: 0
              }}>
                <div style={{ width: '44px', height: '44px', borderRadius: '50%', overflow: 'hidden', border: '1.5px solid #F59E0B', position: 'relative', background: '#0B1F3A', flexShrink: 0 }}>
                  {person.image ? (
                    <Image 
                      src={person.image} 
                      alt={person.name} 
                      fill 
                      style={{ objectFit: 'cover', objectPosition: 'top' }} 
                      onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                    />
                  ) : (
                    <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 700, fontSize: '0.85rem', fontFamily: '"Playfair Display", Georgia, serif' }}>
                      {person.initials}
                    </div>
                  )}
                </div>

                <div style={{ minWidth: 0, flex: 1, textAlign: 'left' }}>
                  <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: '0 0 0.15rem 0', wordBreak: 'normal', overflowWrap: 'break-word' }}>
                    {person.name}
                  </h4>
                  <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#1D4ED8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '0.15rem' }}>
                    {person.role}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.35, wordBreak: 'normal', overflowWrap: 'break-word' }}>
                    {person.institution}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <style jsx>{`
            @media (max-width: 1300px) {
              .co-convenors-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
              }
            }
            @media (max-width: 850px) {
              .co-convenors-grid {
                grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
              }
            }
          `}</style>
        </div>

        {/* Section 3 — Advisory Committee (Redesigned 3-Column Card Grid) */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.4rem' }}>
              Advisory Committee
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted, #475569)', margin: 0 }}>
              Subject-matter authorities and academic advisors contributing peer guidance.
            </p>
          </div>

          <div className="row g-4">
            {advisoryCommittee.map((advisor, idx) => (
              <div key={idx} className="col-lg-4 col-md-6">
                <div style={{ 
                  background: 'var(--surface, #FFFFFF)', 
                  border: '1px solid var(--border, #E2E8F0)', 
                  borderTop: '4px solid #F59E0B',
                  borderRadius: '16px', 
                  padding: '2rem', 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  justifyContent: 'space-between',
                  boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease'
                }}>
                  <div>
                    {/* Top Row: Pill & Optional Avatar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
                      <span style={{ 
                        display: 'inline-block',
                        background: 'var(--surface-alt, #F1F5F9)', 
                        color: '#D97706', 
                        border: '1px solid var(--border, #E2E8F0)', 
                        padding: '0.2rem 0.75rem', 
                        borderRadius: '50px', 
                        fontSize: '0.7rem', 
                        fontWeight: 800, 
                        fontFamily: '"Plus Jakarta Sans", sans-serif',
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase'
                      }}>
                        ADVISORY BOARD
                      </span>

                      {advisor.image && (
                        <div style={{ width: '40px', height: '40px', borderRadius: '50%', overflow: 'hidden', border: '1.5px solid #F59E0B', position: 'relative', background: '#0B1F3A', flexShrink: 0 }}>
                          <Image src={advisor.image} alt={advisor.name} fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
                        </div>
                      )}
                    </div>

                    {/* Member Name in Bold Display Serif */}
                    <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.5rem', lineHeight: 1.25 }}>
                      {advisor.name}
                    </h3>

                    {/* Designation & Department in Editorial Serif */}
                    <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', marginBottom: '1.5rem', lineHeight: 1.55 }}>
                      {advisor.designation}
                    </div>
                  </div>

                  {/* Bottom Institution Badge / Pill */}
                  <div>
                    <span style={{ 
                      display: 'inline-block',
                      backgroundColor: 'rgba(37, 99, 235, 0.08)', 
                      color: '#2563EB', 
                      border: '1px solid rgba(37, 99, 235, 0.2)', 
                      padding: '0.35rem 0.85rem', 
                      borderRadius: '50px', 
                      fontSize: '0.8rem', 
                      fontWeight: 700, 
                      fontFamily: '"Plus Jakarta Sans", sans-serif' 
                    }}>
                      {advisor.institution}
                    </span>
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
