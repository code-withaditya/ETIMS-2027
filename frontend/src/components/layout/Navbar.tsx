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
          borderBottom: '1px solid var(--border-strong)',
          boxShadow: 'var(--shadow-lg)',
          width: '100%',
        }}
      >
        {/* Row 1: Logo + Title on left; Dark toggle and profile button on right */}
        <div
          className="container-custom"
          style={{
            height: '64px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            width: '100%',
            maxWidth: '1260px',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            borderBottom: '1px solid var(--border)',
          }}
        >
          {/* Brand Identity & Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: '0 0 auto' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0, textDecoration: 'none' }}>
              <div
                style={{
                  width: '42px',
                  height: '42px',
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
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
                  className="d-none d-sm-inline-flex"
                  style={{
                    backgroundColor: 'var(--amber-50)',
                    color: 'var(--accent-gold)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.6rem',
                    fontWeight: 800,
                    padding: '0.1rem 0.4rem',
                    borderRadius: '999px',
                    border: '1px solid rgba(180, 83, 9, 0.3)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  NSIT BIHTA
                </span>
              </div>
              <span
                className="d-none d-md-block"
                style={{
                  fontSize: '0.65rem',
                  color: 'var(--muted)',
                  fontFamily: 'var(--font-sans)',
                  fontWeight: 600,
                  letterSpacing: '0.02em',
                  whiteSpace: 'nowrap',
                }}
              >
                1st National Research Conference
              </span>
            </Link>
          </div>

          {/* Right Action Buttons: Theme Toggle, User/Login/Register, Mobile Hamburger */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to Ivory Light Mode' : 'Switch to Indigo-Dusk Dark Mode'}
              aria-label={darkMode ? 'Switch to Ivory Light Mode' : 'Switch to Indigo-Dusk Dark Mode'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.28rem',
                padding: '0.38rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-alt)',
                color: 'var(--burgundy)',
                border: '1px solid var(--border-strong)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.74rem',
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
                    padding: '0.38rem 0.75rem',
                    backgroundColor: 'var(--indigo-soft)',
                    color: 'var(--brand-indigo)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: 'var(--radius-pill)',
                    fontFamily: 'var(--font-sans)',
                    fontWeight: 700,
                    fontSize: '0.78rem',
                    cursor: 'pointer',
                  }}
                >
                  <User size={14} />
                  <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</span>
                  <ChevronDown
                    size={12}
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
                      <span>Delegate Dashboard</span>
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
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Link
                  href="/participant/login"
                  className="d-none d-md-inline-flex"
                  style={{
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.38rem 0.75rem',
                    borderRadius: 'var(--radius-pill)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.76rem',
                    fontWeight: 700,
                    color: 'var(--brand-indigo)',
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                    textDecoration: 'none',
                  }}
                >
                  <LogIn size={13} />
                  <span>Login</span>
                </Link>

                <Link href="/participant/signup" className="glow-register-btn" style={{ padding: '0.38rem 0.85rem', fontSize: '0.76rem' }}>
                  <UserPlus size={13} />
                  <span>Register</span>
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
                padding: '0.42rem',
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

        {/* Row 2: Full-width navigation strip with the 11 links centred */}
        <div
          style={{
            display: 'none',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '0.25rem',
            padding: '0.45rem 1rem',
            backgroundColor: 'var(--surface-alt)',
            borderTop: '1px solid var(--border)',
          }}
          className="d-none d-lg-flex"
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '0.2rem',
              flexWrap: 'nowrap',
              maxWidth: '1260px',
              width: '100%',
              overflowX: 'auto',
            }}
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
                    padding: '0.35rem 0.55rem',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
                    fontWeight: active ? 800 : 600,
                    color: active ? 'var(--burgundy)' : 'var(--text)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    borderRadius: '999px',
                    backgroundColor: active ? 'var(--indigo-soft)' : 'transparent',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span>{item.label}</span>
                  {active && (
                    shouldReduceMotion ? (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '0.4rem',
                          right: '0.4rem',
                          bottom: '0.05rem',
                          height: '2px',
                          borderRadius: '999px',
                          background: 'linear-gradient(90deg, #B45309, #FBBF24)',
                        }}
                      />
                    ) : (
                      <motion.span
                        layoutId="navbar-active-gold-pill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '0.4rem',
                          right: '0.4rem',
                          bottom: '0.05rem',
                          height: '2px',
                          borderRadius: '999px',
                          background: 'linear-gradient(90deg, #B45309, #FBBF24)',
                          boxShadow: '0 2px 8px rgba(251, 191, 36, 0.45)',
                        }}
                      />
                    )
                  )}
                </Link>
              );
            })}

            {/* Admin outlined button at the end of the row */}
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
                gap: '0.3rem',
                padding: '0.3rem 0.75rem',
                borderRadius: '999px',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: 'var(--burgundy)',
                backgroundColor: 'transparent',
                border: '1.5px solid var(--burgundy)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                marginLeft: '0.5rem',
                transition: 'all 0.15s ease',
              }}
            >
              <ShieldCheck size={13} style={{ color: 'var(--accent-gold)' }} />
              <span>Admin</span>
            </Link>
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

      {/* Fixed Header Spacer for 2-row navbar */}
      <div aria-hidden="true" style={{ height: '112px', flexShrink: 0 }} />

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <BottomActionBar onOpenMenu={() => setMobileMenuOpen(true)} />
    </>
  );
};
