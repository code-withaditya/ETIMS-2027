'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { Users, Award, Download, Printer, ArrowRight, ShieldCheck, CheckCircle2, UserCheck, LogOut, QrCode, Search, Camera, X } from 'lucide-react';
import { EtimsLogo } from '@/components/EtimsLogo';
import { QrScannerWidget } from '@/components/volunteers/QrScannerWidget';
import { api } from '@/services/apiClient';
import { downloadIdCardsPdf } from '@/utils/idCardPdf';

export default function VolunteerDashboardPage() {
  const router = useRouter();
  const [volunteer, setVolunteer] = useState<VolunteerApplication | null>(null);
  const [activeScreen, setActiveScreen] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [toast, setToast] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const [checkedInCount, setCheckedInCount] = useState<number | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Helpdesk state
  const [helpdeskQuery, setHelpdeskQuery] = useState('');
  const [helpdeskParticipants, setHelpdeskParticipants] = useState<any[]>([]);
  const [helpdeskTickets, setHelpdeskTickets] = useState<any[]>([]);
  const [helpdeskLoading, setHelpdeskLoading] = useState(false);
  const [helpdeskError, setHelpdeskError] = useState<string | null>(null);
  const [ticketParticipantName, setTicketParticipantName] = useState('');
  const [ticketQueryText, setTicketQueryText] = useState('');
  const [ticketSubmitting, setTicketSubmitting] = useState(false);

  // Sessions state
  const [sessionsList, setSessionsList] = useState<any[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [sessionsError, setSessionsError] = useState<string | null>(null);
  const [updatingSessionId, setUpdatingSessionId] = useState<string | null>(null);
  const [problemSessionId, setProblemSessionId] = useState<string | null>(null);
  const [problemText, setProblemText] = useState('');

  // AV/IT state
  const [avitList, setAvitList] = useState<any[]>([]);
  const [avitHall, setAvitHall] = useState('Hall A');
  const [avitDesc, setAvitDesc] = useState('');
  const [avitSubmitting, setAvitSubmitting] = useState(false);
  const [avitLoading, setAvitLoading] = useState(false);
  const [avitError, setAvitError] = useState<string | null>(null);
  const [updatingAvitId, setUpdatingAvitId] = useState<string | null>(null);

  // Hospitality state
  const [guestsList, setGuestsList] = useState<any[]>([]);
  const [guestsLoading, setGuestsLoading] = useState(false);
  const [guestsError, setGuestsError] = useState<string | null>(null);
  const [receivingGuestId, setReceivingGuestId] = useState<string | null>(null);

  // Photos state
  const [photosList, setPhotosList] = useState<any[]>([]);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoTitle, setPhotoTitle] = useState('');
  const [photoSessionTag, setPhotoSessionTag] = useState('General Session');
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photosLoading, setPhotosLoading] = useState(false);
  const [photosError, setPhotosError] = useState<string | null>(null);

  const showToast = (kind: 'success' | 'error', text: string) => {
    setToast({ kind, text });
    setTimeout(() => setToast((prev) => (prev?.text === text ? null : prev)), 4500);
  };

  useEffect(() => {
    const token =
      typeof window !== 'undefined'
        ? sessionStorage.getItem('etims.volunteer_jwt_token') || localStorage.getItem('etims.volunteer_jwt_token')
        : null;
    if (!token) {
      router.push('/admin/login?role=VOLUNTEER');
      return;
    }
    api
      .get<{ success: boolean; volunteer?: VolunteerApplication }>('/volunteers/me')
      .then((res) => {
        if (res?.success && res.volunteer) {
          setVolunteer(res.volunteer);
        } else {
          router.push('/admin/login?role=VOLUNTEER');
        }
      })
      .catch(() => {
        router.push('/admin/login?role=VOLUNTEER');
      });
  }, [router]);

  const fetchCheckinStats = async () => {
    try {
      const res = await api.get<{ success: boolean; stats: { checkedInCount: number } }>('/checkin/stats');
      if (res?.success && res.stats) {
        setCheckedInCount(res.stats.checkedInCount || 0);
      }
    } catch {
      // ignore if volunteer does not hold check-in duty
    }
  };

  useEffect(() => {
    if (!volunteer) return;
    fetchCheckinStats();
    const interval = setInterval(fetchCheckinStats, 15000);
    return () => clearInterval(interval);
  }, [volunteer]);

  const loadHelpdesk = async (q = helpdeskQuery) => {
    setHelpdeskLoading(true);
    setHelpdeskError(null);
    try {
      const [searchRes, ticketsRes] = await Promise.all([
        api.get<{ success: boolean; participants: any[] }>(`/volunteers/helpdesk/search?q=${encodeURIComponent(q.trim())}`),
        api.get<{ success: boolean; queries: any[] }>('/volunteers/helpdesk/queries'),
      ]);
      setHelpdeskParticipants(searchRes.participants || []);
      setHelpdeskTickets(ticketsRes.queries || []);
    } catch (err: any) {
      setHelpdeskError(err?.message || 'Failed to load helpdesk records.');
    } finally {
      setHelpdeskLoading(false);
    }
  };

  const loadSessions = async () => {
    setSessionsLoading(true);
    setSessionsError(null);
    try {
      const res = await api.get<{ success: boolean; sessions: any[] }>('/volunteers/sessions');
      setSessionsList(res.sessions || []);
    } catch (err: any) {
      setSessionsError(err?.message || 'Failed to load sessions.');
    } finally {
      setSessionsLoading(false);
    }
  };

  const loadAvit = async () => {
    setAvitLoading(true);
    setAvitError(null);
    try {
      const res = await api.get<{ success: boolean; requests: any[] }>('/volunteers/avit');
      setAvitList(res.requests || []);
    } catch (err: any) {
      setAvitError(err?.message || 'Failed to load AV/IT requests.');
    } finally {
      setAvitLoading(false);
    }
  };

  const loadHospitality = async () => {
    setGuestsLoading(true);
    setGuestsError(null);
    try {
      const res = await api.get<{ success: boolean; guests: any[] }>('/volunteers/hospitality');
      setGuestsList(res.guests || []);
    } catch (err: any) {
      setGuestsError(err?.message || 'Failed to load guest arrivals.');
    } finally {
      setGuestsLoading(false);
    }
  };

  const loadPhotos = async () => {
    setPhotosLoading(true);
    setPhotosError(null);
    try {
      const res = await api.get<{ success: boolean; photos: any[] }>('/volunteers/photos');
      setPhotosList(res.photos || []);
    } catch (err: any) {
      setPhotosError(err?.message || 'Failed to load uploaded photos.');
    } finally {
      setPhotosLoading(false);
    }
  };

  useEffect(() => {
    if (!volunteer || !activeScreen) return;
    if (activeScreen === 'helpdesk') loadHelpdesk('');
    else if (activeScreen === 'sessions') loadSessions();
    else if (activeScreen === 'avit') loadAvit();
    else if (activeScreen === 'hospitality') loadHospitality();
    else if (activeScreen === 'photos') loadPhotos();
  }, [activeScreen, volunteer]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const found = await VolunteerService.loginRemote(loginEmail, loginPass);
    if (found) {
      setVolunteer(found);
    } else {
      setErrorMsg('Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.');
    }
  };

  const handleLogout = () => {
    setVolunteer(null);
    localStorage.removeItem('etims2027_current_volunteer');
    localStorage.removeItem('etims.volunteer_jwt_token');
    sessionStorage.removeItem('etims.volunteer_jwt_token');
    localStorage.removeItem('etims.jwt_token');
    localStorage.removeItem('etims_delegate_session');
    localStorage.removeItem('etims.admin_jwt_token');
    localStorage.removeItem('etims_admin_session');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
    }
    router.push('/admin/login?role=VOLUNTEER');
  };

  const [downloadingVolIdPdf, setDownloadingVolIdPdf] = useState(false);
  const [downloadingParticipantCardId, setDownloadingParticipantCardId] = useState<string | null>(null);

  const handleDownloadVolunteerIdPdf = async () => {
    if (!volunteer || downloadingVolIdPdf) return;
    setDownloadingVolIdPdf(true);
    try {
      await downloadIdCardsPdf(
        [
          {
            id: volunteer.id,
            kind: 'volunteer',
            name: volunteer.fullName,
            badgeText: 'STUDENT CORPS',
            subtitle: `${volunteer.course} (${volunteer.branch})`,
            institution: 'NSIT Bihta — Organising Corps',
            codeLabel: 'Volunteer ID',
            codeValue: volunteer.id,
            extraLines: [
              { label: 'Roll No', value: volunteer.rollNumber || 'N/A' },
              { label: 'Duty', value: (volunteer.assignedPermissions || []).join(', ') || 'General Support' },
            ],
            photoUrl: volunteer.photoUrl,
            foodIncluded: true,
            mealPreference: 'Volunteer Meal',
          },
        ],
        `ETIMS2027-Volunteer-ID-${volunteer.id}.pdf`
      );
      showToast('success', 'Volunteer ID Card PDF downloaded.');
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to generate Volunteer ID PDF.');
    } finally {
      setDownloadingVolIdPdf(false);
    }
  };

  const handlePrintParticipantBadge = async (d: any) => {
    if (!d?.registrationId || downloadingParticipantCardId) return;
    setDownloadingParticipantCardId(d.registrationId);
    try {
      await downloadIdCardsPdf(
        [
          {
            id: d.registrationId,
            kind: 'participant',
            name: d.name || 'Registered Participant',
            badgeText: 'VERIFIED PARTICIPANT',
            subtitle: d.category || 'Participant',
            institution: d.institution || 'NSIT Bihta',
            codeLabel: 'Participant ID',
            codeValue: d.participantCode || d.registrationId,
            extraLines: [
              { label: 'Reg Ref', value: d.registrationId },
              { label: 'Receipt', value: d.receiptNumber || 'Issued' },
            ],
            photoUrl: d.photoUrl,
            qrSourceId: d.registrationId,
            foodIncluded: d.mealNeeded !== false,
            mealPreference: d.mealPreference || 'Vegetarian',
          },
        ],
        `ETIMS2027-Participant-Badge-${d.participantCode || d.registrationId}.pdf`
      );
      showToast('success', `Participant badge PDF downloaded for ${d.name}.`);
    } catch (err: any) {
      showToast('error', err?.message || 'Failed to download participant badge.');
    } finally {
      setDownloadingParticipantCardId(null);
    }
  };

  const handlePrint = () => {
    if (typeof window === 'undefined') return;
    const styleId = 'volunteer-print-style';
    let styleEl = document.getElementById(styleId);
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = styleId;
      styleEl.innerHTML = `
        @media print {
          body * {
            visibility: hidden !important;
          }
          #volunteer-id-card-printable, #volunteer-id-card-printable * {
            visibility: visible !important;
          }
          #volunteer-id-card-printable {
            position: absolute !important;
            left: 50% !important;
            top: 50% !important;
            transform: translate(-50%, -50%) !important;
            width: 100% !important;
            max-width: 480px !important;
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
      `;
      document.head.appendChild(styleEl);
    }
    window.print();
  };

  if (!volunteer) {
    return (
      <div style={{ padding: '4rem 1rem', backgroundColor: 'var(--bg)', minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '24px', padding: '2.5rem', maxWidth: '460px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
              <Users size={28} />
            </div>
            <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '0.35rem' }}>
              Volunteer Portal Login
            </h1>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted)', margin: 0 }}>
              NSIT Student Corps & Virtual ID Card
            </p>
          </div>

          {errorMsg && (
            <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#DC2626', padding: '0.75rem 1rem', borderRadius: '12px', fontSize: '0.8125rem', marginBottom: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
            <div>
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                NSIT Volunteer Email (Login ID) <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={e => setLoginEmail(e.target.value)}
                placeholder="e.g. 251043@nsiterp.in"
                className="form-control-custom"
                style={{ fontSize: '0.875rem' }}
              />
            </div>

            <div>
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--burgundy)' }}>
                Assigned Password <span style={{ color: '#DC2626' }}>*</span>
              </label>
              <input
                type="password"
                required
                value={loginPass}
                onChange={e => setLoginPass(e.target.value)}
                placeholder="••••••••"
                className="form-control-custom"
                style={{ fontSize: '0.875rem', fontFamily: 'var(--font-mono)' }}
              />
              <span style={{ fontSize: '0.725rem', color: 'var(--muted)', display: 'block', marginTop: '0.3rem' }}>
                Password generated upon Super Admin approval (Name + Roll No).
              </span>
            </div>

            <button
              type="submit"
              style={{
                background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                color: '#FFFFFF',
                padding: '0.8rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.9rem',
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '0.4rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(190, 24, 93, 0.28)',
                marginTop: '0.5rem'
              }}
            >
              <span>Sign In as Volunteer</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.825rem', fontFamily: '"Plus Jakarta Sans", sans-serif', color: 'var(--muted)' }}>
            Not registered yet?{' '}
            <Link href="/volunteers/register" style={{ color: 'var(--info-blue)', fontWeight: 700, textDecoration: 'none' }}>
              Register as NSIT Volunteer →
            </Link>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg)' }}>
      <div className="container-custom" style={{ maxWidth: '850px' }}>
        
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge-pill badge-green" style={{ marginBottom: '0.4rem' }}>NSIT Student Corps</span>
            <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
              Welcome, {volunteer.fullName}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: 'var(--surface)',
              color: '#DC2626',
              border: '1px solid #FECACA',
              padding: '0.5rem 1.25rem',
              borderRadius: '50px',
              fontWeight: 700,
              fontSize: '0.825rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.4rem',
              fontFamily: '"Plus Jakarta Sans", sans-serif'
            }}
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>

        {/* Assigned Permissions / Duties Grid */}
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '20px', padding: '2rem', marginBottom: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--info-blue-soft)', color: 'var(--info-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                Assigned Conference Duties & Permissions
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                Tap any authorized duty below to launch its dedicated operational workspace
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
            {volunteer.assignedPermissions.map((perm, idx) => {
              const pLower = perm.toLowerCase();
              let screenKey = 'checkin';
              if (pLower.includes('helpdesk') || pLower.includes('registration')) screenKey = 'helpdesk';
              else if (pLower.includes('hall') || pLower.includes('session')) screenKey = 'sessions';
              else if (pLower.includes('av') || pLower.includes('it')) screenKey = 'avit';
              else if (pLower.includes('hospitality') || pLower.includes('guest')) screenKey = 'hospitality';
              else if (pLower.includes('photo') || pLower.includes('outreach')) screenKey = 'photos';

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveScreen(screenKey)}
                  style={{
                    background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.15), rgba(190, 24, 93, 0.1))',
                    color: 'var(--burgundy)',
                    border: '1px solid rgba(190, 24, 93, 0.3)',
                    padding: '0.6rem 1.35rem',
                    borderRadius: '50px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    fontFamily: '"Plus Jakarta Sans", sans-serif',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    boxShadow: '0 3px 10px rgba(0,0,0,0.03)'
                  }}
                >
                  <span>Open {perm} Workspace →</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Conditional Separate Screen Rendering with Back Button */}
        {activeScreen ? (
          <div style={{ background: 'var(--surface)', border: '2px solid var(--burgundy)', borderRadius: '24px', padding: '2.5rem', marginBottom: '2.5rem', boxShadow: 'var(--shadow-xl)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border)', paddingBottom: '1rem', marginBottom: '1.75rem' }}>
              <h2 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                {activeScreen === 'checkin' && 'Check-In & Badge Desk Operational Screen'}
                {activeScreen === 'helpdesk' && 'Registration & Helpdesk Operational Screen'}
                {activeScreen === 'sessions' && 'Hall & Session Management Screen'}
                {activeScreen === 'avit' && 'AV & IT Technical Support Screen'}
                {activeScreen === 'hospitality' && 'Hospitality & Guest Reception Screen'}
                {activeScreen === 'photos' && 'Photography & Outreach Upload Screen'}
              </h2>
              <button
                type="button"
                onClick={() => setActiveScreen(null)}
                className="btn-secondary"
                style={{ padding: '0.5rem 1.25rem', borderRadius: '50px', fontWeight: 700 }}
              >
                ← Back to Dashboard
              </button>
            </div>

            {/* Render appropriate screen content based on activeScreen */}
            {toast && (
              <div style={{ marginBottom: '1rem', padding: '0.75rem 1rem', borderRadius: '10px', fontWeight: 600, fontSize: '0.85rem', backgroundColor: toast.kind === 'success' ? 'rgba(16,185,129,0.12)' : 'rgba(239,68,68,0.12)', color: toast.kind === 'success' ? '#047857' : '#DC2626', border: toast.kind === 'success' ? '1px solid #A7F3D0' : '1px solid #FECACA' }}>
                {toast.text}
              </div>
            )}

            {activeScreen === 'checkin' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Scan participant QR passes or verify registration codes for event entry. Strictly authorized by admin permission.
                </p>
                <QrScannerWidget idPrefix="duty-screen-qr" onCheckedIn={fetchCheckinStats} />
              </div>
            )}

            {activeScreen === 'helpdesk' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Search registered participants (safe status only: no email/phone/UTR) and log helpdesk queries.
                </p>
                <form
                  onSubmit={(e) => { e.preventDefault(); loadHelpdesk(helpdeskQuery); }}
                  style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap' }}
                >
                  <input
                    type="text"
                    value={helpdeskQuery}
                    onChange={(e) => setHelpdeskQuery(e.target.value)}
                    placeholder="Search by participant name, registration ID, or institution..."
                    className="form-control-custom"
                    style={{ flex: 1, minWidth: '220px' }}
                  />
                  <button type="submit" disabled={helpdeskLoading} className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                    {helpdeskLoading ? 'Searching…' : 'Search Records'}
                  </button>
                </form>

                {helpdeskError && <div style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '1rem' }}>{helpdeskError}</div>}

                <div style={{ marginBottom: '1.75rem' }}>
                  {helpdeskLoading ? (
                    <div style={{ color: 'var(--muted)', padding: '0.75rem 0' }}>Loading participant records...</div>
                  ) : helpdeskParticipants.length === 0 ? (
                    <div style={{ color: 'var(--muted)', padding: '0.75rem 0' }}>No matching participant records found.</div>
                  ) : (
                    helpdeskParticipants.map((d) => (
                      <div key={d.registrationId} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '10px', padding: '1rem', marginBottom: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <div>
                          <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>
                            {d.name}{' '}
                            {d.participantCode ? (
                              <span style={{ fontSize: '0.72rem', fontFamily: 'var(--font-mono)', color: 'var(--burgundy)', marginLeft: '0.35rem' }}>
                                ({d.participantCode})
                              </span>
                            ) : null}
                          </div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>{d.institution} • {d.category} • Reg: {d.registrationId}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className={`badge-pill ${d.paymentStatus === 'VERIFIED' ? 'badge-green' : 'badge-amber'}`} style={{ margin: 0, fontSize: '0.7rem' }}>
                            {d.paymentStatus === 'VERIFIED' ? 'PAID & VERIFIED' : d.paymentStatus}
                          </span>
                          <span className={`badge-pill ${d.isCheckedIn ? 'badge-green' : 'badge-blue'}`} style={{ margin: 0, fontSize: '0.7rem' }}>
                            {d.isCheckedIn ? 'CHECKED IN' : 'NOT CHECKED IN'}
                          </span>
                          <span
                            className={`badge-pill ${d.mealNeeded === false ? 'badge-amber' : 'badge-green'}`}
                            style={{ margin: 0, fontSize: '0.7rem' }}
                          >
                            {d.mealNeeded === false ? 'FOOD PASS: NO' : `FOOD PASS: YES${d.mealPreference ? ` (${d.mealPreference})` : ''}`}
                          </span>
                          {d.accommodationStatus ? (
                            <span className="badge-pill badge-blue" style={{ margin: 0, fontSize: '0.7rem' }}>
                              HOSTEL: {d.accommodationStatus}
                            </span>
                          ) : null}
                          {d.paymentStatus === 'VERIFIED' && (
                            <button
                              type="button"
                              onClick={() => handlePrintParticipantBadge(d)}
                              disabled={downloadingParticipantCardId === d.registrationId}
                              className="btn-secondary"
                              style={{ padding: '0.28rem 0.7rem', fontSize: '0.72rem', display: 'inline-flex', alignItems: 'center', gap: '0.3rem' }}
                            >
                              <Download size={12} />
                              <span>{downloadingParticipantCardId === d.registrationId ? 'Generating…' : 'Print ID Card'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Helpdesk Query Ticket Form */}
                <h4 style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.75rem' }}>Log Participant Helpdesk Query</h4>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!ticketParticipantName.trim() || !ticketQueryText.trim() || ticketSubmitting) return;
                    setTicketSubmitting(true);
                    try {
                      await api.post('/volunteers/helpdesk/queries', {
                        participantName: ticketParticipantName.trim(),
                        queryText: ticketQueryText.trim(),
                      });
                      setTicketParticipantName('');
                      setTicketQueryText('');
                      showToast('success', 'Helpdesk query logged.');
                      await loadHelpdesk(helpdeskQuery);
                    } catch (err: any) {
                      showToast('error', err?.message || 'Failed to log helpdesk query.');
                    } finally {
                      setTicketSubmitting(false);
                    }
                  }}
                  style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1rem' }}
                >
                  <input type="text" value={ticketParticipantName} onChange={(e) => setTicketParticipantName(e.target.value)} placeholder="Participant name" className="form-control-custom" style={{ width: '200px' }} required />
                  <input type="text" value={ticketQueryText} onChange={(e) => setTicketQueryText(e.target.value)} placeholder="Query / assistance needed..." className="form-control-custom" style={{ flex: 1, minWidth: '200px' }} required />
                  <button type="submit" disabled={ticketSubmitting} className="btn-secondary">{ticketSubmitting ? 'Saving…' : 'Log Query'}</button>
                </form>

                {helpdeskTickets.map((t) => (
                  <div key={t.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '10px', padding: '0.85rem 1rem', marginBottom: '0.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{t.participant_name} — {t.query_text}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Status: {t.status}</div>
                    </div>
                    {t.status !== 'RESOLVED' && (
                      <button
                        type="button"
                        onClick={async () => {
                          try {
                            await api.patch(`/volunteers/helpdesk/queries/${t.id}/resolve`, {});
                            showToast('success', 'Query marked resolved.');
                            await loadHelpdesk(helpdeskQuery);
                          } catch (err: any) {
                            showToast('error', err?.message || 'Failed to resolve query.');
                          }
                        }}
                        className="btn-secondary"
                        style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}
                      >
                        Resolve
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {activeScreen === 'sessions' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Manage session hall statuses and report operational or seating problems immediately to the committee.
                </p>
                <div style={{ marginBottom: '1.25rem' }}>
                  <button type="button" onClick={loadSessions} disabled={sessionsLoading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
                    {sessionsLoading ? 'Loading…' : 'Refresh Sessions Schedule'}
                  </button>
                </div>
                {sessionsError && <div style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '1rem' }}>{sessionsError}</div>}
                {sessionsLoading ? (
                  <div style={{ color: 'var(--muted)' }}>Loading sessions...</div>
                ) : sessionsList.length === 0 ? (
                  <div style={{ color: 'var(--muted)' }}>No conference sessions scheduled yet.</div>
                ) : (
                  sessionsList.map((s) => (
                    <div key={s.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                        <div>
                          <h4 style={{ color: 'var(--navy-900)', fontWeight: 700, margin: '0 0 0.3rem 0' }}>{s.title}</h4>
                          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Hall: <strong>{s.hall}</strong> | Timing: {s.timing}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--burgundy)', marginTop: '0.3rem' }}>
                            Status: <strong>{s.status}</strong> {s.problem_report ? <span style={{ color: '#DC2626' }}>| Issue: {s.problem_report}</span> : null}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            disabled={updatingSessionId === s.id}
                            onClick={async () => {
                              setUpdatingSessionId(s.id);
                              try {
                                await api.patch(`/volunteers/sessions/${s.id}/status`, { status: 'RUNNING', problemReport: null });
                                showToast('success', 'Session status set to RUNNING.');
                                await loadSessions();
                              } catch (err: any) {
                                showToast('error', err?.message || 'Failed to update session.');
                              } finally {
                                setUpdatingSessionId(null);
                              }
                            }}
                            className="btn-primary"
                            style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', background: '#10B981', borderColor: '#10B981' }}
                          >
                            Set Running
                          </button>
                          <button
                            type="button"
                            onClick={() => { setProblemSessionId(problemSessionId === s.id ? null : s.id); setProblemText(s.problem_report || ''); }}
                            className="btn-secondary"
                            style={{ padding: '0.35rem 0.85rem', fontSize: '0.75rem', color: '#DC2626', borderColor: '#FECACA' }}
                          >
                            Report Problem
                          </button>
                        </div>
                      </div>
                      {problemSessionId === s.id && (
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault();
                            if (!problemText.trim()) return;
                            setUpdatingSessionId(s.id);
                            try {
                              await api.patch(`/volunteers/sessions/${s.id}/status`, { status: 'ISSUE_REPORTED', problemReport: problemText.trim() });
                              setProblemSessionId(null);
                              setProblemText('');
                              showToast('success', 'Session problem reported to committee.');
                              await loadSessions();
                            } catch (err: any) {
                              showToast('error', err?.message || 'Failed to report problem.');
                            } finally {
                              setUpdatingSessionId(null);
                            }
                          }}
                          style={{ marginTop: '0.75rem', display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}
                        >
                          <input type="text" value={problemText} onChange={(e) => setProblemText(e.target.value)} placeholder="Describe hall/seating issue..." className="form-control-custom" style={{ flex: 1 }} required />
                          <button type="submit" disabled={updatingSessionId === s.id} className="btn-primary" style={{ fontSize: '0.75rem', backgroundColor: '#DC2626', borderColor: '#DC2626' }}>Submit Issue</button>
                        </form>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {activeScreen === 'avit' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Create technical requests by hall, accept pending requests, and mark them resolved. Admins monitor all tickets.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!avitDesc.trim() || avitSubmitting) return;
                    setAvitSubmitting(true);
                    try {
                      await api.post('/volunteers/avit', { hall: avitHall, issueDesc: avitDesc.trim() });
                      setAvitDesc('');
                      showToast('success', 'AV/IT support request submitted.');
                      await loadAvit();
                    } catch (err: any) {
                      showToast('error', err?.message || 'Failed to submit AV/IT request.');
                    } finally {
                      setAvitSubmitting(false);
                    }
                  }}
                  style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
                >
                  <select value={avitHall} onChange={(e) => setAvitHall(e.target.value)} className="form-control-custom" style={{ width: '160px' }}>
                    <option value="Hall A">Hall A (CS/AI)</option>
                    <option value="Hall B">Hall B (Civil/Mech)</option>
                    <option value="Hall C">Hall C (Auditorium)</option>
                    <option value="Hall D">Hall D (Seminar Hall)</option>
                  </select>
                  <input type="text" value={avitDesc} onChange={(e) => setAvitDesc(e.target.value)} placeholder="Describe AV/IT issue (e.g. Projector or mic issue)..." className="form-control-custom" style={{ flex: 1, minWidth: '220px' }} required />
                  <button type="submit" disabled={avitSubmitting} className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                    {avitSubmitting ? 'Submitting…' : 'Create Request'}
                  </button>
                </form>

                <div style={{ marginBottom: '1rem' }}>
                  <button type="button" onClick={loadAvit} disabled={avitLoading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
                    {avitLoading ? 'Loading…' : 'Refresh AV/IT Tickets'}
                  </button>
                </div>
                {avitError && <div style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '1rem' }}>{avitError}</div>}
                {avitLoading ? (
                  <div style={{ color: 'var(--muted)' }}>Loading AV/IT requests...</div>
                ) : avitList.length === 0 ? (
                  <div style={{ color: 'var(--muted)' }}>No pending AV/IT requests.</div>
                ) : (
                  avitList.map((r) => (
                    <div key={r.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1rem', flexWrap: 'wrap' }}>
                        <div>
                          <h4 style={{ color: 'var(--navy-900)', fontWeight: 700, margin: '0 0 0.3rem 0' }}>{r.hall} — {r.issue_desc}</h4>
                          <div style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                            Status: <strong style={{ color: r.status === 'RESOLVED' ? '#10B981' : r.status === 'IN_PROGRESS' ? '#F59E0B' : '#EF4444' }}>{r.status}</strong>
                            {r.assigned_volunteer ? ` | Handled by: ${r.assigned_volunteer}` : ''}
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                          {r.status === 'PENDING' && (
                            <button
                              type="button"
                              disabled={updatingAvitId === r.id}
                              onClick={async () => {
                                setUpdatingAvitId(r.id);
                                try {
                                  await api.patch(`/volunteers/avit/${r.id}/status`, { status: 'IN_PROGRESS' });
                                  await loadAvit();
                                } catch (err: any) {
                                  showToast('error', err?.message || 'Failed to accept request.');
                                } finally {
                                  setUpdatingAvitId(null);
                                }
                              }}
                              className="btn-secondary"
                              style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem' }}
                            >
                              Accept Request
                            </button>
                          )}
                          {r.status !== 'RESOLVED' ? (
                            <button
                              type="button"
                              disabled={updatingAvitId === r.id}
                              onClick={async () => {
                                setUpdatingAvitId(r.id);
                                try {
                                  await api.patch(`/volunteers/avit/${r.id}/status`, { status: 'RESOLVED' });
                                  showToast('success', 'AV/IT ticket resolved.');
                                  await loadAvit();
                                } catch (err: any) {
                                  showToast('error', err?.message || 'Failed to resolve request.');
                                } finally {
                                  setUpdatingAvitId(null);
                                }
                              }}
                              className="btn-primary"
                              style={{ padding: '0.3rem 0.75rem', fontSize: '0.75rem', background: '#10B981', borderColor: '#10B981' }}
                            >
                              Mark Resolved
                            </button>
                          ) : (
                            <span style={{ color: '#10B981', fontWeight: 700, fontSize: '0.8rem' }}>✓ Resolved</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeScreen === 'hospitality' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  View scheduled guest arrivals and mark VIP participants or keynote speakers as Received upon arrival.
                </p>
                <div style={{ marginBottom: '1rem' }}>
                  <button type="button" onClick={loadHospitality} disabled={guestsLoading} className="btn-secondary" style={{ fontSize: '0.8125rem' }}>
                    {guestsLoading ? 'Loading…' : 'Refresh Guest Arrivals'}
                  </button>
                </div>
                {guestsError && <div style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '1rem' }}>{guestsError}</div>}
                {guestsLoading ? (
                  <div style={{ color: 'var(--muted)' }}>Loading guest arrivals...</div>
                ) : guestsList.length === 0 ? (
                  <div style={{ color: 'var(--muted)' }}>No guest arrivals scheduled yet.</div>
                ) : (
                  guestsList.map((g) => (
                    <div key={g.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
                        <div>
                          <h4 style={{ color: 'var(--navy-900)', fontWeight: 700, margin: '0 0 0.3rem 0' }}>{g.guest_name}</h4>
                          <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Affiliation: <strong>{g.affiliation}</strong> | Arrival Time: {g.arrival_time}</div>
                          <div style={{ fontSize: '0.78rem', color: g.is_received ? '#10B981' : '#D97706', marginTop: '0.3rem' }}>
                            Status: <strong>{g.is_received ? `Received by ${g.received_by}` : 'Pending Arrival'}</strong>
                          </div>
                        </div>
                        <div>
                          {!g.is_received ? (
                            <button
                              type="button"
                              disabled={receivingGuestId === g.id}
                              onClick={async () => {
                                setReceivingGuestId(g.id);
                                try {
                                  await api.patch(`/volunteers/hospitality/${g.id}/receive`, {});
                                  showToast('success', `Marked ${g.guest_name} as Received.`);
                                  await loadHospitality();
                                } catch (err: any) {
                                  showToast('error', err?.message || 'Failed to mark guest received.');
                                } finally {
                                  setReceivingGuestId(null);
                                }
                              }}
                              className="btn-primary"
                              style={{ padding: '0.4rem 1rem', fontSize: '0.8rem', background: '#10B981', borderColor: '#10B981' }}
                            >
                              {receivingGuestId === g.id ? 'Updating…' : 'Mark Received ✓'}
                            </button>
                          ) : (
                            <span style={{ color: '#10B981', fontWeight: 800, fontSize: '0.85rem' }}>✓ Received</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeScreen === 'photos' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Upload conference session highlights and campus photography (JPEG/PNG/WEBP, max 5 MB). Submitted photos go to admin moderation.
                </p>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!photoFile || !photoTitle.trim() || photoUploading) return;
                    setPhotoUploading(true);
                    setPhotosError(null);
                    try {
                      const fd = new FormData();
                      fd.append('photo', photoFile);
                      fd.append('title', photoTitle.trim());
                      fd.append('sessionTag', photoSessionTag.trim() || 'General Session');
                      await api.post('/volunteers/photos', fd);
                      setPhotoFile(null);
                      setPhotoTitle('');
                      showToast('success', 'Photo uploaded for admin moderation.');
                      await loadPhotos();
                    } catch (err: any) {
                      setPhotosError(err?.message || 'Failed to upload photo.');
                      showToast('error', err?.message || 'Failed to upload photo.');
                    } finally {
                      setPhotoUploading(false);
                    }
                  }}
                  style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '1.75rem', textAlign: 'center', backgroundColor: 'var(--surface-alt)', marginBottom: '1.5rem' }}
                >
                  <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setPhotoFile(e.target.files?.[0] || null)} style={{ marginBottom: '1rem' }} required />
                  <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap', marginBottom: '1rem' }}>
                    <input type="text" value={photoTitle} onChange={(e) => setPhotoTitle(e.target.value)} placeholder="Session title & caption..." className="form-control-custom" style={{ maxWidth: '300px' }} required />
                    <input type="text" value={photoSessionTag} onChange={(e) => setPhotoSessionTag(e.target.value)} placeholder="Session tag" className="form-control-custom" style={{ maxWidth: '200px' }} required />
                  </div>
                  <button type="submit" disabled={photoUploading || !photoFile || !photoTitle.trim()} className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                    {photoUploading ? 'Uploading…' : 'Upload Photo for Review'}
                  </button>
                </form>

                {photosError && <div style={{ color: '#DC2626', fontSize: '0.85rem', marginBottom: '1rem' }}>{photosError}</div>}
                {photosLoading ? (
                  <div style={{ color: 'var(--muted)' }}>Loading uploaded photos...</div>
                ) : photosList.length === 0 ? (
                  <div style={{ color: 'var(--muted)' }}>No photos uploaded yet.</div>
                ) : (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1rem' }}>
                    {photosList.map((ph) => (
                      <div key={ph.id} style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', overflow: 'hidden' }}>
                        {ph.photo_url && <img src={ph.photo_url} alt={ph.title} style={{ width: '100%', height: '140px', objectFit: 'cover' }} />}
                        <div style={{ padding: '0.75rem' }}>
                          <div style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--navy-900)' }}>{ph.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{ph.session_tag} • {ph.status}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

          </div>
        ) : null}

        {/* Check-In & Badge Desk Duty Panel (If Authorized) */}
        {volunteer.assignedPermissions.some(p => p.toLowerCase().includes('check-in') || p.toLowerCase().includes('badge')) && (
          <div id="duty-section-checkin" style={{ background: 'var(--surface)', border: '2px solid var(--accent-gold)', borderRadius: '20px', padding: '2rem', marginBottom: '2.5rem', boxShadow: '0 6px 25px rgba(245, 158, 11, 0.12)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', flexWrap: 'wrap', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '42px', height: '42px', borderRadius: '12px', background: 'var(--amber-50)', color: 'var(--accent-gold)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <QrCode size={22} />
                </div>
                <div>
                  <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
                    Duty Active: Check-In & Badge Desk
                  </h3>
                  <div style={{ fontSize: '0.8rem', color: 'var(--muted)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                    Scan participant QR pass, upload a QR photo, or enter pass/registration code below.
                  </div>
                </div>
              </div>

              <div style={{ background: 'var(--navy-900)', color: '#FFFFFF', padding: '0.5rem 1.15rem', borderRadius: '50px', fontSize: '0.825rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 12px rgba(11,31,58,0.2)' }}>
                Today&apos;s Checked-In: {checkedInCount === null ? '—' : checkedInCount}
              </div>
            </div>

            <QrScannerWidget idPrefix="active-checkin-qr" onCheckedIn={fetchCheckinStats} />
          </div>
        )}

        {/* Virtual Volunteer ID Card Section */}
        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--burgundy)', marginBottom: '1rem' }}>
            Official Virtual Volunteer ID Card
          </h3>

          {/* Printable ID Card Container */}
          <div
            id="volunteer-id-card-printable"
            ref={cardRef}
            style={{
              width: '100%',
              maxWidth: '480px',
              margin: '0 auto 1.5rem auto',
              background: 'linear-gradient(135deg, #7A1F3D 0%, #BE185D 100%)',
              border: '2px solid var(--gold-bright)',
              borderRadius: '24px',
              padding: '2rem',
              color: '#FFFFFF',
              boxShadow: '0 14px 35px rgba(190, 24, 93, 0.28)',
              position: 'relative',
              overflow: 'hidden',
              textAlign: 'left'
            }}
          >
            {/* Top Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.2)', paddingBottom: '1rem', marginBottom: '1.5rem', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: 1 }}>
                <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: '#FFFFFF', border: '2px solid var(--gold-bright)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.15)' }}>
                  <EtimsLogo variant="icon" width={34} height={34} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.15rem', fontWeight: 800, color: '#FFFFFF', whiteSpace: 'nowrap' }}>ETIMS 2027</div>
                  <div style={{ fontSize: '0.625rem', color: '#FCD34D', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em', whiteSpace: 'nowrap' }}>NSIT BIHTA, PATNA</div>
                </div>
              </div>

              <div style={{ backgroundColor: 'var(--brand-rose)', color: '#FFFFFF', padding: '0.25rem 0.85rem', borderRadius: '50px', fontSize: '0.6875rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', textTransform: 'uppercase', flexShrink: 0, whiteSpace: 'nowrap' }}>
                STUDENT CORPS
              </div>
            </div>

            {/* Middle Profile Row */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '84px', height: '84px', borderRadius: '50%', overflow: 'hidden', border: '2px solid var(--gold-bright)', position: 'relative', background: '#1E293B', flexShrink: 0 }}>
                {volunteer.photoUrl ? (
                  <img src={volunteer.photoUrl} alt={volunteer.fullName} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#FFFFFF', fontWeight: 700, fontSize: '1.4rem', fontFamily: '"Playfair Display", Georgia, serif' }}>
                    {volunteer.fullName.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                )}
              </div>

              <div style={{ minWidth: 0, flex: 1 }}>
                <h4 style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: '#FFFFFF', margin: '0 0 0.2rem 0', wordBreak: 'normal', overflowWrap: 'break-word' }}>
                  {volunteer.fullName}
                </h4>
                <div style={{ fontSize: '0.8rem', color: '#FCD34D', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '0.2rem' }}>
                  Roll No: {volunteer.rollNumber}
                </div>
                <div style={{ fontSize: '0.775rem', color: '#FCE7F3', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  {volunteer.course} — {volunteer.branch}
                </div>
              </div>
            </div>

            {/* Details Box */}
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', border: '1px solid rgba(255, 255, 255, 0.2)', borderRadius: '12px', padding: '1rem', fontSize: '0.7875rem', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#FCE7F3' }}>Session:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 600 }}>{volunteer.session}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#FCE7F3' }}>Email ID:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{volunteer.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#FCE7F3' }}>ID Card Ref:</span>
                <span style={{ color: '#FDE68A', fontWeight: 700 }}>{volunteer.id}</span>
              </div>
            </div>

            {/* Footer Signoff */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.675rem', color: '#FCE7F3', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
              <div>
                <strong style={{ color: '#FFFFFF' }}>Netaji Subhas Institute of Technology</strong>
                <div>Amhara, Bihta, Patna – 801106</div>
              </div>
              <div style={{ textAlign: 'right', color: '#34D399', fontWeight: 700 }}>
                ✓ OFFICIAL VOLUNTEER
              </div>
            </div>

          </div>

          {/* Download Buttons */}
          <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={handleDownloadVolunteerIdPdf}
              disabled={downloadingVolIdPdf}
              style={{
                background: 'linear-gradient(135deg, #7A1F3D, #9D174D)',
                color: '#FFFFFF',
                border: 'none',
                padding: '0.75rem 1.75rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: downloadingVolIdPdf ? 'not-allowed' : 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(122, 31, 61, 0.25)'
              }}
            >
              <Download size={16} />
              <span>{downloadingVolIdPdf ? 'Preparing PDF…' : 'Download Volunteer ID (PDF)'}</span>
            </button>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                background: 'linear-gradient(135deg, #F472B6, #BE185D)',
                color: '#FFFFFF',
                border: 'none',
                padding: '0.75rem 1.75rem',
                borderRadius: '50px',
                fontWeight: 700,
                fontSize: '0.875rem',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.5rem',
                fontFamily: '"Plus Jakarta Sans", sans-serif',
                boxShadow: '0 4px 15px rgba(190, 24, 93, 0.28)'
              }}
            >
              <Printer size={16} />
              <span>Print / Save ID Card</span>
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
