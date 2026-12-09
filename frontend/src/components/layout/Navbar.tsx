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
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);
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
      if (!target.closest('.more-dropdown-container')) {
        setMoreDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserDropdownOpen(false);
        setMoreDropdownOpen(false);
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

  const primaryNavItems = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'About' },
    { href: '/tracks', label: 'Tracks' },
    { href: '/important-dates', label: 'Schedule' },
    { href: '/submission', label: 'Submission' },
    { href: '/venue', label: 'Venue' },
    { href: '/contact', label: 'Contact' },
  ];

  const secondaryNavItems = [
    { href: '/committees', label: 'Organising Committees', icon: Users },
    { href: '/fees', label: 'Registration Fee Tiers', icon: CreditCard },
    { href: '/notices', label: 'Notices & Circulars', icon: BellRing },
    { href: '/volunteers/register', label: 'Student Volunteers', icon: Users },
    { href: '/verify-certificate', label: 'Verify Certificate', icon: Award },
    { href: '/papers/status', label: 'Track Paper Status', icon: FileSearch },
  ];

  const isSecondaryActive = secondaryNavItems.some((i) => isActive(i.href)) || isActive('/admin');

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
            height: '76px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.65rem',
            width: '100%',
            maxWidth: '1260px',
            paddingLeft: '1rem',
            paddingRight: '1rem',
          }}
        >
          {/* Brand Identity & Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', flex: '0 0 auto' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0, textDecoration: 'none' }}>
              <div
                style={{
                  width: '48px',
                  height: '48px',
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
                    fontSize: '1.15rem',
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
                    fontSize: '0.62rem',
                    fontWeight: 800,
                    padding: '0.1rem 0.45rem',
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
                  fontSize: '0.68rem',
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

          {/* Primary Center Links + Secondary Dropdown (Zero horizontal scrolling) */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.2rem',
              flex: '1 1 auto',
              justifyContent: 'center',
            }}
            className="d-none d-xl-flex"
          >
            {primaryNavItems.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    position: 'relative',
                    padding: '0.5rem 0.65rem',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.82rem',
                    fontWeight: active ? 800 : 600,
                    color: active ? 'var(--burgundy)' : 'var(--text)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap',
                    transition: 'color 0.15s ease',
                  }}
                >
                  <span>{item.label}</span>
                  {active && (
                    shouldReduceMotion ? (
                      <span
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '0.5rem',
                          right: '0.5rem',
                          bottom: '0.1rem',
                          height: '2.5px',
                          borderRadius: '999px',
                          background: 'linear-gradient(90deg, #B45309, #FBBF24)',
                        }}
                      />
                    ) : (
                      <motion.span
                        layoutId="navbar-active-gold-underline"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        aria-hidden="true"
                        style={{
                          position: 'absolute',
                          left: '0.5rem',
                          right: '0.5rem',
                          bottom: '0.1rem',
                          height: '2.5px',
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

            {/* Secondary Links Dropdown ("More") */}
            <div className="more-dropdown-container" style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setMoreDropdownOpen((prev) => !prev);
                }}
                aria-expanded={moreDropdownOpen}
                style={{
                  position: 'relative',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.25rem',
                  padding: '0.5rem 0.65rem',
                  background: 'transparent',
                  border: 'none',
                  fontFamily: 'var(--font-sans)',
                  fontSize: '0.82rem',
                  fontWeight: isSecondaryActive ? 800 : 600,
                  color: isSecondaryActive ? 'var(--burgundy)' : 'var(--text)',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                }}
              >
                <span>More</span>
                <ChevronDown
                  size={13}
                  style={{
                    transform: moreDropdownOpen ? 'rotate(180deg)' : 'none',
                    transition: 'transform 0.2s ease',
                  }}
                />
                {isSecondaryActive && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      left: '0.5rem',
                      right: '0.5rem',
                      bottom: '0.1rem',
                      height: '2.5px',
                      borderRadius: '999px',
                      background: 'linear-gradient(90deg, #B45309, #FBBF24)',
                    }}
                  />
                )}
              </button>

              {moreDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: 'calc(100% + 8px)',
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '14px',
                    boxShadow: 'var(--shadow-xl)',
                    minWidth: '245px',
                    padding: '0.5rem',
                    zIndex: 1100,
                  }}
                >
                  {secondaryNavItems.map((item) => {
                    const ItemIcon = item.icon;
                    const active = isActive(item.href);
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={() => setMoreDropdownOpen(false)}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.55rem',
                          padding: '0.55rem 0.75rem',
                          borderRadius: '9px',
                          fontFamily: 'var(--font-sans)',
                          fontSize: '0.82rem',
                          fontWeight: active ? 750 : 600,
                          color: active ? 'var(--brand-indigo)' : 'var(--text)',
                          backgroundColor: active ? 'var(--indigo-soft)' : 'transparent',
                          textDecoration: 'none',
                        }}
                      >
                        <ItemIcon size={15} style={{ color: active ? 'var(--brand-indigo)' : 'var(--brand-teal)' }} />
                        <span>{item.label}</span>
                      </Link>
                    );
                  })}

                  <div style={{ height: '1px', backgroundColor: 'var(--border)', margin: '0.35rem 0' }} />

                  <a
                    href="/brochure/ETIMS-2027-Brochure.pdf"
                    download="ETIMS-2027-Brochure.pdf"
                    onClick={() => setMoreDropdownOpen(false)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--burgundy)',
                      textDecoration: 'none',
                    }}
                  >
                    <Download size={15} style={{ color: 'var(--accent-gold)' }} />
                    <span>Official Brochure (PDF)</span>
                  </a>

                  <Link
                    href="/admin/login"
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      setMoreDropdownOpen(false);
                      if (isAuthenticated) logout();
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.55rem',
                      padding: '0.55rem 0.75rem',
                      borderRadius: '9px',
                      fontFamily: 'var(--font-sans)',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--accent-gold)',
                      textDecoration: 'none',
                    }}
                  >
                    <ShieldCheck size={15} style={{ color: 'var(--accent-gold)' }} />
                    <span>Admin CMS Portal</span>
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Right Action Buttons: Theme Toggle, Glowing Register, Login/User & Mobile Hamburger */}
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
                padding: '0.44rem 0.7rem',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-alt)',
                color: 'var(--burgundy)',
                border: '1px solid var(--border-strong)',
                fontFamily: 'var(--font-sans)',
                fontSize: '0.76rem',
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
                    padding: '0.45rem 0.85rem',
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
                  <span style={{ maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{displayName}</span>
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
                    padding: '0.45rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    fontFamily: 'var(--font-sans)',
                    fontSize: '0.78rem',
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

                <Link href="/participant/signup" className="glow-register-btn">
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
                padding: '0.45rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border-strong)',
                color: 'var(--burgundy)',
                cursor: 'pointer',
              }}
              className="d-flex d-xl-none"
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

      {/* Fixed Header Spacer */}
      <div aria-hidden="true" style={{ height: '76px', flexShrink: 0 }} />

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <BottomActionBar onOpenMenu={() => setMobileMenuOpen(true)} />
    </>
  );
};
