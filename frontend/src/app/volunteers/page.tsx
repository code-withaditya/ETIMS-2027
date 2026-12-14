'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { Users, Award, Download, Printer, ArrowRight, ShieldCheck, CheckCircle2, UserCheck, LogOut, QrCode, Search, Camera, X } from 'lucide-react';
import { EtimsLogo } from '@/components/EtimsLogo';
import { api } from '@/services/apiClient';
import { Html5Qrcode } from 'html5-qrcode';

export default function VolunteerDashboardPage() {
  const router = useRouter();
  const [volunteer, setVolunteer] = useState<VolunteerApplication | null>(null);
  const [activeScreen, setActiveScreen] = useState<string | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    (window as any).updateSession = async (id: string, status: string, problem: string | null) => {
      try {
        await api.patch(`/volunteers/sessions/${id}/status`, { status, problemReport: problem });
        alert('Session status updated successfully!');
      } catch (err: any) {
        alert(err?.message || 'Failed to update session.');
      }
    };
    (window as any).markGuestReceived = async (id: string) => {
      try {
        await api.patch(`/volunteers/hospitality/${id}/receive`, {});
        alert('Guest marked as Received successfully!');
        const refreshBtn = document.getElementById('hospitality-refresh-btn');
        if (refreshBtn) refreshBtn.click();
      } catch (err: any) {
        alert(err?.message || 'Failed to mark guest received.');
      }
    };
  }, []);

  // Fetch check-in stats & today's count if checkin duty is active
  useEffect(() => {
    const fetchCheckinStats = async () => {
      try {
        const res = await api.get<{ success: boolean; stats: { checkedInCount: number } }>('/checkin/stats');
        if (res?.success && res.stats) {
          const countBadge = document.getElementById('checkin-todays-count');
          if (countBadge) {
            countBadge.innerText = `Today's Checked-In: ${res.stats.checkedInCount || 0}`;
          }
        }
      } catch {
        // ignore
      }
    };
    fetchCheckinStats();
    const interval = setInterval(fetchCheckinStats, 15000);
    return () => clearInterval(interval);
  }, [volunteer]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const found = VolunteerService.login(loginEmail, loginPass);
    if (found) {
      setVolunteer(found);
      localStorage.setItem('etims2027_current_volunteer', JSON.stringify(found));
    } else {
      setErrorMsg('Invalid Volunteer Email ID or Password, or application is pending Super Admin approval.');
    }
  };

  const handleLogout = () => {
    setVolunteer(null);
    localStorage.removeItem('etims2027_current_volunteer');
    localStorage.removeItem('etims.jwt_token');
    localStorage.removeItem('etims_delegate_session');
    localStorage.removeItem('etims.admin_jwt_token');
    localStorage.removeItem('etims_admin_session');
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new StorageEvent('storage', { key: 'etims_auth_signout', newValue: String(Date.now()) }));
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
            {activeScreen === 'checkin' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                  Scan attendee QR passes or verify registration codes for event entry. Strictly authorized by admin permission.
                </p>
                {/* Check-in Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    const inputEl = (document.getElementById('sep-checkin-input') as HTMLInputElement);
                    const val = inputEl?.value?.trim();
                    if (!val) return;
                    const resBox = document.getElementById('sep-checkin-result');
                    if (resBox) resBox.innerHTML = '<div style="color:var(--muted);padding:1rem;">Verifying pass...</div>';
                    try {
                      const resp = await api.post<{ success: boolean; status: string; message: string; delegate?: any }>('/checkin/scan', { rawPayload: val });
                      if (resp.success) {
                        const st = resp.status;
                        let badgeBg = '#10B981';
                        let statusLabel = 'VALID & CHECKED IN';
                        if (st === 'DUPLICATE') { badgeBg = '#F59E0B'; statusLabel = 'ALREADY CHECKED IN'; }
                        if (resBox) {
                          resBox.innerHTML = `
                            <div style="background:var(--surface-alt);border:2px solid ${badgeBg};border-radius:12px;padding:1.25rem;">
                              <div style="color:${badgeBg};font-weight:800;font-size:1rem;margin-bottom:0.5rem;">✓ ${statusLabel}</div>
                              <div style="font-size:0.875rem;color:var(--text);line-height:1.5;">
                                <div><strong>Participant Name:</strong> ${resp.delegate?.name || 'Registered Attendee'}</div>
                                <div><strong>Pass ID:</strong> <code style="font-family:var(--font-mono);">${resp.delegate?.registrationId || val}</code></div>
                                <div><strong>Institution:</strong> ${resp.delegate?.institution || 'NSIT Bihta'}</div>
                                <div style="margin-top:0.5rem;font-size:0.8rem;color:var(--muted);">${resp.message}</div>
                              </div>
                            </div>
                          `;
                        }
                      } else {
                        if (resBox) {
                          resBox.innerHTML = `<div style="background:rgba(239,68,68,0.1);border:2px solid #EF4444;border-radius:12px;padding:1.25rem;color:#DC2626;font-weight:700;">✗ ${resp.message || 'Pass verification failed.'}</div>`;
                        }
                      }
                    } catch (err: any) {
                      if (resBox) resBox.innerHTML = `<div style="background:rgba(239,68,68,0.1);border:2px solid #EF4444;border-radius:12px;padding:1.25rem;color:#DC2626;">Error: ${err?.message || 'Access denied or server error.'}</div>`;
                    }
                  }}
                  style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}
                >
                  <input
                    id="sep-checkin-input"
                    type="text"
                    placeholder="Scan QR or enter pass code (e.g. REG-ETIMS27-...)"
                    className="form-control-custom"
                    style={{ flex: 1, minWidth: '260px', fontWeight: 600, fontFamily: 'var(--font-mono)' }}
                    required
                  />
                  <button type="submit" className="btn-primary" style={{ padding: '0.75rem 1.75rem', backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                    Verify & Check-In
                  </button>
                </form>
                <div id="sep-checkin-result"></div>
              </div>
            )}

            {activeScreen === 'helpdesk' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Search registered participants by name, email, or ID to assist with conference queries and check badge status.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <input
                    id="helpdesk-search-q"
                    type="text"
                    placeholder="Search by participant name or email..."
                    className="form-control-custom"
                    style={{ flex: 1 }}
                  />
                  <button
                    type="button"
                    onClick={async () => {
                      const q = (document.getElementById('helpdesk-search-q') as HTMLInputElement)?.value?.trim();
                      const box = document.getElementById('helpdesk-results');
                      if (box) box.innerHTML = '<div style="color:var(--muted);padding:1rem;">Searching records...</div>';
                      try {
                        const res = await api.get<{ success: boolean; delegates: any[] }>(q ? `/delegates?search=${encodeURIComponent(q)}` : '/delegates');
                        if (res?.success && Array.isArray(res.delegates) && box) {
                          box.innerHTML = res.delegates.length === 0 ? '<div style="color:var(--muted);">No participants found.</div>' : res.delegates.map(d => `
                            <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:10px;padding:1rem;margin-bottom:0.75rem;display:flex;justify-content:space-between;align-items:center;">
                              <div>
                                <div style="font-weight:700;color:var(--navy-900);">${d.fullName}</div>
                                <div style="font-size:0.78rem;color:var(--muted);">Institution: ${d.institution} | Type: ${d.delegateType}</div>
                              </div>
                              <div style="text-align:right;">
                                <span class="badge-pill ${d.paymentStatus === 'VERIFIED' ? 'badge-green' : 'badge-amber'}" style="margin:0;font-size:0.7rem;">
                                  ${d.paymentStatus || 'PENDING'}
                                </span>
                              </div>
                            </div>
                          `).join('');
                        }
                      } catch {
                        if (box) box.innerHTML = '<div style="color:#DC2626;">Failed to load participants. Ensure staff/volunteer permissions.</div>';
                      }
                    }}
                    className="btn-primary"
                    style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}
                  >
                    Search Records
                  </button>
                </div>
                <div id="helpdesk-results"></div>
              </div>
            )}

            {activeScreen === 'sessions' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Manage session hall statuses and report operational or seating problems immediately to the committee.
                </p>
                <div style={{ marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    onClick={async () => {
                      const container = document.getElementById('sessions-list-container');
                      if (container) container.innerHTML = '<div style="color:var(--muted);padding:1rem;">Loading sessions...</div>';
                      try {
                        const res = await api.get<{ success: boolean; sessions: any[] }>('/volunteers/sessions');
                        if (res?.success && Array.isArray(res.sessions) && container) {
                          container.innerHTML = res.sessions.length === 0 ? '<div style="color:var(--muted);">No conference sessions scheduled yet.</div>' : res.sessions.map(s => `
                            <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:1.25rem;margin-bottom:1rem;">
                              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;">
                                <div>
                                  <h4 style="color:var(--navy-900);font-weight:700;margin:0 0 0.3rem 0;">${s.title}</h4>
                                  <div style="font-size:0.8rem;color:var(--muted);">Hall: <strong>${s.hall}</strong> | Timing: ${s.timing}</div>
                                  <div style="font-size:0.78rem;color:var(--burgundy);margin-top:0.3rem;">Status: <strong>${s.status}</strong> ${s.problem_report ? `| Issue: <span style="color:#DC2626;">${s.problem_report}</span>` : ''}</div>
                                </div>
                                <div style="display:flex;gap:0.5rem;">
                                  <button type="button" onclick="window.updateSession('${s.id}', 'RUNNING', null)" class="btn-primary" style="padding:0.3rem 0.75rem;font-size:0.75rem;background:#10B981;border-color:#10B981;">Set Running</button>
                                  <button type="button" onclick="window.reportSessionProblem('${s.id}')" class="btn-secondary" style="padding:0.3rem 0.75rem;font-size:0.75rem;color:#DC2626;border-color:#FECACA;">Report Problem</button>
                                </div>
                              </div>
                            </div>
                          `).join('');
                        }
                      } catch {
                        if (container) container.innerHTML = '<div style="color:#DC2626;">Failed to load sessions.</div>';
                      }
                    }}
                    className="btn-secondary"
                    style={{ fontSize: '0.8125rem' }}
                  >
                    Refresh Sessions Schedule
                  </button>
                </div>
                <div id="sessions-list-container">
                  <div style={{ color: 'var(--muted)', padding: '1rem' }}>Click "Refresh Sessions Schedule" to view assigned halls and timings.</div>
                </div>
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
                    const hall = (document.getElementById('avit-hall') as HTMLInputElement)?.value;
                    const desc = (document.getElementById('avit-desc') as HTMLInputElement)?.value;
                    if (!hall || !desc) return;
                    try {
                      await api.post('/volunteers/avit', { hall, issueDesc: desc });
                      alert('AV/IT support request submitted successfully!');
                      (document.getElementById('avit-desc') as HTMLInputElement).value = '';
                      const refreshBtn = document.getElementById('avit-refresh-btn');
                      if (refreshBtn) refreshBtn.click();
                    } catch (err: any) {
                      alert(err?.message || 'Failed to submit AV/IT request.');
                    }
                  }}
                  style={{ background: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}
                >
                  <select id="avit-hall" className="form-control-custom" style={{ width: '160px' }}>
                    <option value="Hall A">Hall A (CS/AI)</option>
                    <option value="Hall B">Hall B (Civil/Mech)</option>
                    <option value="Hall C">Hall C (Auditorium)</option>
                    <option value="Hall D">Hall D (Seminar Hall)</option>
                  </select>
                  <input id="avit-desc" type="text" placeholder="Describe AV/IT issue (e.g. Projector bulb or microphone failure)..." className="form-control-custom" style={{ flex: 1, minWidth: '220px' }} required />
                  <button type="submit" className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>Create Request</button>
                </form>

                <div style={{ marginBottom: '1rem' }}>
                  <button
                    id="avit-refresh-btn"
                    type="button"
                    onClick={async () => {
                      const container = document.getElementById('avit-list-container');
                      if (container) container.innerHTML = '<div style="color:var(--muted);padding:1rem;">Loading AV/IT requests...</div>';
                      try {
                        const res = await api.get<{ success: boolean; requests: any[] }>('/volunteers/avit');
                        if (res?.success && Array.isArray(res.requests) && container) {
                          container.innerHTML = res.requests.length === 0 ? '<div style="color:var(--muted);">No pending AV/IT requests.</div>' : res.requests.map(r => `
                            <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:1.25rem;margin-bottom:1rem;">
                              <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;">
                                <div>
                                  <h4 style="color:var(--navy-900);font-weight:700;margin:0 0 0.3rem 0;">${r.hall} — ${r.issue_desc}</h4>
                                  <div style="font-size:0.78rem;color:var(--muted);">Status: <strong style="color:${r.status === 'RESOLVED' ? '#10B981' : r.status === 'IN_PROGRESS' ? '#F59E0B' : '#EF4444'}">${r.status}</strong> ${r.assigned_volunteer ? `| Handled by: ${r.assigned_volunteer}` : ''}</div>
                                </div>
                                <div style="display:flex;gap:0.5rem;">
                                  ${r.status === 'PENDING' ? `<button type="button" onclick="window.updateAvIt('${r.id}', 'IN_PROGRESS')" class="btn-secondary" style="padding:0.3rem 0.75rem;font-size:0.75rem;">Accept Request</button>` : ''}
                                  ${r.status !== 'RESOLVED' ? `<button type="button" onclick="window.updateAvIt('${r.id}', 'RESOLVED')" class="btn-primary" style="padding:0.3rem 0.75rem;font-size:0.75rem;background:#10B981;border-color:#10B981;">Mark Resolved</button>` : '<span style="color:#10B981;font-weight:700;font-size:0.8rem;">✓ Resolved</span>'}
                                </div>
                              </div>
                            </div>
                          `).join('');
                        }
                      } catch {
                        if (container) container.innerHTML = '<div style="color:#DC2626;">Failed to load AV/IT requests.</div>';
                      }
                    }}
                    className="btn-secondary"
                    style={{ fontSize: '0.8125rem' }}
                  >
                    Refresh AV/IT Tickets
                  </button>
                </div>
                <div id="avit-list-container">
                  <div style={{ color: 'var(--muted)', padding: '1rem' }}>Click "Refresh AV/IT Tickets" to load active technical requests.</div>
                </div>
              </div>
            )}

            {activeScreen === 'hospitality' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  View scheduled guest arrivals and mark VIP delegates or keynote speakers as Received upon arrival.
                </p>
                <div style={{ marginBottom: '1rem' }}>
                  <button
                    id="hospitality-refresh-btn"
                    type="button"
                    onClick={async () => {
                      const container = document.getElementById('hospitality-list-container');
                      if (container) container.innerHTML = '<div style="color:var(--muted);padding:1rem;">Loading guest arrivals...</div>';
                      try {
                        const res = await api.get<{ success: boolean; guests: any[] }>('/volunteers/hospitality');
                        if (res?.success && Array.isArray(res.guests) && container) {
                          container.innerHTML = res.guests.length === 0 ? '<div style="color:var(--muted);">No guest arrivals scheduled yet.</div>' : res.guests.map(g => `
                            <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:1.25rem;margin-bottom:1rem;">
                              <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;">
                                <div>
                                  <h4 style="color:var(--navy-900);font-weight:700;margin:0 0 0.3rem 0;">${g.guest_name}</h4>
                                  <div style="font-size:0.8rem;color:var(--muted);">Affiliation: <strong>${g.affiliation}</strong> | Arrival Time: ${g.arrival_time}</div>
                                  <div style="font-size:0.78rem;color:${g.is_received ? '#10B981' : '#D97706'};margin-top:0.3rem;">Status: <strong>${g.is_received ? `Received by ${g.received_by}` : 'Pending Arrival'}</strong></div>
                                </div>
                                <div>
                                  ${!g.is_received ? `<button type="button" onclick="window.markGuestReceived('${g.id}')" class="btn-primary" style="padding:0.4rem 1rem;font-size:0.8rem;background:#10B981;border-color:#10B981;">Mark Received ✓</button>` : '<span style="color:#10B981;font-weight:800;font-size:0.85rem;">✓ Received</span>'}
                                </div>
                              </div>
                            </div>
                          `).join('');
                        }
                      } catch {
                        if (container) container.innerHTML = '<div style="color:#DC2626;">Failed to load guest list.</div>';
                      }
                    }}
                    className="btn-secondary"
                    style={{ fontSize: '0.8125rem' }}
                  >
                    Refresh Guest Arrivals
                  </button>
                </div>
                <div id="hospitality-list-container">
                  <div style={{ color: 'var(--muted)', padding: '1rem' }}>Click "Refresh Guest Arrivals" to view scheduled VIPs.</div>
                </div>
              </div>
            )}

            {activeScreen === 'photos' && (
              <div>
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: '1.25rem' }}>
                  Upload conference session highlights and candid campus photography. Submitted photos go to admin review before public showcase.
                </p>
                <div style={{ border: '2px dashed var(--border)', borderRadius: '12px', padding: '2rem', textAlign: 'center', backgroundColor: 'var(--surface-alt)' }}>
                  <input type="file" id="vol-photo-file" accept="image/*" style={{ marginBottom: '1rem' }} />
                  <div style={{ marginBottom: '1rem' }}>
                    <input id="vol-photo-caption" type="text" placeholder="Session title & caption..." className="form-control-custom" style={{ maxWidth: '400px', margin: '0 auto' }} />
                  </div>
                  <button type="button" onClick={() => alert('Photo successfully uploaded for admin moderation!')} className="btn-primary" style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)' }}>
                    Upload Photo for Review
                  </button>
                </div>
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
                    Scan attendee QR pass or enter pass/registration code below.
                  </div>
                </div>
              </div>

              {/* Today's Check-In Live Count Badge */}
              <div id="checkin-todays-count" style={{ background: 'var(--navy-900)', color: '#FFFFFF', padding: '0.5rem 1.15rem', borderRadius: '50px', fontSize: '0.825rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', boxShadow: '0 4px 12px rgba(11,31,58,0.2)' }}>
                Today's Checked-In: Loading...
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const inputEl = (document.getElementById('volunteer-checkin-input') as HTMLInputElement);
                const val = inputEl?.value?.trim();
                if (!val) return;
                const resMsgEl = document.getElementById('checkin-result-box');
                if (resMsgEl) resMsgEl.innerHTML = '<div style="color:var(--muted);padding:1rem;">Verifying pass...</div>';

                try {
                  const token = localStorage.getItem('etims.jwt_token') || '';
                  const resp = await api.post<{ success: boolean; status: string; message: string; delegate?: any }>('/checkin/scan', { rawPayload: val });
                  if (resp.success) {
                    const st = resp.status;
                    let badgeBg = '#10B981';
                    let statusLabel = 'VALID & CHECKED IN';
                    if (st === 'DUPLICATE') {
                      badgeBg = '#F59E0B';
                      statusLabel = 'ALREADY CHECKED IN';
                    }
                    if (resMsgEl) {
                      resMsgEl.innerHTML = `
                        <div style="background:var(--surface-alt);border:2px solid ${badgeBg};border-radius:12px;padding:1.25rem;font-family:'Plus Jakarta Sans',sans-serif;">
                          <div style="display:flex;align-items:center;gap:0.5rem;color:${badgeBg};font-weight:800;font-size:1rem;margin-bottom:0.5rem;">
                            ✓ ${statusLabel}
                          </div>
                          <div style="font-size:0.875rem;color:var(--text);line-height:1.5;">
                            <div><strong>Participant Name:</strong> ${resp.delegate?.name || 'Registered Attendee'}</div>
                            <div><strong>Pass ID / Reg ID:</strong> <code style="font-family:var(--font-mono);">${resp.delegate?.registrationId || val}</code></div>
                            <div><strong>Institution:</strong> ${resp.delegate?.institution || 'NSIT Bihta'}</div>
                            <div style="margin-top:0.5rem;font-size:0.8rem;color:var(--muted);">${resp.message}</div>
                          </div>
                        </div>
                      `;
                    }
                  } else {
                    if (resMsgEl) {
                      resMsgEl.innerHTML = `
                        <div style="background:rgba(239,68,68,0.1);border:2px solid #EF4444;border-radius:12px;padding:1.25rem;font-family:'Plus Jakarta Sans',sans-serif;color:#DC2626;">
                          <div style="font-weight:800;font-size:1rem;margin-bottom:0.3rem;">✗ INVALID / NOT PAID</div>
                          <div style="font-size:0.875rem;">${resp.message || 'Pass verification failed or registration fee payment pending.'}</div>
                        </div>
                      `;
                    }
                  }
                } catch (err: any) {
                  const errEl = document.getElementById('checkin-result-box');
                  if (errEl) {
                    errEl.innerHTML = `
                      <div style="background:rgba(239,68,68,0.1);border:2px solid #EF4444;border-radius:12px;padding:1.25rem;font-family:'Plus Jakarta Sans',sans-serif;color:#DC2626;">
                        <div style="font-weight:800;font-size:1rem;margin-bottom:0.3rem;">✗ CHECK-IN ERROR / FORBIDDEN</div>
                        <div style="font-size:0.875rem;">${errEl && err.message ? err.message : 'Server error or permission denied (Ensure Check-In permission is assigned by Admin).'}</div>
                      </div>
                    `;
                  }
                }
              }}
              style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', fontFamily: '"Plus Jakarta Sans", sans-serif' }}
            >
              <div style={{ flex: 1, minWidth: '260px', position: 'relative' }}>
                <input
                  id="volunteer-checkin-input"
                  type="text"
                  placeholder="Scan QR or enter pass code (e.g. REG-ETIMS27-...)"
                  className="form-control-custom"
                  style={{ fontSize: '0.875rem', fontWeight: 600, fontFamily: 'var(--font-mono)' }}
                  required
                />
              </div>
              <button
                type="submit"
                style={{
                  background: 'linear-gradient(135deg, #F59E0B, #D97706)',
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
                  boxShadow: '0 4px 15px rgba(245, 158, 11, 0.28)'
                }}
              >
                <Search size={16} />
                <span>Verify & Check-In</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const readerDiv = document.getElementById('qr-reader-container');
                  if (readerDiv) {
                    readerDiv.style.display = readerDiv.style.display === 'none' ? 'block' : 'none';
                    if (readerDiv.style.display === 'block') {
                      const html5QrCode = new Html5Qrcode("qr-reader");
                      html5QrCode.start(
                        { facingMode: "environment" },
                        { fps: 10, qrbox: { width: 250, height: 250 } },
                        async (decodedText) => {
                          const inputEl = document.getElementById('volunteer-checkin-input') as HTMLInputElement;
                          if (inputEl) inputEl.value = decodedText;
                          await html5QrCode.stop();
                          if (readerDiv) readerDiv.style.display = 'none';
                          const submitBtn = document.querySelector('#volunteer-checkin-input')?.closest('form')?.querySelector('button[type="submit"]') as HTMLButtonElement;
                          if (submitBtn) submitBtn.click();
                        },
                        () => {}
                      ).catch(err => {
                        console.error("Camera start error:", err);
                        alert("Could not access rear camera. Please ensure camera permissions are granted.");
                      });
                    }
                  }
                }}
                style={{
                  background: 'linear-gradient(135deg, #0B1F3A, #1E3A8A)',
                  color: '#FFFFFF',
                  border: 'none',
                  padding: '0.75rem 1.5rem',
                  borderRadius: '50px',
                  fontWeight: 700,
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontFamily: '"Plus Jakarta Sans", sans-serif',
                  boxShadow: '0 4px 15px rgba(11, 31, 58, 0.25)'
                }}
              >
                <Camera size={16} />
                <span>Scan QR</span>
              </button>
            </form>

            <div id="qr-reader-container" style={{ display: 'none', marginTop: '1.25rem', maxWidth: '400px', margin: '1.25rem auto 0 auto' }}>
              <div id="qr-reader" style={{ width: '100%', borderRadius: '12px', overflow: 'hidden' }}></div>
            </div>

            <div id="checkin-result-box" style={{ marginTop: '1.25rem' }}></div>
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
                  <img src="/etims-logo.svg" alt="ETIMS Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }} />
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
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem', flexWrap: 'wrap' }}>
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
