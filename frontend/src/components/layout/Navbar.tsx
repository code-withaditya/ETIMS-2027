'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  User,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Download,
  Sun,
  Moon,
  LogIn,
  UserPlus,
  Award,
  BellRing,
  CreditCard,
  Users,
  FileSearch,
} from 'lucide-react';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { MobileMenu } from './MobileMenu';
import { BottomActionBar } from './BottomActionBar';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();
  const { session, profile, logout, isAuthenticated } = useDelegateAuth();

  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const y = window.scrollY;
      setIsScrolled(y > 10);
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (y / docHeight) * 100)) : 0;
      setScrollProgress(pct);
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.user-dropdown-container')) {
        setUserDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserDropdownOpen(false);
      }
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    const isDark =
      document.documentElement.classList.contains('dark') ||
      document.documentElement.getAttribute('data-theme') === 'dark';
    setDarkMode(isDark);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    if (nextDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
      try {
        localStorage.setItem('etims.theme', 'dark');
      } catch {}
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.setAttribute('data-theme', 'light');
      try {
        localStorage.setItem('etims.theme', 'light');
      } catch {}
    }
    setDarkMode(nextDark);
  };

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  const displayName = profile?.fullName || session?.name || session?.email?.split('@')[0] || 'Delegate';

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/tracks', label: 'Tracks' },
    { href: '/important-dates', label: 'Schedule' },
    { href: '/submission', label: 'Submission' },
    { href: '/committees', label: 'Committees' },
    { href: '/venue', label: 'Venue' },
    { href: '/contact', label: 'Contact' },
    { href: '/notices', label: 'Notices' },
    { href: '/verify-certificate', label: 'Verify Certificate' },
  ];

  return (
    <>
      <nav
        className="main-navbar"
        aria-label="Main navigation"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 1000,
          backgroundColor: 'var(--navbar-bg)',
          backdropFilter: 'blur(18px) saturate(165%)',
          WebkitBackdropFilter: 'blur(18px) saturate(165%)',
          borderBottom: isScrolled ? '1px solid var(--border-strong)' : '1px solid var(--border)',
          boxShadow: isScrolled ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
          transition: 'box-shadow 0.25s ease, border-color 0.25s ease, background-color 0.25s ease',
          width: '100%',
        }}
      >
        <div
          className="container-custom"
          style={{
            height: '72px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            width: '100%',
            maxWidth: '1560px',
            paddingLeft: '1.25rem',
            paddingRight: '1.25rem',
          }}
        >
          {/* Left: Logo + ETIMS 2027 name only (conference tagline shown at >= 1600px) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: '0 0 auto' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0, textDecoration: 'none' }}>
              <div
                style={{
                  width: '40px',
                  height: '40px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  background: 'var(--surface)',
                  border: '2px solid var(--gold-bright)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 14px rgba(30, 58, 138, 0.16)',
                }}
              >
                <img
                  src="/etims-logo.png"
                  alt="ETIMS 2027 Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            </Link>

            <Link href="/" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <span
                style={{
                  fontFamily: 'var(--font-heading)',
                  fontWeight: 800,
                  fontSize: '1.1rem',
                  color: 'var(--burgundy)',
                  letterSpacing: '-0.01em',
                  whiteSpace: 'nowrap',
                }}
              >
                ETIMS 2027
              </span>
              <span
                style={{
                  display: 'none',
                  fontSize: '0.65rem',
                  color: 'var(--muted)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                }}
                className="d-xxl-block"
              >
                1st National Research Conference
              </span>
            </Link>
          </div>

          {/* Centre: One rounded white/glass capsule containing ALL 11 links in order */}
          <div
            style={{
              display: 'none',
              alignItems: 'center',
              gap: '0.15rem',
              backgroundColor: 'var(--surface)',
              border: '1px solid rgba(190, 24, 93, 0.22)',
              borderRadius: '999px',
              padding: '0.25rem 0.4rem',
              boxShadow: '0 4px 20px rgba(0, 0, 0, 0.06)',
            }}
            className="d-none d-lg-flex"
          >
            {navLinks.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    position: 'relative',
                    padding: '0.35rem 0.6rem',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 800 : 600,
                    color: active ? '#1F1A1C' : 'var(--text)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    borderRadius: '999px',
                    backgroundColor: active ? '#FBBF24' : 'transparent',
                    boxShadow: active ? '0 2px 8px rgba(251, 191, 36, 0.4)' : 'none',
                    transition: 'all 0.15s ease',
                  }}
                  className="navbar-capsule-link"
                >
                  <span>{item.label}</span>
                </Link>
              );
            })}

            {/* Admin outlined pill at the end of the capsule */}
            <Link
              href="/admin/login"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (isAuthenticated) logout();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.35rem 0.75rem',
                borderRadius: '999px',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.82rem',
                fontWeight: 700,
                color: 'var(--burgundy)',
                backgroundColor: 'transparent',
                border: '1.5px solid var(--burgundy)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                marginLeft: '0.25rem',
                transition: 'all 0.15s ease',
              }}
            >
              <ShieldCheck size={13} style={{ color: 'var(--accent-gold)' }} />
              <span>Admin</span>
            </Link>
          </div>

          {/* Right: Dark toggle, then Login / Register (or profile dropdown when logged in) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to Ivory Light Mode' : 'Switch to Indigo-Dusk Dark Mode'}
              aria-label={darkMode ? 'Switch to Ivory Light Mode' : 'Switch to Indigo-Dusk Dark Mode'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.4rem 0.75rem',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-alt)',
                color: 'var(--burgundy)',
                border: '1px solid var(--border-strong)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {darkMode ? <Sun size={14} style={{ color: 'var(--gold-bright)' }} /> : <Moon size={14} style={{ color: 'var(--brand-indigo)' }} />}
              <span className="d-none d-sm-inline">{darkMode ? 'Light' : 'Dark'}</span>
            </button>

            {isAuthenticated ? (
              <div className="user-dropdown-container" style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserDropdownOpen((prev) => !prev);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.4rem 0.85rem',
                    backgroundColor: 'var(--indigo-soft)',
                    color: 'var(--brand-indigo)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius-pill)',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: '0.8rem',
                    cursor: 'pointer',
                  }}
                >
                  <User size={15} />
                  <span style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</span>
                  <ChevronDown
                    size={13}
                    style={{
                      transform: userDropdownOpen ? 'rotate(180deg)' : 'none',
                      transition: 'transform 0.2s ease',
                    }}
                  />
                </button>

                {userDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border-strong)',
                      borderRadius: '14px',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '215px',
                      padding: '0.5rem',
                      zIndex: 1100,
                      textAlign: 'left',
                    }}
                  >
                    <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.25rem' }}>
                      <div style={{ fontSize: '0.72rem', color: 'var(--muted)', fontFamily: 'var(--font-sans)' }}>Signed in as</div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--burgundy)', overflow: 'hidden', textOverflow: 'ellipsis', fontFamily: 'var(--font-sans)' }}>
                        {displayName}
                      </div>
                    </div>

                    <Link
                      href="/participant"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 0.75rem',
                        borderRadius: '8px',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--text)',
                        textDecoration: 'none',
                      }}
                    >
                      <LayoutDashboard size={15} style={{ color: 'var(--brand-indigo)' }} />
                      <span>Participant Dashboard</span>
                    </Link>

                    <button
                      type="button"
                      onClick={() => {
                        setUserDropdownOpen(false);
                        logout();
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 0.75rem',
                        borderRadius: '8px',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.8125rem',
                        fontWeight: 600,
                        color: 'var(--red-600)',
                        backgroundColor: 'transparent',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Link
                  href="/participant/login"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 0.95rem',
                    borderRadius: '999px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem',
                    fontWeight: 700,
                    color: '#92400E',
                    backgroundColor: '#FEF3C7',
                    border: '1px solid #F59E0B',
                    textDecoration: 'none',
                    boxShadow: '0 2px 6px rgba(245, 158, 11, 0.25)',
                  }}
                >
                  <LogIn size={13} />
                  <span>Login</span>
                </Link>

                <Link
                  href="/participant/signup"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    padding: '0.4rem 1.05rem',
                    borderRadius: '999px',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.8rem',
                    fontWeight: 800,
                    color: '#FFFFFF',
                    background: 'linear-gradient(135deg, #BE185D 0%, #7A1F3D 100%)',
                    border: '1px solid rgba(255,255,255,0.2)',
                    textDecoration: 'none',
                    boxShadow: '0 4px 14px rgba(190, 24, 93, 0.35)',
                  }}
                >
                  <UserPlus size={13} />
                  <span>Register ↗</span>
                </Link>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
              style={{
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.45rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border-strong)',
                color: 'var(--burgundy)',
                cursor: 'pointer',
              }}
              className="d-flex d-lg-none"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>

        {/* Thin Scroll-Progress Bar */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            backgroundColor: 'transparent',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              height: '100%',
              width: `${scrollProgress}%`,
              background: 'linear-gradient(90deg, #1E3A8A 0%, #0D9488 45%, #FBBF24 75%, #BE185D 100%)',
              transition: shouldReduceMotion ? 'none' : 'width 0.1s linear',
            }}
          />
        </div>
      </nav>

      {/* Fixed Header Spacer for single-row navbar (~72px) */}
      <div aria-hidden="true" style={{ height: '72px', flexShrink: 0 }} />

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <BottomActionBar onOpenMenu={() => setMobileMenuOpen(true)} />
    </>
  );
};
