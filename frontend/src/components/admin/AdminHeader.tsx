'use client';

import React from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { useAdminLock } from '@/context/AdminLockProvider';
import { ROLES } from '@/config/roles';
import { Shield, Lock, LogOut, Info } from 'lucide-react';

export const AdminHeader: React.FC = () => {
  const { session, role, logout } = useAdminAuth();
  const { lockNow } = useAdminLock();

  if (!session || !role) return null;

  const roleConfig = ROLES[role];
  const accessibleCount = Math.min(roleConfig?.allowedRoutes.length || 0, 11);
  const totalModules = 11;

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* Main Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.5rem' }}>
            Enterprise Role-Based CMS (PostgreSQL / Neon + Gmail SMTP)
          </span>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', margin: 0 }}>
            Staff Admin Dashboard
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Administrative operations, paper review pipelines, registration reconciliation, and on-ground check-ins.
          </p>
        </div>

        {/* Active RBAC Profile Card */}
        <div
          className="card-academic admin-role-card"
          style={{
            padding: '1rem 1.25rem',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: '1rem',
            backgroundColor: 'var(--surface)',
            boxShadow: 'var(--shadow-sm)',
            width: '100%',
            maxWidth: '100%'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', minWidth: 0, flex: 1 }}>
            <div className="icon-tile icon-tile-purple" style={{ width: '38px', height: '38px', flexShrink: 0 }}>
              <Shield size={20} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', flexWrap: 'wrap' }}>
                <span style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                  {roleConfig.label}
                </span>
                <span style={{ fontSize: '0.6875rem', padding: '0.1rem 0.45rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--purple-50)', color: 'var(--purple-600)', fontWeight: 700, flexShrink: 0 }}>
                  Active RBAC
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {accessibleCount} of {totalModules} modules accessible • {session.name}
              </div>
            </div>
          </div>

          <div className="admin-header-actions" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '1px solid var(--border)', paddingLeft: '1rem', flexShrink: 0 }}>
            <button
              type="button"
              onClick={lockNow}
              title="Lock console immediately (Alt+L)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--text)',
                cursor: 'pointer',
                minHeight: '40px',
                whiteSpace: 'nowrap'
              }}
            >
              <Lock size={13} />
              <span>Lock Now <span className="d-none d-md-inline">(Alt+L)</span></span>
            </button>

            <button
              type="button"
              onClick={logout}
              title="Sign out of staff session"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.45rem 0.75rem',
                backgroundColor: 'var(--red-50)',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--red-600)',
                cursor: 'pointer',
                minHeight: '40px',
                whiteSpace: 'nowrap'
              }}
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
      <style jsx global>{`
        @media (max-width: 767.98px) {
          .admin-role-card {
            flex-direction: column !important;
            align-items: stretch !important;
          }
          .admin-header-actions {
            border-left: none !important;
            border-top: 1px solid var(--border) !important;
            padding-left: 0 !important;
            padding-top: 0.75rem !important;
            display: grid !important;
            grid-template-columns: 1fr 1fr !important;
            gap: 0.5rem !important;
            width: 100% !important;
          }
          .admin-header-actions button {
            justify-content: center !important;
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};
