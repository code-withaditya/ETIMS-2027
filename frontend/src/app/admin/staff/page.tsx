'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { CustomAdminAccount } from '@/config/roles';
import { Users, UserPlus, Shield, Trash2, CheckCircle2 } from 'lucide-react';

const ALL_FEATURES = [
  { route: '/admin', label: 'Dashboard Metrics' },
  { route: '/admin/delegates', label: 'Delegates' },
  { route: '/admin/announcements', label: 'Announcements Manager' },
  { route: '/admin/dates-fees', label: 'Dates & Fees Editor' },
  { route: '/admin/notice', label: 'Notice Manager' },
  { route: '/admin/submissions', label: 'Submissions Review' },
  { route: '/admin/registrations', label: 'Registrations & PhonePe' },
  { route: '/admin/scan', label: 'Check-in Scanner' },
  { route: '/admin/ai-knowledge', label: 'AI Knowledge Base' },
  { route: '/admin/audit-log', label: 'Audit Logs' },
  { route: '/admin/settings', label: 'System Settings' },
];

export default function AdminStaffPage() {
  const { session } = useAdminAuth();
  const [admins, setAdmins] = useState<CustomAdminAccount[]>([]);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('Etims@2027');
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>(['/admin', '/admin/scan']);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    setAdmins(AuthService.getCustomAdmins());
  }, []);

  const handleToggleRoute = (route: string) => {
    if (selectedRoutes.includes(route)) {
      setSelectedRoutes(selectedRoutes.filter(r => r !== route));
    } else {
      setSelectedRoutes([...selectedRoutes, route]);
    }
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !name.trim()) return;

    if (cleanEmail === 'superadmin@etims.demo') {
      alert('Cannot modify Super Admin email.');
      return;
    }

    const newAdmin: CustomAdminAccount = {
      email: cleanEmail,
      name: name.trim(),
      password: password.trim() || 'Etims@2027',
      allowedRoutes: Array.from(new Set(['/admin', ...selectedRoutes])),
      createdAt: new Date().toISOString()
    };

    AuthService.createCustomAdmin(newAdmin);
    setAdmins(AuthService.getCustomAdmins());

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Super Admin',
      'CREATE_STAFF_ADMIN',
      `Created staff admin account for ${cleanEmail} with password change and ${newAdmin.allowedRoutes.length} assigned modules.`
    );

    setEmail('');
    setName('');
    setPassword('Etims@2027');
    setSelectedRoutes(['/admin', '/admin/scan']);
    setSuccessMsg(`Staff admin "${newAdmin.name}" (${cleanEmail}) created successfully!`);
    setTimeout(() => setSuccessMsg(null), 3500);
  };

  const handleDeleteAdmin = (targetEmail: string) => {
    if (confirm(`Are you sure you want to revoke and delete admin account "${targetEmail}"?`)) {
      AuthService.removeCustomAdmin(targetEmail);
      setAdmins(AuthService.getCustomAdmins());
      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Super Admin',
        'REVOKE_STAFF_ADMIN',
        `Revoked staff admin account: ${targetEmail}`
      );
    }
  };

  return (
    <div style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-purple" style={{ marginBottom: '0.5rem' }}>RBAC Management</span>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          Manage Staff Admins & Feature Permissions
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Create custom staff admin accounts by Email ID and assign granular feature access permissions.
        </span>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Create Admin Form */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="icon-tile icon-tile-purple">
            <UserPlus size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Create New Staff Admin
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Assigned admins sign in using their Email ID (Password: <code>Etims@2027</code>)
            </span>
          </div>
        </div>

        <form onSubmit={handleCreateAdmin}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label className="form-label" htmlFor="admin-email">Admin Email ID *</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. staff@nsiterp.in"
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="admin-name">Full Name *</label>
              <input
                id="admin-name"
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Dr. Rajesh Kumar"
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="admin-pass">Password *</label>
              <input
                id="admin-pass"
                type="text"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Etims@2027"
                className="form-control-custom"
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
              Assign Feature Permissions (Select modules this admin can access)
            </label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
              {ALL_FEATURES.map(feat => {
                const isChecked = selectedRoutes.includes(feat.route);
                return (
                  <label key={feat.route} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--navy-900)', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleRoute(feat.route)}
                    />
                    {feat.label}
                  </label>
                );
              })}
            </div>
          </div>

          <button type="submit" className="btn-primary">
            Create Staff Admin Account
          </button>
        </form>
      </div>

      {/* Existing Staff Admins List */}
      <div className="card-academic" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
            <Users size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Active Staff Admin Accounts ({admins.length + 1})
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              List of Super Admin and registered custom staff admins
            </span>
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                <th style={{ padding: '0.75rem' }}>Admin Name & Email</th>
                <th style={{ padding: '0.75rem' }}>Role Tier</th>
                <th style={{ padding: '0.75rem' }}>Assigned Modules</th>
                <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {/* Super Admin Row */}
              <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface-alt)' }}>
                <td style={{ padding: '0.75rem' }}>
                  <div style={{ fontWeight: 800, color: 'var(--navy-900)' }}>Prof. Super Admin</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>superadmin@etims.demo</div>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--purple-50)', color: 'var(--purple-600)' }}>
                    SUPER ADMIN (Full Access)
                  </span>
                </td>
                <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                  All 11 Modules
                </td>
                <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                  System Root
                </td>
              </tr>

              {/* Custom Staff Admins */}
              {admins.map(adm => (
                <tr key={adm.email} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 750, color: 'var(--navy-900)' }}>{adm.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{adm.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--blue-50)', color: 'var(--blue-700)' }}>
                      Staff Admin
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {adm.allowedRoutes.length} Modules Assigned
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                    <button
                      type="button"
                      onClick={() => handleDeleteAdmin(adm.email)}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700 }}
                    >
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
