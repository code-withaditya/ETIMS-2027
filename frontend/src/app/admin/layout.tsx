'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { AdminGate } from '@/components/admin/AdminGate';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/';

  return (
    <>
      <head>
        <meta name="robots" content="noindex,nofollow" />
      </head>

      {isLoginPage ? (
        <div style={{ backgroundColor: 'var(--bg)', minHeight: '90vh' }}>
          {children}
        </div>
      ) : (
        <AdminGate>
          <div style={{ padding: '2.5rem 0 5rem 0', backgroundColor: 'var(--bg)', minHeight: '85vh' }}>
            <div className="container-custom">
              <AdminHeader />
              <div style={{ display: 'flex', gap: '2rem', alignItems: 'flex-start', marginTop: '1.5rem' }}>
                <AdminSidebar />
                <div style={{ flex: 1, minWidth: 0 }}>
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
