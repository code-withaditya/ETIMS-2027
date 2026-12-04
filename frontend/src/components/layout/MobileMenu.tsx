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

  // Handle Escape key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Lock body scroll when open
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

  const links = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About Conference (Vision & Scope)' },
    { href: '/about-nsit', label: 'About Host NSIT Bihta' },
    { href: '/committees', label: 'Organising Committees' },
    { href: '/tracks', label: '8 Technical Tracks (T1–T8)' },
    { href: '/important-dates', label: 'Important Dates & Milestones' },
    { href: '/papers/submit', label: 'Paper Submission Guidelines' },
    { href: '/registration', label: 'Registration Fees & PhonePe' },
    { href: '/contact', label: 'Venue & Contact' },
    { href: '/admin/login', label: 'Staff Admin Portal' },
    { href: '/faq', label: 'Frequently Asked Questions' },
    { href: '/announcements', label: 'Announcements & Updates' }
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
        backgroundColor: 'rgba(11, 31, 58, 0.65)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        justifyContent: 'flex-end'
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '85%',
          maxWidth: '380px',
          height: '100%',
          backgroundColor: 'var(--surface)',
          boxShadow: 'var(--shadow-xl)',
          display: 'flex',
          flexDirection: 'column',
          padding: '1.5rem',
          overflowY: 'auto'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingBottom: '1rem', borderBottom: '1px solid var(--border)', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', minWidth: 0, flex: 1, overflow: 'hidden' }}>
            <img
              src="/etims-logo.png"
              alt="ETIMS 2027 Logo"
              className="h-9 w-auto object-contain shrink-0"
              style={{ height: '36px', width: 'auto', objectFit: 'contain' }}
            />
            <div style={{ minWidth: 0, overflow: 'hidden' }}>
              <span style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.95rem', display: 'block', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>ETIMS 2027</span>
              <div style={{ fontSize: '0.65rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>NSIT Bihta, Patna</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="shrink-0"
            style={{
              background: 'none',
              border: '1px solid var(--border)',
              borderRadius: '8px',
              width: '36px',
              height: '36px',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--navy-900)'
            }}
          >
            <X size={20} />
          </button>
        </div>

        {/* User Card or Auth CTA */}
        <div style={{ padding: '1.25rem 0', borderBottom: '1px solid var(--border)' }}>
          {isAuthenticated ? (
            <div style={{ backgroundColor: 'var(--blue-50)', padding: '1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--blue-100)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <User size={16} style={{ color: 'var(--blue-600)' }} />
                <span style={{ fontWeight: 700, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                  {profile?.fullName || session?.email}
                </span>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.75rem' }}>
                <Link
                  href="/delegate"
                  onClick={onClose}
                  style={{
                    flex: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '0.25rem',
                    padding: '0.4rem',
                    backgroundColor: 'var(--blue-600)',
                    color: '#FFF',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.8125rem',
                    fontWeight: 600,
                    textDecoration: 'none'
                  }}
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
                    cursor: 'pointer'
                  }}
                >
                  <LogOut size={13} />
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <Link
                href="/delegate/login"
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.375rem',
                  padding: '0.625rem',
                  backgroundColor: 'var(--surface-alt)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-pill)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textDecoration: 'none'
                }}
              >
                <LogIn size={15} />
                Delegate Login
              </Link>
              <Link
                href="/delegate/signup"
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '0.375rem',
                  padding: '0.625rem',
                  backgroundColor: 'var(--blue-600)',
                  color: '#FFF',
                  borderRadius: 'var(--radius-pill)',
                  fontWeight: 600,
                  fontSize: '0.875rem',
                  textDecoration: 'none'
                }}
              >
                <UserPlus size={15} />
                Register as Delegate
              </Link>
            </div>
          )}
        </div>

        {/* Navigation Links */}
        <nav style={{ padding: '1rem 0', display: 'flex', flexDirection: 'column', gap: '0.375rem', flex: 1 }}>
          {links.map(link => {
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
                  padding: '0.6rem 0.75rem',
                  borderRadius: 'var(--radius-md)',
                  color: active ? 'var(--blue-600)' : 'var(--text)',
                  backgroundColor: active ? 'var(--blue-50)' : 'transparent',
                  fontWeight: active ? 700 : 500,
                  fontSize: '0.9rem',
                  textDecoration: 'none'
                }}
              >
                <span>{link.label}</span>
                <ChevronRight size={14} style={{ color: active ? 'var(--blue-600)' : 'var(--muted-light)' }} />
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
