'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AdminGate } from '@/components/admin/AdminGate';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/';
  const [mobileDrawerOpen, setMobileDrawerOpen] = React.useState(false);

  // Close drawer on route change
  React.useEffect(() => {
    setMobileDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      {isLoginPage ? (
        <div style={{ backgroundColor: 'var(--bg)', minHeight: '90vh' }}>
          {children}
        </div>
      ) : (
        <AdminGate>
          <div style={{ padding: '1.5rem 0 6rem 0', backgroundColor: 'var(--bg)', minHeight: '85vh', overflowX: 'hidden' }}>
            <div className="container-custom" style={{ width: '100%', maxWidth: '100%', minWidth: 0 }}>
              <AdminHeader />
              
              {/* Mobile Drawer Trigger Bar */}
              <div className="d-lg-none mb-3">
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(true)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    width: '100%',
                    padding: '0.75rem 1rem',
                    backgroundColor: 'var(--surface)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-md)',
                    fontWeight: 700,
                    fontSize: '0.875rem',
                    color: 'var(--navy-900)',
                    cursor: 'pointer',
                    boxShadow: ' var(--shadow-sm)'
                  }}
                >
                  <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--blue-600)' }} />
                    <span>Admin Navigation Menu</span>
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--blue-600)', backgroundColor: 'var(--blue-50)', padding: '0.2rem 0.6rem', borderRadius: 'var(--radius-pill)' }}>
                    Open Menu ☰
                  </span>
                </button>
              </div>

              {/* Mobile Slide-Over Drawer / Backdrop */}
              {mobileDrawerOpen && (
                <div
                  style={{
                    position: 'fixed',
                    inset: 0,
                    zIndex: 2000,
                    backgroundColor: 'rgba(122, 31, 61, 0.35)',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    justifyContent: 'flex-start'
                  }}
                  onClick={() => setMobileDrawerOpen(false)}
                >
                  <div
                    style={{
                      width: '280px',
                      maxWidth: '85vw',
                      height: '100%',
                      backgroundColor: 'var(--surface)',
                      padding: '1.5rem 1rem',
                      overflowY: 'auto',
                      boxShadow: 'var(--shadow-lg)'
                    }}
                    onClick={e => e.stopPropagation()}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', paddingBottom: '0.5rem', borderBottom: '1px solid var(--border)' }}>
                      <span style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--navy-900)' }}>CMS Menu</span>
                      <button
                        type="button"
                        onClick={() => setMobileDrawerOpen(false)}
                        style={{ background: 'none', border: 'none', fontSize: '1.25rem', fontWeight: 700, cursor: 'pointer', color: 'var(--muted)' }}
                      >
                        ✕
                      </button>
                    </div>
                    <AdminSidebar />
                  </div>
                </div>
              )}

              <div
                className="admin-layout-flex"
                style={{
                  display: 'flex',
                  flexDirection: 'row',
                  gap: '1.75rem',
                  alignItems: 'flex-start',
                  marginTop: '0.5rem',
                  width: '100%',
                  minWidth: 0
                }}
              >
                <div className="admin-sidebar-wrapper d-none d-lg-block" style={{ width: '260px', flexShrink: 0, minWidth: 0 }}>
                  <AdminSidebar />
                </div>
                <div className="admin-main-content" style={{ flex: 1, minWidth: 0, overflowX: 'hidden' }}>
                  {children}
                </div>
              </div>
            </div>
          </div>
        </AdminGate>
      )}
    </>
  );
}
