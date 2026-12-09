'use client';

import React, { useState, useEffect } from 'react';
import { AuthService } from '@/services/auth.service';
import { api } from '@/services/apiClient';
import { AuditLogEntry } from '@/types';
import { Activity, Search, Shield, Clock } from 'lucide-react';

export default function AdminAuditLogPage() {
  const [logs, setLogs] = useState<AuditLogEntry[]>([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setLogs(AuthService.getAuditLogs());
    api
      .get<{ success: boolean; logs: any[] }>('/audit-log?limit=200')
      .then((res) => {
        if (Array.isArray(res?.logs)) {
          const mapped: AuditLogEntry[] = res.logs.map((l) => ({
            id: l.id,
            timestamp: l.timestamp,
            role: l.role,
            actor: l.user_name || l.actor || 'Staff',
            action: l.action,
            details: l.details || '',
            targetId: l.user_id,
          }));
          setLogs(mapped);
        }
      })
      .catch(() => {});
  }, []);

  const filtered = logs.filter(l => {
    const term = search.toLowerCase();
    return !search ||
      l.action.toLowerCase().includes(term) ||
      l.actor.toLowerCase().includes(term) ||
      l.details.toLowerCase().includes(term) ||
      l.role.toLowerCase().includes(term);
  });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.75rem' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Administrative Audit Trail
          </h2>
          <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
            Immutable chronological logging of all administrative and volunteer actions
          </span>
        </div>
      </div>

      {/* Search */}
      <div className="card-academic" style={{ padding: '1.25rem', marginBottom: '1.5rem', position: 'relative' }}>
        <Search size={16} style={{ position: 'absolute', left: '2rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--muted)' }} />
        <input
          type="text"
          placeholder="Search by actor, role, action, or details..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="form-control-custom"
          style={{ paddingLeft: '2.5rem', fontSize: '0.875rem' }}
        />
      </div>

      {/* Table */}
      <div className="card-academic" style={{ padding: 0, overflowX: 'auto' }}>
        {filtered.length === 0 ? (
          <div style={{ padding: '3.5rem 1rem', textAlign: 'center', color: 'var(--muted)', fontSize: '0.875rem' }}>
            No audit logs recorded yet in this session.
          </div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '780px' }}>
            <thead>
              <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem 1.25rem' }}>Timestamp</th>
                <th style={{ padding: '0.75rem 1rem' }}>Staff Actor</th>
                <th style={{ padding: '0.75rem 1rem' }}>Role</th>
                <th style={{ padding: '0.75rem 1rem' }}>Action Event</th>
                <th style={{ padding: '0.75rem 1rem' }}>Details</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(entry => (
                <tr key={entry.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.8125rem' }}>
                  <td style={{ padding: '0.85rem 1.25rem', fontFamily: 'var(--font-mono)', color: 'var(--muted)', whiteSpace: 'nowrap' }}>
                    {new Date(entry.timestamp).toLocaleString('en-IN')}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontWeight: 700, color: 'var(--navy-900)' }}>
                    {entry.actor}
                  </td>
                  <td style={{ padding: '0.85rem 1rem' }}>
                    <span className="badge-pill" style={{ margin: 0, fontSize: '0.65rem' }}>
                      {entry.role}
                    </span>
                  </td>
                  <td style={{ padding: '0.85rem 1rem', fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--blue-700)' }}>
                    {entry.action}
                  </td>
                  <td style={{ padding: '0.85rem 1rem', color: 'var(--text)' }}>
                    {entry.details}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
