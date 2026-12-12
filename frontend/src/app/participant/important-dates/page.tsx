'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { BROCHURE_DATA, Milestone } from '@/data/brochureData';
import { CmsService } from '@/services/cms.service';
import { generateAllMilestonesIcs, downloadIcs } from '@/utils/ics';
import { ArrowLeft, Download, Calendar, CheckCircle2 } from 'lucide-react';

export default function DelegateImportantDatesPage() {
  const [milestones, setMilestones] = useState<Milestone[]>(BROCHURE_DATA.milestones);

  useEffect(() => {
    CmsService.fetchMilestones()
      .then((list) => {
        if (list && list.length > 0) {
          const seen = new Set<string>();
          const uniqueList = list.filter((m) => {
            const key = m.id || m.title;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });
          setMilestones(uniqueList);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <DelegateGate>
      <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
        <div className="container-custom" style={{ maxWidth: '820px' }}>
          <div style={{ marginBottom: '2rem' }}>
            <Link
              href="/participant"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', color: 'var(--blue-600)', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}
            >
              <ArrowLeft size={16} />
              <span>Back to Dashboard</span>
            </Link>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div className="badge-pill">Delegate Calendar</div>
            <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
              Important Deadlines & Milestones
            </h1>
            <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: '0 auto 1.25rem auto' }}>
              Keep track of manuscript and early-registration deadlines.
            </p>
            <button
              type="button"
              onClick={() => downloadIcs('ETIMS27-Delegate-Schedule', generateAllMilestonesIcs(milestones))}
              className="btn-primary"
              style={{ padding: '0.5rem 1.25rem', fontSize: '0.8125rem' }}
            >
              <Download size={14} />
              <span>Sync All to Calendar (.ics)</span>
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {milestones.map(m => (
              <div
                key={m.id}
                className="card-academic"
                style={{
                  padding: '1.25rem 1.75rem',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '1rem',
                  borderLeft: m.isConference ? '4px solid var(--amber-500)' : '4px solid var(--blue-600)'
                }}
              >
                <div>
                  <div style={{ fontSize: '0.8125rem', fontWeight: 800, color: m.isConference ? 'var(--amber-600)' : 'var(--navy-900)' }}>
                    {m.dateFormatted}
                  </div>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.2rem 0' }}>
                    {m.title}
                  </h3>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    {m.description}
                  </div>
                </div>

                <span className={m.type === 'TENTATIVE' ? 'badge-pill badge-amber' : 'badge-pill'} style={{ margin: 0, fontSize: '0.6875rem' }}>
                  {m.type}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DelegateGate>
  );
}
