'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { X, UserPlus, LogIn, LayoutDashboard, User, LogOut, ChevronRight } from 'lucide-react';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

export const MobileMenu: React.FC<MobileMenuProps> = ({ isOpen, onClose }) => {
  const pathname = usePathname();
  const { session, profile, logout, isAuthenticated } = useDelegateAuth();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const conferenceLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/tracks', label: 'Tracks' },
    { href: '/important-dates', label: 'Schedule' },
    { href: '/committees', label: 'Committees' },
    { href: '/venue', label: 'Venue' },
    { href: '/contact', label: 'Contact' },
  ];

  const participateLinks = [
    { href: '/participant/submit-paper', label: 'Submit Paper' },
    { href: '/participant/register', label: 'Register' },
    { href: '/notices', label: 'Notices' },
  ];

  const verifyAdminLinks = [
    { href: '/verify-certificate', label: 'Verify Certificate' },
    { href: '/admin/login', label: 'Admin' },
  ];

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 2000,
        backgroundColor: 'rgba(15, 23, 42, 0.45)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        justifyContent: 'flex-end',
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '85%',
          maxWidth: '380px',
          height: '100%',
          backgroundColor: 'var(--surface)',
          borderLeft: '1px solid var(--border)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem',
          overflowY: 'auto',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1, overflow: 'hidden' }}>
            <img
              src="/etims-logo.png"
              alt="ETIMS 2027 Logo"
              style={{ height: '36px', width: 'auto', objectFit: 'contain', borderRadius: '50%' }}
            />
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 800, color: 'var(--burgundy)', fontSize: '0.95rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                ETIMS 2027
              </span>
              <div style={{ fontSize: '0.65rem', color: 'var(--accent-gold)', fontWeight: 700, fontFamily: 'var(--font-sans)' }}>
                NSIT Bihta, Patna
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            style={{
              background: 'var(--surface-alt)',
              border: '1px solid var(--border-strong)',
              borderRadius: '8px',
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--burgundy)',
            }}
          >
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '1.25rem 0', borderBottom: '1px solid var(--border)' }}>
          {isAuthenticated ? (
            <div style={{ backgroundColor: 'var(--brand-rose-soft)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-strong)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <User size={16} style={{ color: 'var(--brand-rose)' }} />
                <span style={{ fontWeight: 700, color: 'var(--burgundy)', fontSize: '0.9375rem', fontFamily: 'var(--font-sans)' }}>
                  {profile?.fullName || session?.email}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <Link
                  href="/participant"
                  onClick={onClose}
                  className="btn-primary"
                  style={{ flex: 1, padding: '0.45rem 0.75rem', fontSize: '0.8125rem' }}
                >
                  <LayoutDashboard size={13} />
                  Dashboard
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    onClose();
                  }}
                  style={{
                    padding: '0.4rem 0.75rem',
                    backgroundColor: 'transparent',
                    color: 'var(--red-600)',
                    border: '1px solid var(--red-600)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <LogOut size={13} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link
                href="/participant/login"
                onClick={onClose}
                className="btn-secondary"
                style={{ padding: '0.625rem', fontSize: '0.875rem' }}
              >
                <LogIn size={15} />
                Participant Login
              </Link>
              <Link
                href="/participant/signup"
                onClick={onClose}
                className="btn-primary"
                style={{ padding: '0.625rem', fontSize: '0.875rem' }}
              >
                <UserPlus size={15} />
                Register as Participant
              </Link>
            </div>
          )}
        </div>

        <nav style={{ padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '1rem', flex: 1 }}>
          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem', paddingLeft: '0.5rem' }}>
              Conference
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {conferenceLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.75rem',
                      borderRadius: 'var(--radius-md)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.875rem',
                      fontWeight: active ? 800 : 600,
                      color: active ? 'var(--burgundy)' : 'var(--text)',
                      backgroundColor: active ? 'var(--indigo-soft)' : 'transparent',
                      textDecoration: 'none',
                      minHeight: '44px',
                    }}
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={15} style={{ color: active ? 'var(--burgundy)' : 'var(--muted)' }} />
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem', paddingLeft: '0.5rem' }}>
              Participate
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {participateLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.75rem',
                      borderRadius: 'var(--radius-md)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.875rem',
                      fontWeight: active ? 800 : 600,
                      color: active ? 'var(--burgundy)' : 'var(--text)',
                      backgroundColor: active ? 'var(--indigo-soft)' : 'transparent',
                      textDecoration: 'none',
                      minHeight: '44px',
                    }}
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={15} style={{ color: active ? 'var(--burgundy)' : 'var(--muted)' }} />
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '0.35rem', paddingLeft: '0.5rem' }}>
              Verify &amp; Admin
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              {verifyAdminLinks.map((link) => {
                const active = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={onClose}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '0.65rem 0.75rem',
                      borderRadius: 'var(--radius-md)',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.875rem',
                      fontWeight: active ? 800 : 600,
                      color: active ? 'var(--burgundy)' : 'var(--text)',
                      backgroundColor: active ? 'var(--indigo-soft)' : 'transparent',
                      textDecoration: 'none',
                      minHeight: '44px',
                    }}
                  >
                    <span>{link.label}</span>
                    <ChevronRight size={15} style={{ color: active ? 'var(--burgundy)' : 'var(--muted)' }} />
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>
      </div>
    </div>
  );
};
