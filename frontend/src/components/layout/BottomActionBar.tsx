'use client';

import React from 'react';
import Link from 'next/link';
import { FileText, UserPlus, Menu } from 'lucide-react';
import { useDelegateAuth } from '@/context/DelegateAuthProvider';

interface BottomActionBarProps {
  onOpenMenu: () => void;
}

export const BottomActionBar: React.FC<BottomActionBarProps> = ({ onOpenMenu }) => {
  const { isAuthenticated } = useDelegateAuth();

  return (
    <div
      className="d-md-none"
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 1050,
        backgroundColor: 'var(--surface)',
        borderTop: '1px solid var(--border)',
        boxShadow: '0 -4px 15px rgba(0, 0, 0, 0.08)',
        padding: '0.5rem 1rem env(safe-area-inset-bottom, 0.75rem) 1rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-around',
        gap: '0.5rem'
      }}
    >
      <Link
        href={isAuthenticated ? "/participant/submit-paper" : "/participant/login?redirect=/participant/submit-paper"}
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          padding: '0.4rem 0.2rem',
          color: 'var(--text)',
          fontSize: '0.75rem',
          fontWeight: 600,
          textDecoration: 'none'
        }}
      >
        <FileText size={18} style={{ color: 'var(--blue-600)' }} />
        <span>Submit Paper</span>
      </Link>

      <Link
        href={isAuthenticated ? "/participant/register" : "/participant/signup"}
        style={{
          flex: 1.2,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '0.375rem',
          padding: '0.55rem 0.75rem',
          backgroundColor: 'var(--blue-600)',
          color: '#FFFFFF',
          borderRadius: 'var(--radius-pill)',
          fontSize: '0.8125rem',
          fontWeight: 700,
          textDecoration: 'none',
          boxShadow: '0 2px 6px rgba(29, 78, 216, 0.3)'
        }}
      >
        <UserPlus size={15} />
        <span>Register</span>
      </Link>

      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Open navigation menu"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '0.2rem',
          padding: '0.4rem 0.2rem',
          color: 'var(--text)',
          fontSize: '0.75rem',
          fontWeight: 600,
          background: 'none',
          border: 'none',
          cursor: 'pointer'
        }}
      >
        <Menu size={18} style={{ color: 'var(--navy-900)' }} />
        <span>Menu</span>
      </button>
    </div>
  );
};
