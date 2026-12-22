'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { api } from '@/services/apiClient';
import { CheckCircle2, Clock, AlertCircle, ArrowLeft, ArrowRight, ShieldCheck, QrCode } from 'lucide-react';

export default function DelegateStatusPage() {
  return (
    <DelegateGate>
      <DelegateStatusTimelineContent />
    </DelegateGate>
  );
}

function DelegateStatusTimelineContent() {
  const { session, profile } = useDelegateAuth();
  const [remotePapers, setRemotePapers] = useState<any[] | null>(null);
  const [remoteReg, setRemoteReg] = useState<any | null>(null);

  useEffect(() => {
    if (!session?.delegateId) return;
    api
      .get<{ success: boolean; papers: any[] }>('/papers/my')
      .then((res) => {
        if (res?.papers) {
          setRemotePapers(
            res.papers.map((p) => {
              const up = String(p.status || '').toUpperCase();
              return {
                ...p,
                trackId: p.track_id,
                uploadedAt: p.created_at,
                statusNote: p.screening_notes,
                status:
                  up === 'ACCEPTED' ? 'accepted'
                  : up === 'REJECTED' ? 'rejected'
                  : up === 'PEER_REVIEW' ? 'peer_review'
                  : up === 'UNDER_REVIEW' || up === 'UNDER_SCREENING' ? 'under_screening'
                  : 'submitted',
              };
            })
          );
        }
      })
      .catch(() => {});

    api
      .get<{ success: boolean; registration: any }>('/payments/my')
      .then((res) => {
        if (res?.registration) {
          setRemoteReg({
            ...res.registration,
            paymentStatus: res.registration.payment_status,
            isCheckedIn: Boolean(res.registration.is_checked_in),
          });
        }
      })
      .catch(() => {});
  }, [session?.delegateId]);

  const userPapers = remotePapers && remotePapers.length > 0 ? remotePapers : (session ? PaperService.getByDelegateId(session.delegateId) : []);
  const latestPaper = userPapers.length > 0 ? userPapers[0] : null;
  const userReg = remoteReg || (session ? PaymentService.getByDelegateId(session.delegateId) : null);

  // Stages calculation
  const isAccountVerified = true;
  const isProfileComplete = !!profile;
  const isPaperSubmitted = !!latestPaper;
  const isPaymentPaid = userReg?.paymentStatus === 'paid' || userReg?.paymentStatus === 'VERIFIED' || userReg?.paymentStatus === 'SUCCESS';
  const isCheckedIn = !!userReg?.isCheckedIn;

  const getPaperStageIndex = (status?: string) => {
    switch (status) {
      case 'submitted': return 1;
      case 'under_screening': return 2;
      case 'peer_review': return 3;
      case 'accepted': return 4;
      case 'rejected': return 4;
      default: return 0;
    }
  };

  const paperStageIdx = getPaperStageIndex(latestPaper?.status);

  return (
    <div style={{ padding: '3.5rem 1rem 5rem 1rem', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '820px' }}>
        
        <div style={{ marginBottom: '2rem' }}>
          <Link
            href="/participant"
            className="btn-secondary"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', padding: '0.45rem 0.9rem', fontSize: '0.8125rem', textDecoration: 'none' }}
          >
            <ArrowLeft size={15} />
            <span>Return to Dashboard</span>
          </Link>
        </div>

        {/* Header Block */}
        <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
          <div className="badge-pill">Milestone Tracker</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            My Conference Journey & Status
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', margin: 0 }}>
            Unified real-time progression from credential verification to conference check-in.
          </p>
        </div>

        {/* Status Timeline Container */}
        <div className="card-academic" style={{ padding: '2.5rem' }}>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem', position: 'relative' }}>
            {/* Connecting Vertical Line */}
            <div
              style={{
                position: 'absolute',
                left: '21px',
                top: '25px',
                bottom: '25px',
                width: '2px',
                backgroundColor: 'var(--border)'
              }}
            />

            {/* Stage 1: Account Verified */}
            <div style={{ display: 'flex', gap: '1.25rem', position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: 'var(--green-600)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 0 4px var(--surface)'
                }}
              >
                <CheckCircle2 size={22} />
              </div>

              <div style={{ flex: 1, backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    1. Account Credentials Verified
                  </h3>
                  <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                    Completed
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                  Verified Identifier: {session?.email} • +91 {session?.mobile} (2FA Active)
                </p>
              </div>
            </div>

            {/* Stage 2: Registration Profile */}
            <div style={{ display: 'flex', gap: '1.25rem', position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: isProfileComplete ? 'var(--green-600)' : 'var(--amber-500)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 0 4px var(--surface)'
                }}
              >
                {isProfileComplete ? <CheckCircle2 size={22} /> : <Clock size={20} />}
              </div>

              <div style={{ flex: 1, backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    2. Registration Profile
                  </h3>
                  <span className={isProfileComplete ? "badge-pill badge-green" : "badge-pill badge-amber"} style={{ margin: 0, fontSize: '0.7rem' }}>
                    {isProfileComplete ? 'Completed' : 'Pending'}
                  </span>
                </div>
                <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                  {profile
                    ? `${profile.fullName} • ${profile.delegateType.toUpperCase()} (${profile.institution})`
                    : 'Please complete your delegate profile with institutional and logistical details.'}
                </p>
              </div>
            </div>

            {/* Stage 3: Manuscript Review Milestones */}
            <div style={{ display: 'flex', gap: '1.25rem', position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: isPaperSubmitted ? (latestPaper?.status === 'accepted' ? 'var(--green-600)' : 'var(--blue-600)') : 'var(--border-strong)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 0 4px var(--surface)'
                }}
              >
                {isPaperSubmitted ? <CheckCircle2 size={22} /> : <span style={{ fontWeight: 800 }}>3</span>}
              </div>

              <div style={{ flex: 1, backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    3. Manuscript Screening & Peer Review
                  </h3>
                  {latestPaper ? (
                    <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.7rem' }}>
                      {latestPaper.status.toUpperCase().replace('_', ' ')}
                    </span>
                  ) : (
                    <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem' }}>
                      Optional / Pending
                    </span>
                  )}
                </div>

                {latestPaper ? (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.25rem' }}>
                      {latestPaper.id}: {latestPaper.title}
                    </div>
                    <div style={{ color: 'var(--muted)' }}>
                      Track: {latestPaper.trackId} • Submitted: {new Date(latestPaper.uploadedAt).toLocaleDateString('en-IN')}
                    </div>

                    {/* Screening sub-stages */}
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem', flexWrap: 'wrap' }}>
                      {['Submitted', 'Under Screening', 'Peer Review', 'Decision'].map((sub, idx) => {
                        const isSubDone = paperStageIdx > idx;
                        const isSubActive = paperStageIdx === idx + 1;
                        return (
                          <span
                            key={idx}
                            style={{
                              padding: '0.2rem 0.6rem',
                              borderRadius: 'var(--radius-pill)',
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              backgroundColor: isSubDone ? 'var(--green-50)' : isSubActive ? 'var(--blue-50)' : 'var(--surface)',
                              color: isSubDone ? 'var(--green-700)' : isSubActive ? 'var(--blue-700)' : 'var(--muted)',
                              border: `1px solid ${isSubDone ? 'var(--green-200)' : isSubActive ? 'var(--blue-200)' : 'var(--border)'}`
                            }}
                          >
                            {sub}
                          </span>
                        );
                      })}
                    </div>

                    <div style={{ marginTop: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                      *Statuses change only through official administrative review; acceptance is never decided automatically.
                    </div>
                  </div>
                ) : (
                  <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                    No manuscript submitted yet. You may submit full papers under the 8 technical tracks anytime before 30 March 2027.
                  </p>
                )}
              </div>
            </div>

            {/* Stage 4: Registration Fee Payment */}
            <div style={{ display: 'flex', gap: '1.25rem', position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: isPaymentPaid ? 'var(--green-600)' : 'var(--amber-500)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 0 4px var(--surface)'
                }}
              >
                {isPaymentPaid ? <CheckCircle2 size={22} /> : <span style={{ fontWeight: 800 }}>4</span>}
              </div>

              <div style={{ flex: 1, backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    4. Participant Registration & Fee Checkout
                  </h3>
                  <span className={isPaymentPaid ? "badge-pill badge-green" : "badge-pill badge-amber"} style={{ margin: 0, fontSize: '0.7rem' }}>
                    {isPaymentPaid ? 'Paid' : 'Payment Pending'}
                  </span>
                </div>

                {isPaymentPaid ? (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text)' }}>
                    <div>Paid Amount: <strong>₹{userReg?.amountInr}</strong> via PhonePe ({userReg?.paymentMethod})</div>
                    <div style={{ color: 'var(--green-700)', fontWeight: 600, marginTop: '0.25rem' }}>
                      QR Participant Pass issued. Ready for physical check-in.
                    </div>
                  </div>
                ) : (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.5rem' }}>
                    <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                      Complete early-bird checkout before 20 June 2027 to generate your official pass.
                    </p>
                    <Link href="/participant/fees" className="btn-primary" style={{ padding: '0.4rem 1rem', fontSize: '0.75rem' }}>
                      <span>Pay Fee Now</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Stage 5: In-Person Physical Check-In */}
            <div style={{ display: 'flex', gap: '1.25rem', position: 'relative', zIndex: 2 }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '50%',
                  backgroundColor: isCheckedIn ? 'var(--green-600)' : 'var(--border-strong)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  boxShadow: '0 0 0 4px var(--surface)'
                }}
              >
                {isCheckedIn ? <CheckCircle2 size={22} /> : <QrCode size={20} />}
              </div>

              <div style={{ flex: 1, backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.35rem' }}>
                  <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                    5. Physical Conference Check-in at NSIT
                  </h3>
                  <span className={isCheckedIn ? "badge-pill badge-green" : "badge-pill"} style={{ margin: 0, fontSize: '0.7rem' }}>
                    {isCheckedIn ? 'Checked In' : 'On-Ground Desk'}
                  </span>
                </div>

                <p style={{ fontSize: '0.8125rem', color: 'var(--muted)', margin: 0 }}>
                  {isCheckedIn
                    ? `Checked in on ${new Date(userReg!.checkedInAt!).toLocaleString('en-IN')}. Kit and badge collected.`
                    : 'Check-in opens 23 July 2027 at the NSIT Amhara campus registration desk. Present your digital or printed QR pass.'}
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* Hostel Accommodation Status Card (if requested or updated by admin) */}
        {(profile?.accommodationNeeded || profile?.accommodationStatus) && (
          <div className="card-academic mt-4" style={{ padding: '1.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.65rem' }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Hostel Accommodation Status
              </h3>
              <span
                className={
                  profile?.accommodationStatus === 'APPROVED'
                    ? 'badge-pill badge-green'
                    : profile?.accommodationStatus === 'NOT_ALLOTTED'
                    ? 'badge-pill'
                    : 'badge-pill badge-amber'
                }
                style={{
                  margin: 0,
                  fontSize: '0.72rem',
                  backgroundColor: profile?.accommodationStatus === 'NOT_ALLOTTED' ? '#FEF2F2' : undefined,
                  color: profile?.accommodationStatus === 'NOT_ALLOTTED' ? '#B91C1C' : undefined,
                }}
              >
                {profile?.accommodationStatus === 'APPROVED'
                  ? 'ALLOTTED'
                  : profile?.accommodationStatus === 'NOT_ALLOTTED'
                  ? 'NOT ALLOTTED'
                  : 'PENDING ADMIN ALLOTMENT'}
              </span>
            </div>

            {profile?.accommodationStatus === 'APPROVED' && profile?.accommodationAllotment ? (
              <div style={{ backgroundColor: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: '10px', padding: '1rem', fontSize: '0.875rem', color: '#166534', lineHeight: 1.65 }}>
                <div><strong>Hostel / Ward Name:</strong> {profile.accommodationAllotment.hostelBlock}</div>
                <div><strong>Room Number:</strong> {profile.accommodationAllotment.roomNumber}</div>
                <div><strong>Allotted Dates:</strong> {profile.accommodationAllotment.fromDate} to {profile.accommodationAllotment.toDate}</div>
                {profile.accommodationAllotment.note && <div><strong>Note:</strong> {profile.accommodationAllotment.note}</div>}
              </div>
            ) : profile?.accommodationStatus === 'NOT_ALLOTTED' ? (
              <div style={{ backgroundColor: '#FEF2F2', border: '1px solid #FECACA', borderRadius: '10px', padding: '1rem', fontSize: '0.875rem', color: '#991B1B' }}>
                {profile?.accommodationNote || 'You have not been allotted hostel accommodation for this event. Please arrange your own stay.'}
              </div>
            ) : (
              <div style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
                Your hostel accommodation request is under review by the Admin Accommodation Committee. Room &amp; ward allotment details will be emailed and displayed here once approved.
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
