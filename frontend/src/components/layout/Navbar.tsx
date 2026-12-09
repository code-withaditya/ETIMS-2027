'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, UserPlus, LogIn, User, LayoutDashboard, LogOut, Menu, ShieldCheck, Download, Sun, Moon } from 'lucide-react';
import { EtimsLogo } from '@/components/EtimsLogo';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { MobileMenu } from './MobileMenu';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { session, profile, logout, isAuthenticated } = useDelegateAuth();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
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
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    if (document.documentElement.classList.contains('dark')) {
      setDarkMode(true);
    }

    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const toggleDarkMode = () => {
    if (darkMode) {
      document.documentElement.classList.remove('dark');
      setDarkMode(false);
    } else {
      document.documentElement.classList.add('dark');
      setDarkMode(true);
    }
  };

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  const displayName = profile?.fullName || session?.name || session?.email?.split('@')[0] || 'Delegate';

  return (
    <>
      {/* Main Sticky Navigation Bar */}
      <nav
        className="main-navbar"
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          backgroundColor: 'var(--navbar-bg, #FFFFFF)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--border, #E2E8F0)',
          boxShadow: isScrolled ? '0 4px 20px rgba(11, 31, 58, 0.08)' : '0 1px 3px rgba(0, 0, 0, 0.02)',
          transition: 'all 0.2s ease',
          width: '100%',
          maxWidth: '100vw'
        }}
      >
        <div 
          className="container-custom" 
          style={{ 
            height: '84px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            gap: '0.75rem',
            width: '100%',
            maxWidth: '100%',
            minWidth: 0,
            whiteSpace: 'nowrap',
            paddingLeft: '1rem',
            paddingRight: '1rem'
          }}
        >
          
          {/* Brand Identity & Larger ETIMS Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem', flex: '0 0 auto', minWidth: 0, overflow: 'hidden' }}>
            <Link href="/" style={{ display: 'flex', alignItems: 'center', flexShrink: 0, textDecoration: 'none' }}>
              <div style={{ width: '56px', height: '56px', borderRadius: '50%', overflow: 'hidden', background: '#0B1F3A', border: '2px solid #F59E0B', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 12px rgba(11,31,58,0.15)' }}>
                <img
                  src="/etims-logo.png"
                  alt="ETIMS 2027 Logo"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center' }}
                  onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                />
              </div>
            </Link>

            <Link href="/" style={{ textDecoration: 'none', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 800, fontSize: '1.2rem', color: 'var(--navy-900, #0B1F3A)', letterSpacing: '-0.01em' }}>
                  ETIMS 2027
                </span>
                <span style={{ backgroundColor: '#FEF3C7', color: '#B45309', fontSize: '0.675rem', fontWeight: 800, padding: '0.1rem 0.45rem', borderRadius: '4px', border: '1px solid rgba(245, 158, 11, 0.4)' }}>
                  NSIT BIHTA
                </span>
              </div>
              <span style={{ fontSize: '0.75rem', color: 'var(--muted, #475569)', fontFamily: '"Plus Jakarta Sans", sans-serif', fontWeight: 600, letterSpacing: '0.02em', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                1st National Research Conference
              </span>
            </Link>
          </div>

          {/* Center Navigation Links */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.2rem', flexShrink: 1, minWidth: 0, overflowX: 'auto', scrollbarWidth: 'none' }} className="d-none d-xl-flex">
            <Link
              href="/"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Home
            </Link>

            <Link
              href="/about"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/about') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/about') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              About
            </Link>

            <Link
              href="/tracks"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/tracks') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/tracks') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Tracks
            </Link>

            <Link
              href="/important-dates"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/important-dates') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/important-dates') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Schedule
            </Link>

            <Link
              href="/submission"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/submission') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/submission') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Submission
            </Link>

            <Link
              href="/committees"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/committees') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/committees') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Committees
            </Link>

            <Link
              href="/venue"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/venue') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/venue') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Venue
            </Link>

            <Link
              href="/contact"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/contact') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/contact') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Contact
            </Link>

            <Link
              href="/notices"
              style={{
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: isActive('/notices') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/notices') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              Notices
            </Link>

            <a
              href="/docs/ETIMS-2027-Project-Documentation.pdf"
              download
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 600,
                color: 'var(--text)',
                backgroundColor: 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              <Download size={13} style={{ color: '#D97706' }} />
              <span>Brochure</span>
            </a>

            <Link
              href="/admin/login"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => {
                if (isAuthenticated) {
                  logout();
                }
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.4rem 0.55rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.78rem',
                fontWeight: 700,
                color: isActive('/admin') ? '#92400E' : 'var(--amber-700)',
                backgroundColor: isActive('/admin') ? '#FEF3C7' : 'rgba(245, 158, 11, 0.08)',
                border: '1px solid rgba(245, 158, 11, 0.3)',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              <ShieldCheck size={14} style={{ color: 'var(--amber-600)' }} />
              <span>Admin CMS</span>
            </Link>
          </div>

          {/* Right Action Buttons & Theme Toggle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.45rem 0.7rem',
                borderRadius: 'var(--radius-pill)',
                backgroundColor: 'var(--surface-alt, #F1F5F9)',
                color: 'var(--text, #0F172A)',
                border: '1px solid var(--border, #E2E8F0)',
                fontSize: '0.78rem',
                fontWeight: 600,
                cursor: 'pointer',
                whiteSpace: 'nowrap'
              }}
            >
              {darkMode ? <Sun size={14} style={{ color: '#F59E0B' }} /> : <Moon size={14} style={{ color: '#0B1F3A' }} />}
              <span>{darkMode ? 'Light' : 'Dark'}</span>
            </button>

            {isAuthenticated ? (
              <div className="user-dropdown-container" style={{ position: 'relative', whiteSpace: 'nowrap' }}>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setUserDropdownOpen(prev => !prev);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.4rem',
                    padding: '0.45rem 0.85rem',
                    backgroundColor: 'var(--blue-50)',
                    color: 'var(--blue-700)',
                    border: '1px solid var(--blue-200)',
                    borderRadius: 'var(--radius-pill)',
                    fontWeight: 600,
                    fontSize: '0.8125rem',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <User size={15} style={{ color: 'var(--blue-600)' }} />
                  <span style={{ maxWidth: '110px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {displayName}
                  </span>
                  <ChevronDown size={13} style={{ transform: userDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
                </button>

                {userDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: 'calc(100% + 6px)',
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '200px',
                      padding: '0.5rem',
                      zIndex: 100,
                      textAlign: 'left'
                    }}
                  >
                    <div style={{ padding: '0.5rem 0.75rem', borderBottom: '1px solid var(--border)', marginBottom: '0.25rem' }}>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Signed in as</div>
                      <div style={{ fontWeight: 700, fontSize: '0.875rem', color: 'var(--navy-900)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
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
                        fontSize: '0.8125rem',
                        color: 'var(--text)',
                        textDecoration: 'none',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <LayoutDashboard size={15} style={{ color: 'var(--blue-600)' }} />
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
                        fontSize: '0.8125rem',
                        color: 'var(--red-600)',
                        backgroundColor: 'transparent',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        textAlign: 'left'
                      }}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', whiteSpace: 'nowrap' }}>
                <Link
                  href="/participant/login"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '0.3rem',
                    padding: '0.45rem 0.75rem',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    color: 'var(--navy-900)',
                    backgroundColor: 'var(--surface-alt)',
                    border: '1px solid var(--border)',
                    textDecoration: 'none',
                    whiteSpace: 'nowrap'
                  }}
                >
                  <LogIn size={13} style={{ color: 'var(--blue-600)' }} />
                  <span>Login</span>
                </Link>
              </div>
            )}

            {/* Mobile menu trigger */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open Mobile Menu"
              style={{
                display: 'none',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.45rem',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                color: 'var(--text)',
                cursor: 'pointer'
              }}
              className="d-flex d-xl-none"
            >
              <Menu size={20} />
            </button>
          </div>

        </div>
      </nav>

      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};
