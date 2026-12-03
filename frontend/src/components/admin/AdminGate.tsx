'use client';

import React, { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { useAdminLock } from '@/context/AdminLockProvider';
import { LockScreen } from './LockScreen';
import { AlertCircle } from 'lucide-react';

export const AdminGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isLoading, canAccessRoute } = useAdminAuth();
  const { isLocked, showWarning, secondsUntilLock } = useAdminLock();
  const [mounted, setMounted] = React.useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isLoading && !isAuthenticated && pathname !== '/admin/login') {
      router.push('/admin/login');
    }
  }, [isAuthenticated, isLoading, pathname, router]);

  if (!mounted || isLoading) {
    return (
      <div style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: '40px', height: '40px', border: '3px solid var(--border)', borderTopColor: 'var(--amber-500)', borderRadius: '50%', animation: 'spin 0.8s linear infinite', margin: '0 auto 1rem auto' }} />
          <div style={{ color: 'var(--muted)', fontSize: '0.875rem', fontWeight: 600 }}>Verifying staff admin clearance...</div>
        </div>
        <style jsx>{`
          @keyframes spin { to { transform: rotate(360deg); } }
        `}</style>
      </div>
    );
  }

  // Not authenticated
  if (!isAuthenticated && pathname !== '/admin/login') {
    return null;
  }

  // Check route permission
  if (isAuthenticated && !canAccessRoute(pathname)) {
    return (
      <div style={{ padding: '4rem 1rem', textAlign: 'center' }}>
        <div className="card-academic" style={{ maxWidth: '500px', margin: '0 auto', padding: '2.5rem' }}>
          <AlertCircle size={48} style={{ color: 'var(--red-600)', margin: '0 auto 1rem auto' }} />
          <h2 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
            Access Restricted (RBAC Policy)
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.5rem' }}>
            Your staff account does not have permission to access the route <code>{pathname}</code>.
          </p>
          <button
            type="button"
            onClick={() => router.push('/admin')}
            className="btn-primary"
          >
            Return to Allowed Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* 60-Second Warning Toast */}
      {showWarning && !isLocked && (
        <div
          role="alert"
          style={{
            position: 'fixed',
            top: '20px',
            right: '20px',
            backgroundColor: '#FEF3C7',
            border: '2px solid #F59E0B',
            borderRadius: 'var(--radius-md)',
            padding: '1rem 1.25rem',
            color: '#92400E',
            fontSize: '0.875rem',
            fontWeight: 600,
            zIndex: 9999,
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            alignItems: 'center',
            gap: '0.625rem'
          }}
        >
          <AlertCircle size={18} style={{ color: '#D97706' }} />
          <span>Console idle! Auto-locking in {secondsUntilLock}s due to inactivity.</span>
        </div>
      )}

      {/* Screen Lock Screen */}
      {isLocked && <LockScreen />}

      <div style={{ filter: isLocked ? 'blur(8px)' : 'none', pointerEvents: isLocked ? 'none' : 'auto', transition: 'filter 0.3s ease' }}>
        {children}
      </div>
    </>
  );
};
