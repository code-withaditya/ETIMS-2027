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
  const accessibleCount = roleConfig?.allowedRoutes.length || 0;
  const totalModules = 10;

  return (
    <div style={{ marginBottom: '2rem' }}>
      {/* Persistent Demo Mode Banner (Section 9.3) */}
      <div
        style={{
          backgroundColor: '#FFFBEB',
          border: '1px solid #FCD34D',
          borderRadius: 'var(--radius-md)',
          padding: '0.65rem 1rem',
          fontSize: '0.8125rem',
          color: '#92400E',
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          marginBottom: '1.5rem'
        }}
      >
        <Info size={16} style={{ flexShrink: 0, color: 'var(--amber-600)' }} />
        <span>
          <strong>Notice:</strong> Demo mode — real server-side authentication, password hashing, and rate limiting arrive in Release 2.
        </span>
      </div>

      {/* Main Header Row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1.25rem' }}>
        <div>
          <span className="badge-pill badge-amber" style={{ marginBottom: '0.5rem' }}>
            Role-Based CMS (Demo Mode)
          </span>
          <h1 style={{ color: 'var(--navy-900)', fontSize: 'clamp(1.75rem, 3.5vw, 2.25rem)', margin: 0 }}>
            Staff Admin Dashboard
          </h1>
          <p style={{ color: 'var(--muted)', fontSize: '0.875rem', marginTop: '0.25rem' }}>
            Administrative operations, paper review pipelines, registration reconciliation, and on-ground check-ins.
          </p>
        </div>

        {/* Active RBAC Profile Card (Change #6: NO switch role dropdown, has Lock Now & Sign Out) */}
        <div
          className="card-academic"
          style={{
            padding: '1rem 1.5rem',
            display: 'flex',
            alignItems: 'center',
            gap: '1.25rem',
            backgroundColor: 'var(--surface)',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="icon-tile icon-tile-purple" style={{ width: '38px', height: '38px' }}>
              <Shield size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <span style={{ fontWeight: 800, color: 'var(--navy-900)', fontSize: '0.9375rem' }}>
                  {roleConfig.label}
                </span>
                <span style={{ fontSize: '0.6875rem', padding: '0.1rem 0.45rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--purple-50)', color: 'var(--purple-600)', fontWeight: 700 }}>
                  Active RBAC
                </span>
              </div>
              <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
                {accessibleCount} of {totalModules} modules accessible • {session.name}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderLeft: '1px solid var(--border)', paddingLeft: '1rem' }}>
            <button
              type="button"
              onClick={lockNow}
              title="Lock console immediately (Alt+L)"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: 'var(--surface-alt)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--text)',
                cursor: 'pointer'
              }}
            >
              <Lock size={13} />
              <span>Lock Now (Alt+L)</span>
            </button>

            <button
              type="button"
              onClick={logout}
              title="Sign out of staff session"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.35rem',
                padding: '0.4rem 0.75rem',
                backgroundColor: 'var(--red-50)',
                border: '1px solid #FECACA',
                borderRadius: 'var(--radius-pill)',
                fontSize: '0.75rem',
                fontWeight: 600,
                color: 'var(--red-600)',
                cursor: 'pointer'
              }}
            >
              <LogOut size={13} />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
