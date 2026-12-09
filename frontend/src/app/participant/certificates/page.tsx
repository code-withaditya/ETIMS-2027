'use client';

import React, { useState, useEffect, useRef } from 'react';
import { DelegateGate } from '@/components/delegate/DelegateGate';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { CertificateService, CertificateCategoryConfig } from '@/services/certificate.service';
import { PaymentService } from '@/services/payment.service';
import { PaperService } from '@/services/paper.service';
import { api } from '@/services/apiClient';
import { Award, Download, CheckCircle2, ShieldCheck, QrCode, Lock, Printer } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import Link from 'next/link';

export default function ParticipantCertificatesPage() {
  return (
    <DelegateGate>
      <ParticipantCertificatesContent />
    </DelegateGate>
  );
}

function ParticipantCertificatesContent() {
  const { session, profile } = useDelegateAuth();
  const [categories, setCategories] = useState<CertificateCategoryConfig[]>([]);
  const [remoteReg, setRemoteReg] = useState<any | null>(null);
  const [remotePapers, setRemotePapers] = useState<any[] | null>(null);

  const localReg = session ? PaymentService.getByDelegateId(session.delegateId) : undefined;
  const registration = remoteReg || localReg;
  const userPapers = remotePapers || (session ? PaperService.getByDelegateId(session.delegateId) : undefined);
  const isPaid = registration?.paymentStatus === 'VERIFIED' || registration?.paymentStatus === 'paid' || registration?.paymentStatus === 'SUCCESS';

  const nameStr = profile?.fullName || session?.email.split('@')[0] || 'Participant';
  const instStr = profile?.institution || 'NSIT Bihta';

  useEffect(() => {
    setCategories(CertificateService.getCategories());

    CertificateService.fetchConfig()
      .then(({ categories: cats }) => {
        if (cats?.length) setCategories(cats);
      })
      .catch(() => {});

    if (session?.delegateId) {
      api
        .get<{ success: boolean; registration: any }>('/payments/my')
        .then((res) => {
          if (res?.registration) {
            setRemoteReg({
              id: res.registration.id,
              delegateId: res.registration.delegate_id,
              paymentStatus: res.registration.payment_status,
            });
          }
        })
        .catch(() => {});

      api
        .get<{ success: boolean; papers: any[] }>('/papers/my')
        .then((res) => {
          if (res?.papers) {
            setRemotePapers(
              res.papers.map((p) => ({
                id: p.id,
                status: String(p.status || 'submitted').toLowerCase(),
              }))
            );
          }
        })
        .catch(() => {});
    }
  }, [session?.delegateId]);

  useEffect(() => {
    if (!isPaid || !session?.delegateId) return;
    categories.forEach((cat) => {
      if (!cat.isReleased) return;
      const certId = CertificateService.deterministicCertificateId(cat.code, session.email || nameStr);
      CertificateService.issueCertificateRemote({
        id: certId,
        recipientName: nameStr,
        recipientEmail: session.email,
        category: cat.code,
        institution: instStr,
        referenceId: registration?.id || session.delegateId,
      }).catch(() => {});
    });
  }, [isPaid, categories, session?.delegateId, session?.email, nameStr, instStr, registration?.id]);

  // Determine eligible categories for this participant
  const eligibleCategories = categories.filter(cat => {
    if (!cat.isReleased) return false;
    if (cat.code === 'Participant') return isPaid;
    if (cat.code === 'Best Paper') return userPapers?.some(p => p.status === 'accepted');
    if (cat.code === 'Best Student Paper') return profile?.delegateType === 'student' && userPapers?.some(p => p.status === 'accepted');
    if (cat.code === 'Best Poster') return userPapers && userPapers.length > 0;
    if (cat.code === 'Volunteer Certificate') return false; // Handled separately or via volunteer role
    return false;
  });

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '900px' }}>
        
        {/* Header */}
        <div style={{ marginBottom: '2.5rem', textAlign: 'center' }}>
          <div className="badge-pill">Participant Portal</div>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', marginBottom: '0.35rem' }}>
            My Verified Certificates
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.9rem', margin: 0 }}>
            Download official ETIMS 2027 tamper-evident certificates with anti-fraud QR verification codes.
          </p>
        </div>

        {!isPaid ? (
          <div className="card-academic" style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--amber-50)', borderColor: 'var(--amber-200)' }}>
            <div className="icon-tile" style={{ backgroundColor: '#FEF3C7', color: '#D97706', margin: '0 auto 1.25rem auto' }}>
              <Lock size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: '#92400E', marginBottom: '0.5rem' }}>
              Complete Registration &amp; Payment to Unlock Certificates
            </h3>
            <p style={{ fontSize: '0.875rem', color: '#78350F', maxWidth: '500px', margin: '0 auto 1.5rem auto', lineHeight: 1.5 }}>
              Official conference certificates and anti-fraud QR passes are unlocked immediately upon registration fee verification.
            </p>
            <Link href="/participant/fees" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
              Pay Registration Fee &amp; Unlock
            </Link>
          </div>
        ) : categories.every(c => !c.isReleased) ? (
          <div className="card-academic" style={{ padding: '3rem', textAlign: 'center' }}>
            <div className="icon-tile icon-tile-amber" style={{ margin: '0 auto 1.25rem auto' }}>
              <Lock size={28} />
            </div>
            <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Certificates Pending Super Admin Release
            </h3>
            <p style={{ fontSize: '0.875rem', color: 'var(--muted)', maxWidth: '500px', margin: '0 auto 1.25rem auto', lineHeight: 1.5 }}>
              The conference organizing committee is finalizing certificate master templates. Once released by the Super Admin, your verified certificates will appear here automatically.
            </p>
            <Link href="/participant" className="btn-secondary">
              Return to Dashboard
            </Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
            {categories.map(cat => {
              if (!cat.isReleased) return null;
              const certId = CertificateService.deterministicCertificateId(cat.code, session?.email || nameStr);

              return (
                <div
                  key={cat.code}
                  className="card-academic"
                  style={{
                    padding: '2.5rem',
                    border: '2px solid var(--gold-bright)',
                    background: cat.sampleTemplateUrl ? `url(${cat.sampleTemplateUrl}) center/cover no-repeat` : 'linear-gradient(135deg, #7A1F3D 0%, #5C132B 100%)',
                    color: '#FFFFFF',
                    borderRadius: '16px',
                    position: 'relative',
                    boxShadow: 'var(--shadow-lg)',
                    overflow: 'hidden'
                  }}
                >
                  {cat.sampleTemplateUrl && (
                    <div style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(122, 31, 61, 0.85)', zIndex: 1 }} />
                  )}

                  <div style={{ position: 'relative', zIndex: 2 }}>
                  {/* Header with Both Logos */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ width: '48px', height: '48px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #FCD34D', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src="/college-logo.png" alt="NSIT Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                      </div>
                      <div>
                        <h4 style={{ fontFamily: 'var(--font-heading)', fontSize: '0.85rem', fontWeight: 800, color: '#FFFFFF', margin: 0 }}>
                          NETAJI SUBHAS INSTITUTE OF TECHNOLOGY (NSIT), BIHTA
                        </h4>
                        <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>An Effective Source of Technology</div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#FCD34D' }}>ETIMS 2027</div>
                        <div style={{ fontSize: '0.65rem', opacity: 0.8 }}>23–24 July 2027</div>
                      </div>
                      <div style={{ width: '42px', height: '42px', borderRadius: '9999px', overflow: 'hidden', border: '2px solid #FFFFFF', backgroundColor: '#FFFFFF', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <img src="/etims-logo.png" alt="ETIMS Logo" style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scale(1.12)' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
                      </div>
                    </div>
                  </div>

                    {/* Certificate Body */}
                    <div style={{ textAlign: 'center', padding: '1rem 0' }}>
                      <div style={{ fontSize: '0.75rem', fontWeight: 800, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#34D399', marginBottom: '0.35rem' }}>
                        Netaji Subhas Institute of Technology (NSIT), Bihta, Patna
                      </div>
                      <div style={{ fontSize: '0.8125rem', opacity: 0.8, marginBottom: '1.5rem' }}>
                        1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027)
                      </div>

                      <div style={{ fontSize: '0.8rem', opacity: 0.85, marginBottom: '0.25rem' }}>This certificate is proudly presented to</div>
                      <div style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 800, color: '#FCD34D', borderBottom: '2px solid rgba(252, 211, 77, 0.4)', display: 'inline-block', paddingBottom: '0.2rem', marginBottom: '1rem' }}>
                        {nameStr}
                      </div>
                      <div style={{ fontSize: '0.875rem', fontWeight: 600, marginBottom: '2rem' }}>
                        {instStr} • Participant ID: {session?.delegateId}
                      </div>

                      {/* QR and Footer */}
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderTop: '1px solid rgba(255,255,255,0.2)', paddingTop: '1.25rem', textAlign: 'left', flexWrap: 'wrap', gap: '1rem' }}>
                        <div>
                          <div style={{ fontSize: '0.7rem', opacity: 0.75 }}>Certificate ID / Registry Hash:</div>
                          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem', fontWeight: 800, color: '#34D399' }}>{certId}</div>
                          <div style={{ fontSize: '0.6875rem', opacity: 0.8, marginTop: '0.2rem' }}>23–24 July 2027 · Physical Mode · NSIT Bihta</div>
                        </div>

                        <div style={{ backgroundColor: '#FFFFFF', padding: '0.35rem', borderRadius: '6px', textAlign: 'center' }}>
                          <QRCodeSVG
                            value={JSON.stringify({
                              registry: 'ETIMS 2027 Official Certificate Registry',
                              organisation: 'ETIMS 2027 organised by NSIT Bihta',
                              certificateId: certId,
                              category: cat.code,
                              recipientName: nameStr,
                              institution: instStr,
                              registrationId: session?.delegateId || 'REG-ETIMS27-6883',
                              issueDate: '24 July 2027',
                              venue: 'NSIT Bihta, Patna',
                              verifyUrl: `/verify-certificate?id=${certId}`
                            })}
                            size={70}
                            level="H"
                          />
                        </div>

                        <div style={{ textAlign: 'right' }}>
                          <div style={{ fontFamily: 'cursive', fontSize: '1rem', color: '#FCD34D' }}>Dr. Atif Hussain</div>
                          <div style={{ fontSize: '0.7rem', opacity: 0.85 }}>Conference Convenor, NSIT Bihta</div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}
