'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import { ChevronDown } from 'lucide-react';

export const AdminTabs: React.FC = () => {
  const pathname = usePathname();
  const { canAccessRoute } = useAdminAuth();
  const [moreOpen, setMoreOpen] = useState(false);

  const [paperCount, setPaperCount] = useState(0);
  const [regCount, setRegCount] = useState(0);
  const [auditCount, setAuditCount] = useState(0);

  useEffect(() => {
    setPaperCount(PaperService.getAll().length);
    setRegCount(PaymentService.getAll().length);
    setAuditCount(AuthService.getAuditLogs().length);
  }, [pathname]);

  const allTabs = [
    { href: '/admin', label: 'Dashboard Metrics' },
    { href: '/admin/delegates', label: 'Participants' },
    { href: '/admin/accommodation', label: 'Hostel Accommodation' },
    { href: '/admin/id-cards', label: 'ID Card Generator' },
    { href: '/admin/committees', label: 'Committees & Advisory' },
    { href: '/admin/registration-form', label: 'Registration & Meal CMS' },
    { href: '/admin/certificates', label: 'Certificates Manager' },
    { href: '/admin/dates-fees', label: 'Dates & Fees Editor' },
    { href: '/admin/submissions', label: `Submissions Review (${paperCount})` },
    { href: '/admin/registrations', label: `Registrations & Payments (${regCount})` },
    { href: '/admin/scan', label: 'Check-in Scanner' },
    { href: '/admin/ai-knowledge', label: 'AI Knowledge Base' },
    { href: '/admin/audit-log', label: `Audit Logs (${auditCount})` },
  ];

  const moreItems = [
    { href: '/admin/settings', label: 'System Settings' }
  ];

  const allowedTabs = allTabs.filter(t => canAccessRoute(t.href));

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '0.4rem',
        overflowX: 'auto',
        whiteSpace: 'nowrap',
        paddingBottom: '0.75rem',
        marginBottom: '2rem',
        borderBottom: '1px solid var(--border)'
      }}
    >
      {allowedTabs.map(tab => {
        const isActive = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            style={{
              padding: '0.5rem 1rem',
              borderRadius: 'var(--radius-pill)',
              fontSize: '0.8125rem',
              fontWeight: 700,
              textDecoration: 'none',
              backgroundColor: isActive ? 'var(--blue-600)' : 'var(--surface)',
              color: isActive ? '#FFFFFF' : 'var(--text)',
              border: isActive ? 'none' : '1px solid var(--border)',
              boxShadow: isActive ? '0 2px 8px rgba(29, 78, 216, 0.25)' : 'none',
              transition: 'all 0.15s ease',
              flexShrink: 0
            }}
          >
            {tab.label}
          </Link>
        );
      })}

      {/* More ▾ Dropdown */}
      <div style={{ position: 'relative', flexShrink: 0 }}>
        <button
          type="button"
          onClick={() => setMoreOpen(!moreOpen)}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.25rem',
            padding: '0.5rem 0.85rem',
            borderRadius: 'var(--radius-pill)',
            fontSize: '0.8125rem',
            fontWeight: 700,
            border: '1px solid var(--border)',
            backgroundColor: 'var(--surface)',
            color: 'var(--text)',
            cursor: 'pointer'
          }}
        >
          <span>More</span>
          <ChevronDown size={14} />
        </button>

        {moreOpen && (
          <div
            style={{
              position: 'absolute',
              top: '110%',
              left: 0,
              backgroundColor: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              boxShadow: 'var(--shadow-lg)',
              minWidth: '170px',
              padding: '0.5rem 0',
              zIndex: 100
            }}
          >
            {moreItems.map(item => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMoreOpen(false)}
                style={{
                  display: 'block',
                  padding: '0.5rem 1rem',
                  fontSize: '0.8125rem',
                  color: 'var(--text)',
                  textDecoration: 'none'
                }}
              >
                {item.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
