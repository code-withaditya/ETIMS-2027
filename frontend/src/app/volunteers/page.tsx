'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { Users, Award, Download, Printer, ArrowRight, ShieldCheck, CheckCircle2, UserCheck, LogOut } from 'lucide-react';
import { EtimsLogo } from '@/components/EtimsLogo';

export default function VolunteerDashboardPage() {
  const router = useRouter();
  const [volunteer, setVolunteer] = useState<VolunteerApplication | null>(null);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('etims2027_current_volunteer');
      if (stored) {
        setVolunteer(JSON.parse(stored));
      }
    } catch {
      // ignore
    }
  }, []);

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
  };

  const handlePrint = () => {
    window.print();
  };

  if (!volunteer) {
    return (
      <div style={{ padding: '4rem 1rem', backgroundColor: 'var(--bg, #F8FAFC)', minHeight: '90vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '24px', padding: '2.5rem', maxWidth: '460px', width: '100%', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#D97706', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem auto' }}>
              <Users size={28} />
            </div>
            <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.75rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '0.35rem' }}>
              Volunteer Portal Login
            </h1>
            <p style={{ fontFamily: '"Newsreader", Georgia, serif', fontSize: '0.95rem', color: 'var(--muted, #475569)', margin: 0 }}>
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
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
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
              <label className="form-label" style={{ fontSize: '0.8125rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)' }}>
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
                background: '#F59E0B',
                color: '#0F172A',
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
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)',
                marginTop: '0.5rem'
              }}
            >
              <span>Sign In as Volunteer</span>
              <ArrowRight size={16} />
            </button>
          </form>

          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.825rem', fontFamily: '"Plus Jakarta Sans", sans-serif', color: 'var(--muted)' }}>
            Not registered yet?{' '}
            <Link href="/volunteers/register" style={{ color: '#2563EB', fontWeight: 700, textDecoration: 'none' }}>
              Register as NSIT Volunteer →
            </Link>
          </div>

        </div>
      </div>
    );
  }

  return (
    <div style={{ padding: '3.5rem 0 5rem 0', backgroundColor: 'var(--bg, #F8FAFC)' }}>
      <div className="container-custom" style={{ maxWidth: '850px' }}>
        
        {/* Top Bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge-pill badge-green" style={{ marginBottom: '0.4rem' }}>NSIT Student Corps</span>
            <h1 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '2rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
              Welcome, {volunteer.fullName}
            </h1>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            style={{
              background: 'var(--surface, #FFFFFF)',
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
        <div style={{ background: 'var(--surface, #FFFFFF)', border: '1px solid var(--border, #E2E8F0)', borderRadius: '20px', padding: '2rem', marginBottom: '2.5rem', boxShadow: '0 4px 20px rgba(0,0,0,0.03)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
            <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'rgba(37, 99, 235, 0.12)', color: '#2563EB', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.35rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', margin: 0 }}>
                Assigned Conference Duties & Permissions
              </h3>
              <div style={{ fontSize: '0.8rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                Authorized operational roles for ETIMS 2027 at NSIT Bihta
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
            {volunteer.assignedPermissions.map((perm, idx) => (
              <div key={idx} style={{ background: 'rgba(245, 158, 11, 0.1)', color: '#B45309', border: '1px solid rgba(245, 158, 11, 0.3)', padding: '0.4rem 1rem', borderRadius: '50px', fontSize: '0.825rem', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                ✓ {perm}
              </div>
            ))}
          </div>
        </div>

        {/* Virtual Volunteer ID Card Section */}
        <div style={{ marginBottom: '2rem', textAlign: 'center' }}>
          <h3 style={{ fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif', fontSize: '1.5rem', fontWeight: 700, color: 'var(--navy-900, #0B1F3A)', marginBottom: '1rem' }}>
            Official Virtual Volunteer ID Card
          </h3>

          {/* Printable ID Card Container */}
          <div
            ref={cardRef}
            style={{
              width: '100%',
              maxWidth: '480px',
              margin: '0 auto 1.5rem auto',
              background: 'linear-gradient(135deg, #0B1F3A 0%, #101D30 100%)',
              border: '2px solid #F59E0B',
              borderRadius: '24px',
              padding: '2rem',
              color: '#FFFFFF',
              boxShadow: '0 12px 35px rgba(11, 31, 58, 0.3)',
              position: 'relative',
              overflow: 'hidden',
              textAlign: 'left'
            }}
          >
            {/* Top Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.15)', paddingBottom: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#0B1F3A', border: '1px solid #F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <EtimsLogo variant="icon" width={26} height={26} />
                </div>
                <div>
                  <div style={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1rem', fontWeight: 800, color: '#FFFFFF' }}>ETIMS 2027</div>
                  <div style={{ fontSize: '0.6rem', color: '#FCD34D', fontWeight: 700, fontFamily: '"Plus Jakarta Sans", sans-serif', letterSpacing: '0.05em' }}>NSIT BIHTA, PATNA</div>
                </div>
              </div>

              <div style={{ backgroundColor: '#F59E0B', color: '#0F172A', padding: '0.2rem 0.75rem', borderRadius: '50px', fontSize: '0.6875rem', fontWeight: 800, fontFamily: '"Plus Jakarta Sans", sans-serif', textTransform: 'uppercase' }}>
                STUDENT CORPS
              </div>
            </div>

            {/* Middle Profile Row */}
            <div style={{ display: 'flex', gap: '1.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div style={{ width: '84px', height: '84px', borderRadius: '50%', overflow: 'hidden', border: '2px solid #F59E0B', position: 'relative', background: '#1E293B', flexShrink: 0 }}>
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
                <div style={{ fontSize: '0.775rem', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
                  {volunteer.course} — {volunteer.branch}
                </div>
              </div>
            </div>

            {/* Details Box */}
            <div style={{ backgroundColor: 'rgba(255, 255, 255, 0.05)', border: '1px solid rgba(255, 255, 255, 0.1)', borderRadius: '12px', padding: '1rem', fontSize: '0.7875rem', fontFamily: '"Plus Jakarta Sans", sans-serif', marginBottom: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94A3B8' }}>Session:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 600 }}>{volunteer.session}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94A3B8' }}>Email ID:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 600, fontFamily: 'var(--font-mono)' }}>{volunteer.email}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#94A3B8' }}>ID Card Ref:</span>
                <span style={{ color: '#F59E0B', fontWeight: 700 }}>{volunteer.id}</span>
              </div>
            </div>

            {/* Footer Signoff */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '0.675rem', color: '#94A3B8', fontFamily: '"Plus Jakarta Sans", sans-serif' }}>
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
                background: '#F59E0B',
                color: '#0F172A',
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
                boxShadow: '0 4px 15px rgba(245, 158, 11, 0.35)'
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
