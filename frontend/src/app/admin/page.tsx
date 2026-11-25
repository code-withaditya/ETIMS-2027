'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { BROCHURE_DATA } from '@/data/brochureData';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import { DelegateService } from '@/services/delegate.service';
import { PaperSubmission, DelegateRegistration, AuditLogEntry } from '@/types';
import { Layers, FileText, Users, Activity, ArrowRight, CheckCircle2, Clock } from 'lucide-react';

export default function AdminDashboardOverviewPage() {
  const [papers, setPapers] = useState<PaperSubmission[]>([]);
  const [registrations, setRegistrations] = useState<DelegateRegistration[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [delegatesCount, setDelegatesCount] = useState(0);

  useEffect(() => {
    setPapers(PaperService.getAll());
    setRegistrations(PaymentService.getAll());
    setAuditLogs(AuthService.getAuditLogs());
    setDelegatesCount(DelegateService.getAllAccounts().length);
  }, []);

  const totalTracks = BROCHURE_DATA.tracks.length; // 8
  const paidRegistrations = registrations.filter(r => r.paymentStatus === 'paid').length;
  const checkedInCount = registrations.filter(r => r.isCheckedIn).length;

  return (
    <div>
      {/* Metric Cards Row */}
      <div className="row g-4 mb-4">
        {/* Metric 1: Tracks */}
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                TECHNICAL TRACKS
              </span>
              <div className="icon-tile icon-tile-blue" style={{ width: '32px', height: '32px' }}>
                <Layers size={16} />
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {totalTracks}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
              T1 to T8 Verified Topics
            </div>
          </div>
        </div>

        {/* Metric 2: Submitted Papers */}
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                SUBMITTED PAPERS
              </span>
              <div className="icon-tile icon-tile-amber" style={{ width: '32px', height: '32px' }}>
                <FileText size={16} />
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {papers.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
              {papers.filter(p => p.status === 'under_screening').length} In Screening • {papers.filter(p => p.status === 'accepted').length} Accepted
            </div>
          </div>
        </div>

        {/* Metric 3: Registered Delegates */}
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                REGISTERED DELEGATES
              </span>
              <div className="icon-tile icon-tile-green" style={{ width: '32px', height: '32px' }}>
                <Users size={16} />
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {delegatesCount}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
              {paidRegistrations} Paid Fees • {checkedInCount} Checked In
            </div>
          </div>
        </div>

        {/* Metric 4: Audit Events */}
        <div className="col-lg-3 col-sm-6">
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                AUDIT LOG EVENTS
              </span>
              <div className="icon-tile icon-tile-purple" style={{ width: '32px', height: '32px' }}>
                <Activity size={16} />
              </div>
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '2.25rem', fontWeight: 800, color: 'var(--navy-900)' }}>
              {auditLogs.length}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--muted)', marginTop: '0.25rem' }}>
              Recorded Staff Actions
            </div>
          </div>
        </div>
      </div>

      <div style={{ textAlign: 'center', marginBottom: '2.5rem', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>
        *All counts are derived strictly from records created in this browser session. Empty states display genuine &quot;No data yet&quot; indicators.
      </div>

      {/* Tables Section: Submissions & Registrations */}
      <div className="row g-4">
        {/* Recent Submissions */}
        <div className="col-lg-6">
          <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Recent Submissions
              </h3>
              <Link href="/admin/submissions" style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 700 }}>
                Manage All →
              </Link>
            </div>

            {papers.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
                No submissions received yet in this session.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {papers.slice(0, 4).map(p => (
                  <div key={p.id} style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
                        {p.id}: {p.title.slice(0, 35)}...
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                        {p.correspondingAuthor.name} ({p.correspondingAuthor.institution})
                      </div>
                    </div>
                    <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.7rem' }}>
                      {p.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent Registrations & Payments */}
        <div className="col-lg-6">
          <div className="card-academic" style={{ height: '100%', padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
              <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Delegate Registrations & Fees
              </h3>
              <Link href="/admin/registrations" style={{ fontSize: '0.8125rem', color: 'var(--blue-600)', fontWeight: 700 }}>
                Reconcile All →
              </Link>
            </div>

            {registrations.length === 0 ? (
              <div style={{ padding: '3rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
                No delegate fee transactions recorded yet.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                {registrations.slice(0, 4).map(r => (
                  <div key={r.id} style={{ backgroundColor: 'var(--surface-alt)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.875rem' }}>
                        {r.delegateName}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                        {r.categoryLabel} • ₹{r.amountInr}
                      </div>
                    </div>
                    <span className={r.paymentStatus === 'paid' ? "badge-pill badge-green" : "badge-pill badge-amber"} style={{ margin: 0, fontSize: '0.7rem' }}>
                      {r.paymentStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
