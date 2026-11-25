'use client';

import React, { useState } from 'react';
import { Search, Shield, UserCheck, Users } from 'lucide-react';
import { BROCHURE_DATA, CommitteeMember } from '@/data/brochureData';

export default function CommitteesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'patron' | 'convenor' | 'advisory'>('all');

  const { patrons, convenors, advisory, volunteerTeams } = BROCHURE_DATA.committees;

  const matchesSearch = (member: CommitteeMember) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    return (
      member.name.toLowerCase().includes(term) ||
      member.role.toLowerCase().includes(term) ||
      member.designation.toLowerCase().includes(term) ||
      member.affiliation.toLowerCase().includes(term)
    );
  };

  const filteredPatrons = patrons.filter(matchesSearch);
  const filteredConvenors = convenors.filter(matchesSearch);
  const filteredAdvisory = advisory.filter(matchesSearch);

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3.5rem' }}>
          <div className="badge-pill">Directory</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Organising & Advisory Committees
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', maxWidth: '750px', margin: '0 auto' }}>
            Academic leadership, advisory councils, and volunteer coordinators overseeing ETIMS 2027.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div style={{ maxWidth: '650px', margin: '0 auto 3rem auto', display: 'flex', flexDirection: 'column', gap: '0.875rem' }}>
          <div style={{ position: 'relative' }}>
            <Search size={18} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
            <input
              type="text"
              placeholder="Search committee member by name, role, or institution..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="form-control-custom"
              style={{ paddingLeft: '2.75rem', borderRadius: 'var(--radius-pill)' }}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            {(['all', 'patron', 'convenor', 'advisory'] as const).map(tab => (
              <button
                key={tab}
                type="button"
                onClick={() => setSelectedFilter(tab)}
                style={{
                  padding: '0.35rem 0.95rem',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  border: '1px solid var(--border)',
                  backgroundColor: selectedFilter === tab ? 'var(--blue-600)' : 'var(--surface)',
                  color: selectedFilter === tab ? '#FFFFFF' : 'var(--text)',
                  cursor: 'pointer',
                  transition: 'all 0.15s ease'
                }}
              >
                {tab === 'all' && 'All Committees'}
                {tab === 'patron' && 'Patrons'}
                {tab === 'convenor' && 'Convenors'}
                {tab === 'advisory' && 'Advisory Committee'}
              </button>
            ))}
          </div>
        </div>

        {/* Section 1: Chief Patron, Patron & Co-Patron */}
        {(selectedFilter === 'all' || selectedFilter === 'patron') && filteredPatrons.length > 0 && (
          <div style={{ marginBottom: '4rem' }}>
            <div style={{ borderLeft: '4px solid var(--blue-600)', paddingLeft: '1rem', marginBottom: '1.75rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                Chief Patron, Patron & Co-Patron
              </h2>
            </div>

            <div className="row g-4 justify-content-center">
              {filteredPatrons.map((patron, idx) => (
                <div key={idx} className="col-lg-4 col-md-6">
                  <div className="card-academic" style={{ textAlign: 'center', height: '100%', padding: '2rem' }}>
                    {/* Fixed-ratio avatar with authentic initials */}
                    <div
                      style={{
                        width: '72px',
                        height: '72px',
                        borderRadius: '50%',
                        background: 'linear-gradient(135deg, #1D4ED8 0%, #0B1F3A 100%)',
                        color: '#FFFFFF',
                        fontFamily: 'var(--font-heading)',
                        fontWeight: 800,
                        fontSize: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 1.25rem auto',
                        boxShadow: '0 4px 12px rgba(29, 78, 216, 0.25)'
                      }}
                    >
                      {patron.initials}
                    </div>

                    <div style={{ marginBottom: '0.625rem' }}>
                      <span className="badge-pill badge-amber" style={{ margin: 0, fontSize: '0.75rem' }}>
                        {patron.role}
                      </span>
                    </div>

                    <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>
                      {patron.name}
                    </h3>
                    <div style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--muted)', marginBottom: '0.5rem' }}>
                      {patron.designation}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 600 }}>
                      {patron.affiliation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 2: Convenor & Co-Convenors */}
        {(selectedFilter === 'all' || selectedFilter === 'convenor') && filteredConvenors.length > 0 && (
          <div style={{ marginBottom: '4rem' }}>
            <div style={{ borderLeft: '4px solid var(--blue-600)', paddingLeft: '1rem', marginBottom: '1.75rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                Convenor & Co-Convenors
              </h2>
            </div>

            <div className="row g-4">
              {filteredConvenors.map((conv, idx) => (
                <div key={idx} className="col-lg-4 col-md-6">
                  <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1rem' }}>
                      <div
                        style={{
                          width: '54px',
                          height: '54px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #2563EB 0%, #1E40AF 100%)',
                          color: '#FFFFFF',
                          fontFamily: 'var(--font-heading)',
                          fontWeight: 700,
                          fontSize: '1rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {conv.initials}
                      </div>
                      <div>
                        <span className="badge-pill" style={{ margin: '0 0 0.35rem 0', fontSize: '0.7rem', padding: '0.2rem 0.65rem' }}>
                          {conv.role}
                        </span>
                        <h4 style={{ fontSize: '1.05rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                          {conv.name}
                        </h4>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.85rem', color: 'var(--muted)', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                      {conv.designation}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 600 }}>
                      {conv.affiliation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 3: Advisory Committee */}
        {(selectedFilter === 'all' || selectedFilter === 'advisory') && filteredAdvisory.length > 0 && (
          <div style={{ marginBottom: '4rem' }}>
            <div style={{ borderLeft: '4px solid var(--blue-600)', paddingLeft: '1rem', marginBottom: '1.75rem' }}>
              <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)' }}>
                National Advisory Committee
              </h2>
            </div>

            <div className="row g-4">
              {filteredAdvisory.map((adv, idx) => (
                <div key={idx} className="col-lg-4 col-md-6">
                  <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.85rem' }}>
                      <div
                        style={{
                          width: '46px',
                          height: '46px',
                          borderRadius: '50%',
                          backgroundColor: 'var(--surface-alt)',
                          border: '1px solid var(--border)',
                          color: 'var(--navy-900)',
                          fontFamily: 'var(--font-heading)',
                          fontWeight: 700,
                          fontSize: '0.9375rem',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0
                        }}
                      >
                        {adv.initials}
                      </div>
                      <div>
                        <span style={{ fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--blue-600)', fontWeight: 700, display: 'block' }}>
                          EXPERT ADVISOR
                        </span>
                        <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                          {adv.name}
                        </h4>
                      </div>
                    </div>

                    <div style={{ fontSize: '0.8125rem', color: 'var(--muted)', marginBottom: '0.35rem', lineHeight: 1.4 }}>
                      {adv.designation}
                    </div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 600 }}>
                      {adv.affiliation}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Section 4: Student Volunteer Teams */}
        <div style={{ marginTop: '2rem' }}>
          <div
            style={{
              backgroundColor: '#F1F5F9',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-xl)',
              padding: '2.5rem'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', marginBottom: '1.5rem' }}>
              <div className="icon-tile icon-tile-green">
                <Users size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Student Volunteer Teams
                </h3>
                <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                  Volunteers from across departments coordinating on-ground delegate operations.
                </span>
              </div>
            </div>

            <div className="row g-3">
              {volunteerTeams.map((team, idx) => (
                <div key={idx} className="col-md-6 col-lg-4">
                  <div
                    style={{
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      padding: '0.85rem 1rem',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.5rem',
                      boxShadow: 'var(--shadow-sm)'
                    }}
                  >
                    <span style={{ width: '7px', height: '7px', borderRadius: '50%', backgroundColor: 'var(--blue-600)', flexShrink: 0 }} />
                    <span style={{ fontSize: '0.875rem', fontWeight: 600, color: 'var(--navy-900)' }}>
                      {team.team}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
