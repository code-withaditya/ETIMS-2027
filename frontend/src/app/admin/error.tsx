'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, RefreshCw, ShieldAlert } from 'lucide-react';

export default function AdminErrorBoundaries({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  React.useEffect(() => {
    console.error('[Admin Error Boundary Caught]:', error?.message, error?.stack);
  }, [error]);

  return (
    <div style={{ padding: '4rem 1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', backgroundColor: 'var(--bg)' }}>
      <div className="card-academic" style={{ maxWidth: '480px', width: '100%', padding: '2.5rem', textAlign: 'center', border: '2px solid rgba(239, 68, 68, 0.3)', boxShadow: 'var(--shadow-lg)' }}>
        <div style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.25rem auto' }}>
          <ShieldAlert size={28} />
        </div>
        <h3 style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--navy-900)', marginBottom: '0.5rem', fontFamily: 'var(--font-sans)' }}>
          Something went wrong
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.75rem', lineHeight: 1.6, fontFamily: 'var(--font-sans)' }}>
          An unexpected error occurred in the administration workspace. Our secure logging mechanism has recorded the exception.
        </p>
        <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => reset()}
            className="btn-primary"
            style={{ backgroundColor: 'var(--burgundy)', borderColor: 'var(--burgundy)', padding: '0.65rem 1.5rem', fontSize: '0.875rem', display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}
          >
            <RefreshCw size={16} />
            <span>Reload Workspace</span>
          </button>
          <Link
            href="/admin"
            className="btn-secondary"
            style={{ padding: '0.65rem 1.5rem', fontSize: '0.875rem', textDecoration: 'none' }}
          >
            Return to Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
