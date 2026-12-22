'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { PaperService } from '@/services/paper.service';
import { PaymentService } from '@/services/payment.service';
import { AuthService } from '@/services/auth.service';
import {
  LayoutDashboard, Users, Calendar, FileText,
  CreditCard, QrCode, Bot, FileSpreadsheet, Settings, BellRing, UserCheck, Mail, Award, BadgeCheck, Building2
} from 'lucide-react';

interface NavGroup {
  groupLabel: string;
  items: {
    href: string;
    label: string;
    icon: any;
    count?: number;
    highlight?: boolean;
  }[];
}

export const AdminSidebar: React.FC = () => {
  const pathname = usePathname();
  const { canAccessRoute } = useAdminAuth();

  const [paperCount, setPaperCount] = useState(0);
  const [regCount, setRegCount] = useState(0);
  const [auditCount, setAuditCount] = useState(0);
  const [volCount, setVolCount] = useState(0);

  useEffect(() => {
    setPaperCount(PaperService.getAll().length);
    setRegCount(PaymentService.getAll().length);
    setAuditCount(AuthService.getAuditLogs().length);
    if (typeof window !== 'undefined') {
      try {
        const v = JSON.parse(localStorage.getItem('etims2027_volunteers_db') || '[]');
        setVolCount(v.filter((x: any) => x.status === 'pending').length);
      } catch {
        setVolCount(0);
      }
    }
  }, [pathname]);

  const navGroups: NavGroup[] = [
    {
      groupLabel: 'Overview',
      items: [
        { href: '/admin', label: 'Dashboard Metrics', icon: LayoutDashboard },
      ]
    },
    {
      groupLabel: 'Participants & Event Ops',
      items: [
        { href: '/admin/delegates', label: 'Participants', icon: Users },
        { href: '/admin/submissions', label: 'Submissions Review', icon: FileText, count: paperCount },
        { href: '/admin/registrations', label: 'Registrations & Payments', icon: CreditCard, count: regCount, highlight: true },
        { href: '/admin/scan', label: 'Check-in Scanner', icon: QrCode },
        { href: '/admin/volunteers', label: 'Student Volunteers', icon: UserCheck, count: volCount, highlight: volCount > 0 },
        { href: '/admin/accommodation', label: 'Hostel Accommodation', icon: Building2 },
        { href: '/admin/id-cards', label: 'ID Card Generator', icon: BadgeCheck, highlight: true },
        { href: '/admin/certificates', label: 'Certificates Manager', icon: Award, highlight: true },
      ]
    },
    {
      groupLabel: 'Content & Outreach',
      items: [
        { href: '/admin/notice', label: 'Notice Manager', icon: BellRing },
        { href: '/admin/email', label: 'Email Center', icon: Mail, highlight: true },
        { href: '/admin/email?tab=inbox', label: 'Official Inquiries', icon: Mail },
        { href: '/admin/dates-fees', label: 'Dates & Fees Editor', icon: Calendar },
        { href: '/admin/registration-form', label: 'Registration & Meal CMS', icon: FileSpreadsheet },
        { href: '/admin/committees', label: 'Committees & Advisory', icon: Users },
        { href: '/admin/ai-knowledge', label: 'AI Knowledge Base', icon: Bot },
      ]
    },
    {
      groupLabel: 'System & Access',
      items: [
        { href: '/admin/staff', label: 'Staff Admins', icon: UserCheck },
        { href: '/admin/audit-log', label: 'Audit Logs', icon: FileSpreadsheet, count: auditCount },
        { href: '/admin/settings', label: 'System Settings', icon: Settings },
      ]
    }
  ];

  return (
    <nav
      className="admin-sidebar-nav"
      style={{
        width: '100%',
        maxWidth: '100%',
        backgroundColor: 'var(--surface)',
        border: '1px solid var(--border)',
        padding: '1.25rem 0.75rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        overflowY: 'auto',
        maxHeight: 'calc(100vh - 120px)',
        position: 'sticky',
        top: '1.5rem',
        borderRadius: 'var(--radius-lg)',
        boxShadow: 'var(--shadow-sm)'
      }}
    >
      <div style={{ fontSize: '0.6875rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--muted)', padding: '0 0.5rem 0.25rem 0.5rem', borderBottom: '1px solid var(--border)' }}>
        Admin Navigation
      </div>

      {navGroups.map((group, idx) => {
        const allowedGroupItems = group.items.filter(item => canAccessRoute(item.href));
        if (allowedGroupItems.length === 0) return null;

        return (
          <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            <div style={{ fontSize: '0.625rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.09em', color: 'var(--muted)', padding: '0.2rem 0.5rem 0.35rem 0.5rem', opacity: 0.85 }}>
              {group.groupLabel}
            </div>

            {allowedGroupItems.map(item => {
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
                    padding: '0.5rem 0.65rem',
                    borderRadius: 'var(--radius-md)',
                    fontSize: '0.8rem',
                    fontWeight: isActive ? 750 : 600,
                    textDecoration: 'none',
                    backgroundColor: isActive ? 'var(--blue-50)' : 'transparent',
                    color: isActive ? 'var(--blue-700)' : 'var(--text)',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                    borderLeft: isActive ? '3px solid var(--blue-600)' : '3px solid transparent',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', whiteSpace: 'nowrap', minWidth: 0 }}>
                    <Icon size={16} style={{ color: isActive ? 'var(--blue-600)' : 'var(--muted)', flexShrink: 0 }} />
                    <span style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {item.label}
                    </span>
                  </div>

                  {item.count !== undefined && (
                    <span
                      style={{
                        fontSize: '0.65rem',
                        fontWeight: 800,
                        padding: '0.1rem 0.4rem',
                        borderRadius: 'var(--radius-pill)',
                        backgroundColor: item.highlight ? 'var(--blue-600)' : 'var(--surface-alt)',
                        color: item.highlight ? '#FFFFFF' : 'var(--muted)',
                        marginLeft: '0.4rem',
                        flexShrink: 0,
                        fontVariantNumeric: 'tabular-nums'
                      }}
                    >
                      {item.count}
                    </span>
                  )}
                </Link>
              );
            })}
          </div>
        );
      })}
    </nav>
  );
};
