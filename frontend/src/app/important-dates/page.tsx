'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Clock, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';

export default function ImportantDatesPage() {
  const scheduleItems = [
    {
      phase: 'PHASE 01',
      title: 'Call for Papers Announcement',
      subtitle: 'Announcement of Call for Papers across Tracks T1–T8 with manuscript guidelines.',
      dateText: '5 January 2027',
      targetText: 'Target: 05 Jan 2027',
      link: '/call-for-papers',
      linkLabel: 'View CFP',
      isDeadline: false,
      isConference: false
    },
    {
      phase: 'PHASE 02',
      title: 'Full Paper Submission Deadline',
      subtitle: 'Last date to submit full original manuscripts across all 8 conference tracks.',
      dateText: '30 March 2027',
      targetText: 'Target: 30 Mar 2027',
      link: '/papers/submit',
      linkLabel: 'Submit Paper',
      isDeadline: true,
      isConference: false
    },
    {
      phase: 'PHASE 03',
      title: 'Acceptance Notification',
      subtitle: 'Peer-review results and formal paper acceptance notifications issued to authors.',
      dateText: '31 May 2027',
      targetText: 'Target: 31 May 2027',
      link: '/track-guidelines',
      linkLabel: 'Track Guidelines',
      isDeadline: false,
      isConference: false
    },
    {
      phase: 'PHASE 04',
      title: 'Camera-Ready Submission',
      subtitle: 'Deadline for submitting final revised manuscripts with copyright clearance forms.',
      dateText: '20 June 2027',
      targetText: 'Target: 20 Jun 2027',
      link: 'http://localhost:3000/participant/login/',
      linkLabel: 'Submission Portal',
      isDeadline: false,
      isConference: false
    },
    {
      phase: 'PHASE 05',
      title: 'Early Registration Deadline',
      subtitle: 'Avail discounted registration fee tiers for Academicians, Scholars & Students.',
      dateText: '20 June 2027',
      targetText: 'Target: 20 Jun 2027',
      link: '/fees',
      linkLabel: 'View Fee Tiers',
      isDeadline: true,
      isConference: false
    },
    {
      phase: 'PHASE 06',
      title: 'Final Registration Deadline',
      subtitle: 'Final date for delegate registration to confirm attendance and certificates.',
      dateText: '10 July 2027',
      targetText: 'Target: 10 Jul 2027',
      link: 'http://localhost:3000/participant/signup/',
      linkLabel: 'Register Now',
      isDeadline: false,
      isConference: false
    },
    {
      phase: 'PHASE 07',
      title: 'Conference Dates (Physical Mode)',
      subtitle: 'Inaugural Ceremony, Keynote Addresses & Technical Tracks at NSIT Campus, Bihta, Patna.',
      dateText: '23 - 24 July 2027',
      targetText: 'Target: 23 Jul 2027',
      link: 'http://localhost:3000/participant/signup/',
      linkLabel: 'Register for Conference',
      isDeadline: false,
      isConference: true
    }
  ];

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom">
        
        {/* Page Hero Banner */}
        <div style={{ 
          background: 'var(--surface, #FFFFFF)', 
          border: '1px solid var(--border, #E2E8F0)', 
          borderRadius: '24px', 
          padding: '3rem 2.5rem', 
          marginBottom: '3rem', 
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
            CONFERENCE CALENDAR & OFFICIAL TIMELINE
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Important Dates & Milestones
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted, #475569)', maxWidth: '800px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Official timeline sanctioned by the organising committee. All homepage countdowns and registration gateways synchronize with these dates.
          </p>
        </div>

        {/* Official Conference Timeline Container Card */}
        <div style={{ 
          background: 'var(--surface, #FFFFFF)', 
          border: '1px solid var(--border, #E2E8F0)', 
          borderRadius: '24px', 
          padding: '2.5rem', 
          marginBottom: '3rem', 
          boxShadow: '0 4px 25px rgba(0,0,0,0.03)' 
        }}>
          
          {/* Card Header Bar */}
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center', 
            flexWrap: 'wrap', 
            gap: '1rem', 
            paddingBottom: '1.75rem', 
            borderBottom: '1px solid var(--border, #E2E8F0)', 
            marginBottom: '2.5rem' 
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.875rem' }}>
              <div style={{ 
                width: '42px', 
                height: '42px', 
                borderRadius: '12px', 
                background: 'rgba(245, 158, 11, 0.15)', 
                color: '#D97706', 
                display: 'flex', 
                alignItems: 'center', 
                justifyContent: 'center',
                flexShrink: 0 
              }}>
                <Clock size={22} />
              </div>
              <div>
                <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                  Official Conference Timeline
                </h2>
                <div style={{ fontSize: '0.85rem', color: 'var(--muted, #475569)', fontFamily: '"Newsreader", Georgia, serif' }}>
                  key academic & registration milestones
                </div>
              </div>
            </div>

            <div style={{ 
              background: 'var(--surface-alt, #F8FAFC)', 
              border: '1px solid var(--border, #E2E8F0)', 
              padding: '0.5rem 1.1rem', 
              borderRadius: '50px', 
              fontSize: '0.8rem', 
              fontWeight: 700, 
              color: 'var(--navy-900, #0B1F3A)', 
              fontFamily: '"Plus Jakarta Sans", sans-serif' 
            }}>
              Countdown Target: Conference Dates (Physical Mode) (23 - 24 July 2027)
            </div>
          </div>

          {/* Vertical Timeline With 7 Numbered Phase Cards */}
          <div style={{ position: 'relative', paddingLeft: '2.5rem' }}>
            
            {/* Vertical connector line */}
            <div style={{ 
              position: 'absolute', 
              left: '11px', 
              top: '1.5rem', 
              bottom: '1.5rem', 
              width: '2px', 
              backgroundColor: 'var(--border, #E2E8F0)' 
            }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.75rem' }}>
              {scheduleItems.map((item, index) => {
                const stepNum = String(index + 1).padStart(2, '0');
                const isGold = item.isConference;

                return (
                  <div key={index} style={{ position: 'relative' }}>
                    
                    {/* Numbered Circular Badge Node */}
                    <div style={{ 
                      position: 'absolute', 
                      left: '-2.5rem', 
                      top: '1.5rem', 
                      width: '24px', 
                      height: '24px', 
                      borderRadius: '50%', 
                      backgroundColor: isGold ? '#F59E0B' : '#0B1F3A', 
                      color: isGold ? '#0F172A' : '#FFFFFF', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center', 
                      fontSize: '0.75rem', 
                      fontWeight: 800, 
                      fontFamily: '"Plus Jakarta Sans", sans-serif',
                      boxShadow: '0 0 0 4px var(--surface, #FFFFFF)',
                      zIndex: 2
                    }}>
                      {isGold ? <Calendar size={12} /> : stepNum}
                    </div>

                    {/* Milestone Horizontal Card */}
                    <div style={{ 
                      background: isGold ? 'rgba(245, 158, 11, 0.03)' : 'var(--surface-alt, #F8FAFC)', 
                      border: isGold ? '1.5px solid #F59E0B' : '1px solid var(--border, #E2E8F0)', 
                      borderRadius: '16px', 
                      padding: '1.5rem 1.75rem', 
                      display: 'flex', 
                      justifyContent: 'space-between', 
                      alignItems: 'center', 
                      flexWrap: 'wrap', 
                      gap: '1.5rem',
                      boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                      transition: 'transform 0.2s ease'
                    }}>
                      
                      {/* Left Side: Phase Pill, Title & Subtitle */}
                      <div style={{ flex: '1 1 350px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                          <span style={{ 
                            fontSize: '0.7rem', 
                            fontWeight: 800, 
                            color: isGold ? '#D97706' : '#2563EB', 
                            textTransform: 'uppercase', 
                            letterSpacing: '0.06em', 
                            fontFamily: '"Plus Jakarta Sans", sans-serif' 
                          }}>
                            {item.phase}
                          </span>

                          {item.isDeadline && (
                            <span style={{ 
                              backgroundColor: 'rgba(239, 68, 68, 0.1)', 
                              color: '#DC2626', 
                              padding: '0.1rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.675rem', 
                              fontWeight: 800, 
                              fontFamily: '"Plus Jakarta Sans", sans-serif' 
                            }}>
                              KEY DEADLINE
                            </span>
                          )}

                          {item.isConference && (
                            <span style={{ 
                              backgroundColor: 'rgba(245, 158, 11, 0.2)', 
                              color: '#B45309', 
                              padding: '0.1rem 0.5rem', 
                              borderRadius: '4px', 
                              fontSize: '0.675rem', 
                              fontWeight: 800, 
                              fontFamily: '"Plus Jakarta Sans", sans-serif' 
                            }}>
                              MAIN DURATION TARGET
                            </span>
                          )}
                        </div>

                        <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.25rem' }}>
                          {item.title}
                        </h3>

                        <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', margin: 0, lineHeight: 1.5 }}>
                          {item.subtitle}
                        </p>
                      </div>

                      {/* Right Side: Date, Target line & Action Button */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <div style={{ textAlign: 'right' }}>
                          <div className="tabular-nums" style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.25rem', fontWeight: 700, color: isGold ? '#D97706' : 'var(--navy-900, #0B1F3A)' }}>
                            {item.dateText}
                          </div>
                          <div className="tabular-nums" style={{ fontSize: '0.775rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600 }}>
                            {item.targetText}
                          </div>
                        </div>

                        <Link
                          href={item.link}
                          style={{
                            backgroundColor: isGold ? '#F59E0B' : 'var(--surface, #FFFFFF)',
                            color: isGold ? '#0F172A' : 'var(--navy-900, #0B1F3A)',
                            border: isGold ? 'none' : '1px solid var(--border, #E2E8F0)',
                            padding: '0.6rem 1.25rem',
                            borderRadius: '50px',
                            fontWeight: 700,
                            fontSize: '0.825rem',
                            textDecoration: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.4rem',
                            fontFamily: '"Plus Jakarta Sans", sans-serif',
                            boxShadow: isGold ? '0 4px 15px rgba(245, 158, 11, 0.3)' : '0 2px 8px rgba(0,0,0,0.02)',
                            whiteSpace: 'nowrap'
                          }}
                        >
                          <span>{item.linkLabel}</span>
                          <ArrowRight size={14} />
                        </Link>
                      </div>

                    </div>

                  </div>
                );
              })}
            </div>

          </div>

          {/* Bottom Provisional Notice Note */}
          <div style={{ 
            marginTop: '2.5rem', 
            paddingTop: '1.5rem', 
            borderTop: '1px solid var(--border, #E2E8F0)', 
            fontSize: '0.8rem', 
            color: 'var(--muted, #475569)', 
            fontFamily: '"Newsreader", Georgia, serif', 
            lineHeight: 1.6,
            fontStyle: 'italic'
          }}>
            *Dates are tentative & provisional; subject to institutional and publisher approval. Any updates or extensions sanctioned by the organising committee will be published on this portal and automatically synchronize with all countdowns and registration tiers.
          </div>

        </div>

        {/* Ready to submit or register? Action Bar */}
        <div style={{ 
          background: 'linear-gradient(135deg, #0B1F3A 0%, #101D30 100%)', 
          border: '1.5px solid rgba(245, 158, 11, 0.4)', 
          borderRadius: '20px', 
          padding: '2.25rem 2.5rem', 
          color: '#FFFFFF', 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center', 
          flexWrap: 'wrap', 
          gap: '1.5rem',
          boxShadow: '0 8px 25px rgba(11, 31, 58, 0.25)' 
        }}>
          <div>
            <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.25rem', color: '#FFFFFF' }}>
              Ready to submit or register?
            </h3>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1rem', color: '#FCD34D', margin: 0, fontStyle: 'italic' }}>
              Avail early registration discounts before deadlines close.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link
              href="/call-for-papers"
              style={{
                backgroundColor: 'transparent',
                color: '#FFFFFF',
                border: '1.5px solid rgba(255, 255, 255, 0.3)',
                padding: '0.75rem 1.5rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif'
              }}
            >
              <span>CALL FOR PAPERS</span>
              <ArrowRight size={15} />
            </Link>

            <a
              href="http://localhost:3000/participant/signup/"
              style={{
                backgroundColor: '#F59E0B',
                color: '#0F172A',
                padding: '0.75rem 1.75rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                textDecoration: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.4rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)'
              }}
            >
              <span>REGISTER NOW</span>
              <ArrowRight size={15} />
            </a>
          </div>
        </div>

      </div>
    </div>
  );
}
