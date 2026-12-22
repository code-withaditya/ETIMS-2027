'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { CmsService } from '@/services/cms.service';
import {
  CommitteesConfig,
  DEFAULT_COMMITTEES_CONFIG,
  mergeCommitteesConfig,
} from '@/data/committeesData';
import { getInitials } from '@/utils/imageCompress';

export default function CommitteesPage() {
  const [committees, setCommittees] = useState<CommitteesConfig>(DEFAULT_COMMITTEES_CONFIG);

  useEffect(() => {
    CmsService.fetchPublicSettings()
      .then(({ settings }) => {
        if (settings?.committees_config) {
          setCommittees(mergeCommitteesConfig(settings.committees_config));
        }
      })
      .catch(() => {});
  }, []);

  const structureCards = committees.structure;
  const coConvenors = committees.coConvenors;
  const advisoryCommittee = committees.advisory;
  const volunteerMembers = committees.volunteerMembers;

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        
        {/* Hero Banner Card */}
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
            CONFERENCE GOVERNANCE
          </div>
          
          <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: 'clamp(2.5rem, 4vw, 3.5rem)', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.75rem', letterSpacing: '-0.02em' }}>
            Organising Structure & Committees
          </h1>
          
          <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.2rem', color: 'var(--muted)', maxWidth: '850px', margin: '0 auto', fontStyle: 'italic', lineHeight: 1.5 }}>
            Distinguished leadership and academic advisory committee for the 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027).
          </p>
        </div>

        {/* Section 1 — Organising Structure (4 Large Portrait Cards) */}
        <div style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '1.75rem', textAlign: 'center' }}>
            Organising Structure
          </h2>

          <div className="row g-4">
            {structureCards.map((card, idx) => (
              <div key={idx} className="col-lg-3 col-md-6">
                <div className="live-card" style={{ 
                  borderRadius: '16px', 
                  padding: '2rem 1.5rem', 
                  textAlign: 'center', 
                  height: '100%', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  alignItems: 'center',
                }}>
                  <div
                    style={{
                      width: card.name === 'Mrs. Nitu Singh' ? '132px' : '112px',
                      height: card.name === 'Mrs. Nitu Singh' ? '132px' : '112px',
                      borderRadius: '50%',
                      margin: '0 auto 1.25rem auto',
                      overflow: 'hidden',
                      border: card.name === 'Mrs. Nitu Singh' ? '3px solid var(--gold-bright)' : '2.5px solid var(--gold-bright)',
                      position: 'relative',
                      background: 'var(--surface-alt)',
                      flexShrink: 0,
                      boxShadow: '0 6px 18px rgba(122, 31, 61, 0.14)',
                    }}
                  >
                    {card.image ? (
                      <Image
                        src={card.image}
                        alt={card.name}
                        fill
                        sizes="140px"
                        quality={95}
                        style={{ objectFit: 'cover', objectPosition: 'center top' }}
                        onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                      />
                    ) : (
                      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 700, fontSize: '1.2rem', fontFamily: '"Playfair Display", Georgia, serif' }}>
                        {card.initials}
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.4rem', fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>
                    {card.role}
                  </div>

                  <h3 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.3rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.3rem' }}>
                    {card.name}
                  </h3>

                  <div style={{ fontSize: '0.825rem', fontWeight: 600, color: 'var(--text)', marginBottom: '0.2rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    {card.designation}
                  </div>

                  <p style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif', margin: 0 }}>
                    {card.institution}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 2 — Co-Convenors (5-Column Horizontal Light-Blue Cards) */}
        <div style={{ marginBottom: '4rem' }}>
          <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '1.75rem', textAlign: 'center' }}>
            Co-Convenors
          </h2>

          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', 
            gap: '16px' 
          }} className="co-convenors-grid">
            {coConvenors.map((person, idx) => (
              <div key={idx} className="live-card" style={{ 
                background: 'var(--co-convenor-bg)', 
                border: '1.5px solid var(--co-convenor-border)', 
                borderRadius: '16px', 
                padding: '18px 14px', 
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                textAlign: 'center',
                gap: '12px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.02)',
                height: '100%',
                minWidth: 0
              }}>
                <div style={{ width: '88px', height: '88px', borderRadius: '50%', overflow: 'hidden', border: '2.5px solid var(--gold-bright)', position: 'relative', background: 'var(--surface-alt)', flexShrink: 0, boxShadow: '0 4px 12px rgba(122, 31, 61, 0.12)' }}>
                  <Image
                    src={person.image}
                    alt={person.name}
                    fill
                    sizes="96px"
                    quality={92}
                    style={{ objectFit: 'cover', objectPosition: 'center 20%' }}
                  />
                </div>

                <div style={{ minWidth: 0, width: '100%', textAlign: 'center' }}>
                  <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '0.95rem', fontWeight: 700, color: 'var(--burgundy)', margin: '0 0 0.2rem 0', wordBreak: 'normal', overflowWrap: 'break-word' }}>
                    {person.name}
                  </h4>
                  <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#1D4ED8', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '0.2rem' }}>
                    {person.role}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif', lineHeight: 1.35, wordBreak: 'normal', overflowWrap: 'break-word' }}>
                    {person.institution}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <style jsx>{`
            @media (max-width: 1100px) {
              .co-convenors-grid {
                grid-template-columns: repeat(3, minmax(0, 1fr)) !important;
              }
            }
            @media (max-width: 680px) {
              .co-convenors-grid {
                grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
              }
            }
            @media (max-width: 440px) {
              .co-convenors-grid {
                grid-template-columns: repeat(1, minmax(0, 1fr)) !important;
              }
            }
          `}</style>
        </div>

        {/* Section 3 — Advisory Committee (Redesigned 3-Column Card Grid) */}
        <div>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.4rem' }}>
              Advisory Committee
            </h2>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', margin: 0 }}>
              Subject-matter authorities and academic advisors contributing peer guidance.
            </p>
          </div>

          <div className="row g-4">
            {advisoryCommittee.map((advisor, idx) => (
              <div key={idx} className="col-lg-4 col-md-6">
                <div style={{ 
                  background: 'var(--surface)', 
                  border: '1px solid var(--border)', 
                  borderTop: '4px solid var(--gold-bright)',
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
                        background: 'var(--surface-alt)', 
                        color: 'var(--accent-gold)', 
                        border: '1px solid var(--border)', 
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

                      {advisor.image ? (
                        <div style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--gold-bright)', position: 'relative', background: 'var(--brand-rose-soft)', flexShrink: 0, boxShadow: '0 4px 12px rgba(122, 31, 61, 0.14)' }}>
                          <img src={advisor.image} alt={advisor.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                        </div>
                      ) : (
                        <div style={{ width: '48px', height: '48px', borderRadius: '50%', border: '1.5px solid var(--gold-bright)', background: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '0.9rem', flexShrink: 0 }}>
                          {advisor.initials || getInitials(advisor.name)}
                        </div>
                      )}
                    </div>

                    {/* Member Name in Bold Display Serif */}
                    <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.5rem', lineHeight: 1.25 }}>
                      {advisor.name}
                    </h3>

                    {/* Designation & Department in Editorial Serif */}
                    <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted)', marginBottom: '1.5rem', lineHeight: 1.55 }}>
                      {advisor.designation}
                    </div>
                  </div>

                  {/* Bottom Institution Badge / Pill */}
                  <div>
                    <span style={{ 
                      display: 'inline-block',
                      backgroundColor: 'var(--info-blue-soft)', 
                      color: 'var(--info-blue)', 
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

        {/* Section 4 — Student Volunteer Corps & Coordinators (Admin Managed) */}
        {volunteerMembers.length > 0 && (
          <div style={{ marginTop: '4rem' }}>
            <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
              <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.4rem' }}>
                Student Volunteer Corps &amp; Coordinators
              </h2>
              <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '1.05rem', color: 'var(--muted)', margin: 0 }}>
                Faculty and student coordinators supporting technical sessions, hospitality, and registration.
              </p>
            </div>
            <div className="row g-3">
              {volunteerMembers.map((vm, idx) => (
                <div key={vm.id || idx} className="col-lg-3 col-md-4 col-sm-6">
                  <div className="live-card" style={{ borderRadius: '14px', padding: '1.25rem', textAlign: 'center', height: '100%' }}>
                    <div style={{ width: '64px', height: '64px', borderRadius: '50%', margin: '0 auto 0.75rem auto', overflow: 'hidden', border: '2px solid var(--gold-bright)', background: 'var(--brand-rose-soft)', color: 'var(--burgundy)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1rem' }}>
                      {vm.image ? (
                        <img src={vm.image} alt={vm.name} style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center top' }} />
                      ) : (
                        <span>{vm.initials || getInitials(vm.name)}</span>
                      )}
                    </div>
                    <div style={{ fontSize: '0.68rem', fontWeight: 800, color: 'var(--accent-gold)', textTransform: 'uppercase', marginBottom: '0.2rem' }}>{vm.role}</div>
                    <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: '1rem', color: 'var(--burgundy)', marginBottom: '0.15rem' }}>{vm.name}</div>
                    {vm.designation && <div style={{ fontSize: '0.78rem', color: 'var(--text)', marginBottom: '0.15rem' }}>{vm.designation}</div>}
                    <div style={{ fontSize: '0.74rem', color: 'var(--muted)' }}>{vm.institution}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
