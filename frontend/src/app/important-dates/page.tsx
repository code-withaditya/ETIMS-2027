'use client';

import React from 'react';
import Link from 'next/link';
import { Calendar, Download, Clock, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BROCHURE_DATA, Milestone } from '@/data/brochureData';
import { generateSingleMilestoneIcs, generateAllMilestonesIcs, downloadIcs } from '@/utils/ics';
import { useCountdown } from '@/hooks/useCountdown';

export default function ImportantDatesPage() {
  const milestones = BROCHURE_DATA.milestones;

  // Next milestone countdown (full paper submission: 30 March 2027)
  const nextMilestone = milestones[1];
  const { formatted } = useCountdown(nextMilestone.isoDate);

  const handleExportAll = () => {
    const ics = generateAllMilestonesIcs(milestones);
    downloadIcs('ETIMS-2027-Milestones', ics);
  };

  const handleExportSingle = (m: Milestone) => {
    const ics = generateSingleMilestoneIcs(m);
    downloadIcs(`ETIMS27-${m.id}`, ics);
  };

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-narrow">
        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
          <div className="badge-pill">Schedule & Milestones</div>
          <h1 style={{ color: 'var(--navy-900)', marginBottom: '0.75rem' }}>
            Important Dates & Milestones
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '1.05rem', margin: '0 auto 1.5rem auto' }}>
            All milestones remain provisional until Convenor sign-off.
          </p>

          <button
            type="button"
            onClick={handleExportAll}
            className="btn-primary"
            style={{ padding: '0.55rem 1.35rem', fontSize: '0.875rem' }}
          >
            <Download size={15} />
            <span>Export All Milestones (.ics)</span>
          </button>
        </div>

        {/* Live Next Milestone Countdown Card */}
        <div
          style={{
            backgroundColor: 'var(--navy-900)',
            color: '#FFFFFF',
            borderRadius: 'var(--radius-lg)',
            padding: '1.75rem',
            marginBottom: '3.5rem',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: 'var(--shadow-md)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: '1.25rem'
          }}
        >
          <div>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--amber-500)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              NEXT UPCOMING MILESTONE
            </span>
            <h3 style={{ fontSize: '1.25rem', color: '#FFFFFF', margin: '0.25rem 0 0.25rem 0' }}>
              {nextMilestone.title}
            </h3>
            <div style={{ fontSize: '0.875rem', color: '#94A3B8' }}>
              Target: {nextMilestone.dateFormatted}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.5rem', textAlign: 'center' }}>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--amber-500)' }}>
                {formatted.days}
              </div>
              <div style={{ fontSize: '0.625rem', color: '#94A3B8' }}>DAYS</div>
            </div>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 800, color: 'var(--blue-200)' }}>
                {formatted.hours}
              </div>
              <div style={{ fontSize: '0.625rem', color: '#94A3B8' }}>HRS</div>
            </div>
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.08)', padding: '0.5rem 0.75rem', borderRadius: '8px' }}>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: '1.25rem', fontWeight: 800, color: '#34D399' }}>
                {formatted.minutes}
              </div>
              <div style={{ fontSize: '0.625rem', color: '#94A3B8' }}>MIN</div>
            </div>
          </div>
        </div>

        {/* Vertical Timeline */}
        <div style={{ position: 'relative', paddingLeft: '2rem' }}>
          {/* Vertical connecting line */}
          <div
            style={{
              position: 'absolute',
              left: '7px',
              top: '10px',
              bottom: '10px',
              width: '2px',
              backgroundColor: 'var(--border)'
            }}
          />

          <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {milestones.map((milestone) => (
              <div key={milestone.id} style={{ position: 'relative' }}>
                {/* Node dot */}
                <div
                  style={{
                    position: 'absolute',
                    left: '-2rem',
                    top: '1.25rem',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    backgroundColor: milestone.isConference ? 'var(--amber-500)' : 'var(--blue-600)',
                    border: '3px solid var(--surface)',
                    boxShadow: '0 0 0 2px ' + (milestone.isConference ? 'var(--amber-500)' : 'var(--blue-600)')
                  }}
                />

                {/* Milestone card */}
                <div
                  className="card-academic"
                  style={{
                    borderLeft: milestone.isConference ? '4px solid var(--amber-500)' : '1px solid var(--border)',
                    padding: '1.5rem'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div>
                      <span
                        style={{
                          fontSize: '0.875rem',
                          fontWeight: 800,
                          color: milestone.isConference ? 'var(--amber-600)' : 'var(--navy-900)',
                          display: 'block'
                        }}
                      >
                        {milestone.dateFormatted}
                      </span>
                      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.2rem 0' }}>
                        {milestone.title}
                      </h3>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span
                        className={milestone.type === 'TENTATIVE' ? 'badge-pill badge-amber' : 'badge-pill'}
                        style={{ margin: 0, fontSize: '0.6875rem', padding: '0.2rem 0.6rem' }}
                      >
                        {milestone.type}
                      </span>

                      <button
                        type="button"
                        onClick={() => handleExportSingle(milestone)}
                        title="Download .ics for this event"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.25rem',
                          padding: '0.25rem 0.5rem',
                          borderRadius: '6px',
                          backgroundColor: 'var(--surface-alt)',
                          border: '1px solid var(--border)',
                          fontSize: '0.6875rem',
                          fontWeight: 600,
                          color: 'var(--muted)',
                          cursor: 'pointer'
                        }}
                      >
                        <Download size={11} />
                        <span>.ics</span>
                      </button>
                    </div>
                  </div>

                  <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5 }}>
                    {milestone.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Closing CTAs */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '4rem', flexWrap: 'wrap' }}>
          <Link
            href="/delegate/submit-paper"
            className="btn-primary"
            style={{ padding: '0.85rem 1.75rem' }}
          >
            <span>Submit Full Paper</span>
            <ArrowRight size={16} />
          </Link>

          <Link
            href="/registration"
            className="btn-secondary"
            style={{ padding: '0.85rem 1.75rem' }}
          >
            <span>View Registration Fees</span>
          </Link>
        </div>

      </div>
    </div>
  );
}
