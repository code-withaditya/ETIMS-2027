'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import {
  LayoutDashboard, Users, Megaphone, Calendar, FileText,
  CreditCard, QrCode, Bot, FileSpreadsheet, Settings, BellRing, UserCheck
} from 'lucide-react';

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { canAccessRoute } = useAdminAuth();

  const [paperCount, setPaperCount] = useState(0);
  const [regCount, setRegCount] = useState(0);
  const [auditCount, setAuditCount] = useState(0);

  useEffect(() => {
    setPaperCount(PaperService.getAll().length);
    setRegCount(PaymentService.getAll().length);
    setAuditCount(AuthService.getAuditLogs().length);
  }, [pathname]);

  const navItems = [
    { href: '/admin', label: 'Dashboard Metrics', icon: LayoutDashboard },
    { href: '/admin/delegates', label: 'Delegates', icon: Users },
    { href: '/admin/announcements', label: 'Announcements Manager', icon: Megaphone },
    { href: '/admin/dates-fees', label: 'Dates & Fees Editor', icon: Calendar },
    { href: '/admin/notice', label: 'Notice Manager', icon: BellRing },
    { href: '/admin/staff', label: 'Staff Admins', icon: UserCheck },
    { href: '/admin/submissions', label: 'Submissions Review', icon: FileText, count: paperCount },
    { href: '/admin/registrations', label: 'Registrations & PhonePe', icon: CreditCard, count: regCount, highlight: true },
    { href: '/admin/scan', label: 'Check-in Scanner', icon: QrCode },
    { href: '/admin/ai-knowledge', label: 'AI Knowledge Base', icon: Bot },
    { href: '/admin/audit-log', label: 'Audit Logs', icon: FileSpreadsheet, count: auditCount },
    { href: '/admin/settings', label: 'System Settings', icon: Settings },
  ];

  const allowedItems = navItems.filter(item => canAccessRoute(item.href));

  return (
    <nav
      className="admin-sidebar-nav"
      style={{
        width: '100%',
        maxWidth: '100%',
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        padding: '1.25rem 0.85rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '0.35rem',
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 120px)',
        position: 'sticky',
        top: '1.5rem',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', padding: '0 0.75rem 0.5rem 0.75rem' }}>
        Admin Navigation
      </div>

      {allowedItems.map(item => {
        const isActive = pathname === item.href;
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0.65rem 0.85rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: isActive ? 750 : 600,
              textDecoration: 'none',
              backgroundColor: isActive ? 'var(--blue-50)' : 'transparent',
              color: isActive ? 'var(--blue-700)' : 'var(--text)',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', whiteSpace: 'nowrap' }}>
              <Icon size={17} style={{ color: isActive ? 'var(--blue-600)' : 'var(--muted)', flexShrink: 0 }} />
              <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                {item.label}
              </span>
            </div>

            {item.count !== undefined && (
              <span
                style={{
                  fontSize: '0.6875rem',
                  fontWeight: 800,
                  padding: '0.1rem 0.45rem',
                  borderRadius: 'var(--radius-pill)',
                  backgroundColor: item.highlight ? 'var(--blue-600)' : 'var(--surface-alt)',
                  color: item.highlight ? '#FFFFFF' : 'var(--muted)',
                  marginLeft: '0.5rem',
                  flexShrink: 0
                }}
              >
                {item.count}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
};
