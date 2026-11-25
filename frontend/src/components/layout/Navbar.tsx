'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, UserPlus, LogIn, User, LayoutDashboard, LogOut, Menu, ShieldCheck } from 'lucide-react';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';
import { MobileMenu } from './MobileMenu';

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const { session, profile, logout, isAuthenticated } = useDelegateAuth();
  
  const [isScrolled, setIsScrolled] = useState(false);
  const [aboutDropdownOpen, setAboutDropdownOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.about-dropdown-container')) {
        setAboutDropdownOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAboutDropdownOpen(false);
      }
    };
    window.addEventListener('scroll', handleScroll);
    document.addEventListener('click', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('click', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  const displayName = profile?.fullName || session?.name || session?.email?.split('@')[0] || 'Delegate';

  return (
    <>
          <nav
            className="main-navbar"
            style={{
              position: 'sticky',
              top: 0,
              zIndex: 1000,
              backgroundColor: 'var(--navbar-bg)',
              backdropFilter: 'blur(12px)',
              borderBottom: '1px solid var(--border)',
              boxShadow: isScrolled ? '0 4px 20px rgba(11, 31, 58, 0.08)' : '0 1px 3px rgba(0, 0, 0, 0.02)',
              transition: 'all 0.2s ease',
              width: '100%',
              maxWidth: '100%',
              overflow: 'visible'
            }}
          >
        <div 
          className="container-custom" 
          style={{ 
            height: '76px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between',
            gap: '0.35rem',
            minWidth: 0,
            whiteSpace: 'nowrap',
            paddingLeft: '0.75rem',
            paddingRight: '0.75rem'
          }}
        >
          
          {/* Brand Identity */}
          <Link 
            href="/" 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.4rem', 
              textDecoration: 'none',
              flex: '1 1 auto',
              minWidth: 0,
              overflow: 'hidden',
              whiteSpace: 'nowrap'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', flexShrink: 0 }}>
              <img
                src="/college-logo.png"
                alt="NSIT College Logo"
                style={{
                  width: '38px',
                  height: '38px',
                  borderRadius: '8px',
                  objectFit: 'contain',
                  flexShrink: 0,
                  backgroundColor: '#FFFFFF',
                  padding: '2px',
                  border: '1px solid var(--border)'
                }}
              />
            </div>

            <div style={{ lineHeight: 1.15, minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', whiteSpace: 'nowrap', minWidth: 0, overflow: 'hidden' }}>
                <span style={{ fontFamily: 'var(--font-heading)', fontSize: '0.9rem', fontWeight: 800, color: 'var(--text)', letterSpacing: '-0.01em', flexShrink: 0 }}>
                  ETIMS <span style={{ color: 'var(--blue-600)' }}>2027</span>
                </span>
                <span
                  style={{
                    backgroundColor: 'var(--amber-50)',
                    color: 'var(--amber-600)',
                    border: '1px solid var(--amber-200)',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.55rem',
                    fontWeight: 700,
                    padding: '0.02rem 0.3rem',
                    flexShrink: 0
                  }}
                >
                  Bihta
                </span>
              </div>
              <div style={{ fontSize: '0.6rem', color: 'var(--muted)', fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                1st National Conf. • 23–24 Jul
              </div>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div 
            className="d-none d-xl-flex" 
            style={{ 
              alignItems: 'center', 
              gap: '0.15rem', 
              flexWrap: 'nowrap',
              whiteSpace: 'nowrap',
              flexShrink: 1,
              overflow: 'visible'
            }}
          >
            <Link
              href="/"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                transition: 'all 0.15s ease'
              }}
            >
              Home
            </Link>

            {/* About ▾ Dropdown */}
            <div
              className="about-dropdown-container"
              style={{ position: 'relative', whiteSpace: 'nowrap', flexShrink: 0, overflow: 'visible' }}
              onMouseEnter={() => setAboutDropdownOpen(true)}
              onMouseLeave={() => setAboutDropdownOpen(false)}
            >
              <button
                type="button"
                aria-expanded={aboutDropdownOpen}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.2rem',
                  padding: '0.45rem 0.65rem',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  color: pathname.startsWith('/about') || pathname === '/committees' ? 'var(--blue-600)' : 'var(--text)',
                  backgroundColor: pathname.startsWith('/about') || pathname === '/committees' ? 'var(--blue-50)' : 'transparent',
                  border: 'none',
                  background: pathname.startsWith('/about') || pathname === '/committees' ? 'var(--blue-50)' : 'transparent',
                  cursor: 'pointer',
                  whiteSpace: 'nowrap',
                  transition: 'all 0.15s ease'
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  setAboutDropdownOpen(prev => !prev);
                }}
              >
                <span>About</span>
                <ChevronDown size={13} style={{ transform: aboutDropdownOpen ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s ease' }} />
              </button>

              {aboutDropdownOpen && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    left: 0,
                    paddingTop: '4px',
                    backgroundColor: 'transparent',
                    zIndex: 50,
                    whiteSpace: 'nowrap'
                  }}
                >
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '240px',
                      padding: '0.5rem 0'
                    }}
                  >
                    <Link
                      href="/about"
                      onClick={() => setAboutDropdownOpen(false)}
                      style={{
                        display: 'block',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        color: pathname === '/about' ? 'var(--blue-600)' : 'var(--text)',
                        backgroundColor: pathname === '/about' ? 'var(--blue-50)' : 'transparent',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      About Conference (Vision & Scope)
                    </Link>
                    <Link
                      href="/about-nsit"
                      onClick={() => setAboutDropdownOpen(false)}
                      style={{
                        display: 'block',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        color: pathname === '/about-nsit' ? 'var(--blue-600)' : 'var(--text)',
                        backgroundColor: pathname === '/about-nsit' ? 'var(--blue-50)' : 'transparent',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      About Host NSIT Bihta
                    </Link>
                    <Link
                      href="/committees"
                      onClick={() => setAboutDropdownOpen(false)}
                      style={{
                        display: 'block',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        fontWeight: 500,
                        color: pathname === '/committees' ? 'var(--blue-600)' : 'var(--text)',
                        backgroundColor: pathname === '/committees' ? 'var(--blue-50)' : 'transparent',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      Organising Committees
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/tracks"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/tracks') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/tracks') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              8 Tracks
            </Link>

            <Link
              href="/important-dates"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/important-dates') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/important-dates') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Dates
            </Link>

            <Link
              href="/papers/submit"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/papers/submit') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/papers/submit') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Submit Paper
            </Link>

            <Link
              href="/registration"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/registration') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/registration') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Register
            </Link>

            <Link
              href="/contact"
              style={{
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 600,
                color: isActive('/contact') ? 'var(--blue-600)' : 'var(--text)',
                backgroundColor: isActive('/contact') ? 'var(--blue-50)' : 'transparent',
                textDecoration: 'none',
                whiteSpace: 'nowrap',
                flexShrink: 0
              }}
            >
              Venue & Contact
            </Link>

            <Link
              href="/admin/login"
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.3rem',
                padding: '0.45rem 0.65rem',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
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

          {/* Right Action Buttons */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexShrink: 0, whiteSpace: 'nowrap' }}>
            {isAuthenticated ? (
              <div style={{ position: 'relative', whiteSpace: 'nowrap' }}>
                <button
                  type="button"
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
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
                  <ChevronDown size={13} />
                </button>

                {userDropdownOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      right: 0,
                      top: '110%',
                      backgroundColor: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)',
                      boxShadow: 'var(--shadow-lg)',
                      minWidth: '190px',
                      padding: '0.5rem 0',
                      zIndex: 1100,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    <Link
                      href="/delegate"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        color: 'var(--text)',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <LayoutDashboard size={14} />
                      <span>My Dashboard</span>
                    </Link>
                    <Link
                      href="/delegate/profile"
                      onClick={() => setUserDropdownOpen(false)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        color: 'var(--text)',
                        textDecoration: 'none',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <User size={14} />
                      <span>Profile</span>
                    </Link>
                    <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.35rem 0' }} />
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setUserDropdownOpen(false);
                      }}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        padding: '0.5rem 1rem',
                        fontSize: '0.85rem',
                        color: 'var(--red-600)',
                        background: 'none',
                        border: 'none',
                        width: '100%',
                        cursor: 'pointer',
                        textAlign: 'left',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      <LogOut size={14} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/delegate/login"
                className="d-none d-sm-inline-flex"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  padding: '0.45rem 0.75rem',
                  backgroundColor: 'var(--surface-alt)',
                  color: 'var(--text)',
                  border: '1px solid var(--border)',
                  borderRadius: 'var(--radius-pill)',
                  fontSize: '0.8125rem',
                  fontWeight: 600,
                  textDecoration: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0
                }}
              >
                <LogIn size={14} />
                <span>Login</span>
              </Link>
            )}

            <Link
              href={isAuthenticated ? "/delegate/register" : "/delegate/signup"}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.85rem',
                backgroundColor: 'var(--blue-600)',
                color: '#FFFFFF',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.8125rem',
                fontWeight: 700,
                textDecoration: 'none',
                boxShadow: '0 3px 10px rgba(29, 78, 216, 0.25)',
                whiteSpace: 'nowrap',
                flexShrink: 0,
                transition: 'all 0.15s ease'
              }}
            >
              <UserPlus size={14} />
              <span>Register</span>
            </Link>

            {/* Mobile Menu Hamburger Toggle */}
            <button
              type="button"
              className="d-xl-none"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile navigation menu"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: '8px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--surface)',
                color: 'var(--navy-900)',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Drawer Menu */}
      <MobileMenu isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
    </>
  );
};
