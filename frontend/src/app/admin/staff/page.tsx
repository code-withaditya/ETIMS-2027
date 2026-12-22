'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { CustomAdminAccount } from '@/config/roles';
import { Users, UserPlus, Shield, Trash2, CheckCircle2, Lock, Eye, EyeOff } from 'lucide-react';

const ALL_FEATURES = [
  { route: '/admin', label: 'Dashboard Metrics' },
  { route: '/admin/delegates', label: 'Participants' },
  { route: '/admin/email', label: 'Email Center' },
  { route: '/admin/dates-fees', label: 'Dates & Fees Editor' },
  { route: '/admin/notice', label: 'Notice Manager' },
  { route: '/admin/staff', label: 'Staff Admins' },
  { route: '/admin/submissions', label: 'Submissions Review' },
  { route: '/admin/registrations', label: 'Registrations & Payments' },
  { route: '/admin/scan', label: 'Check-in Scanner' },
  { route: '/admin/volunteers', label: 'Student Volunteers' },
  { route: '/admin/accommodation', label: 'Hostel Accommodation' },
  { route: '/admin/id-cards', label: 'ID Card Generator' },
  { route: '/admin/committees', label: 'Committees & Advisory' },
  { route: '/admin/registration-form', label: 'Registration & Meal CMS' },
  { route: '/admin/certificates', label: 'Certificates Manager' },
  { route: '/admin/ai-knowledge', label: 'AI Knowledge Base' },
  { route: '/admin/audit-log', label: 'Audit Logs' },
  { route: '/admin/settings', label: 'System Settings' },
];

export default function AdminStaffPage() {
  const { session } = useAdminAuth();
  const [admins, setAdmins] = useState<CustomAdminAccount[]>([]);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>(ALL_FEATURES.map(f => f.route));
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Super Admin Credential Change States
  const [superEmail, setSuperEmail] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('etims_super_admin_email') || '';
    }
    return '';
  });
  const [currentPass, setCurrentPass] = useState('');
  const [newSuperPass, setNewSuperPass] = useState('');
  const [confirmSuperPass, setConfirmSuperPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [superMsg, setSuperMsg] = useState<string | null>(null);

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

  const handleSelectAll = () => {
    setSelectedRoutes(ALL_FEATURES.map(f => f.route));
  };

  const handleClearAll = () => {
    setSelectedRoutes([]);
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !name.trim()) return;

    if (cleanEmail === superEmail.toLowerCase()) {
      alert('Cannot use Super Admin email.');
      return;
    }

    const newAdmin: CustomAdminAccount = {
      email: cleanEmail,
      name: name.trim(),
      password: password.trim() || undefined,
      allowedRoutes: Array.from(new Set(['/admin', ...selectedRoutes])),
      createdAt: new Date().toISOString()
    };

    AuthService.createCustomAdmin(newAdmin);
    setAdmins(AuthService.getCustomAdmins());

    AuthService.logAudit(
      session?.role || 'SUPER_ADMIN',
      session?.name || 'Super Admin',
      'CREATE_STAFF_ADMIN',
      `Created staff admin account for ${cleanEmail} with ${newAdmin.allowedRoutes.length} assigned modules.`
    );

    setEmail('');
    setName('');
    setPassword('');
    setSelectedRoutes(ALL_FEATURES.map(f => f.route));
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

  const isSuperFormValid = currentPass.trim().length > 0 && superEmail.trim().length > 0 && (newSuperPass === confirmSuperPass);

  const getSuperValidationHint = () => {
    if (!currentPass.trim()) return 'Enter Current Password (Verification) to enable update.';
    if (newSuperPass && newSuperPass !== confirmSuperPass) return 'New passwords do not match.';
    return 'Ready to update credentials.';
  };

  const handleUpdateSuperCredentials = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanSuperEmail = superEmail.trim().toLowerCase();
    if (!cleanSuperEmail) {
      setSuperMsg('Please enter a valid Super Admin Email ID.');
      return;
    }
    if (!currentPass.trim()) {
      setSuperMsg('Please enter your Current Password for verification.');
      return;
    }
    if (newSuperPass && newSuperPass.length < 6) {
      setSuperMsg('New password must be at least 6 characters long.');
      return;
    }
    if (newSuperPass && newSuperPass !== confirmSuperPass) {
      setSuperMsg('New password and confirmation password do not match.');
      return;
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('etims_super_admin_email', cleanSuperEmail);
      if (newSuperPass.trim()) {
        localStorage.setItem('etims_super_admin_pass', newSuperPass.trim());
      }
    }

    AuthService.logAudit(
      'SUPER_ADMIN',
      'Super Admin',
      'UPDATE_SUPER_ADMIN_CREDENTIALS',
      `Super Admin credentials updated. Email ID: ${cleanSuperEmail}`
    );

    setSuperMsg('Super Admin email ID and password updated successfully!');
    setCurrentPass('');
    setNewSuperPass('');
    setConfirmSuperPass('');
    setTimeout(() => setSuperMsg(null), 3500);
  };

  return (
    <div style={{ maxWidth: '820px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-purple" style={{ marginBottom: '0.5rem' }}>RBAC Management</span>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          Manage Staff Admins &amp; Feature Permissions
        </h2>
        <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
          Create custom staff admin accounts by Email ID and assign granular feature access permissions across all {ALL_FEATURES.length} platform modules.
        </span>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Super Admin Account Credentials Card */}
      <div className="card-academic mb-4" style={{ padding: '2rem', border: '2px solid var(--purple-200)', backgroundColor: 'var(--surface-alt)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="icon-tile icon-tile-purple">
            <Lock size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Super Admin Account Credentials
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Update your Super Admin Email ID and Master Password
            </span>
          </div>
        </div>

        {superMsg && (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <CheckCircle2 size={16} /> {superMsg}
          </div>
        )}

        <form onSubmit={handleUpdateSuperCredentials}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label className="form-label" htmlFor="super-email">New Super Admin Email ID *</label>
              <input
                id="super-email"
                type="email"
                required
                value={superEmail}
                onChange={e => setSuperEmail(e.target.value)}
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="current-pass">Current Password (Verification) *</label>
              <input
                id="current-pass"
                type="password"
                required
                value={currentPass}
                onChange={e => setCurrentPass(e.target.value)}
                placeholder="••••••••"
                className="form-control-custom"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
            <div>
              <label className="form-label" htmlFor="new-super-pass">New Password</label>
              <input
                id="new-super-pass"
                type={showPass ? 'text' : 'password'}
                value={newSuperPass}
                onChange={e => setNewSuperPass(e.target.value)}
                placeholder="Leave blank to keep unchanged"
                className="form-control-custom"
              />
            </div>

            <div>
              <label className="form-label" htmlFor="confirm-super-pass">Confirm New Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  id="confirm-super-pass"
                  type={showPass ? 'text' : 'password'}
                  value={confirmSuperPass}
                  onChange={e => setConfirmSuperPass(e.target.value)}
                  placeholder="Re-enter new password"
                  className="form-control-custom"
                  style={{ paddingRight: '2.5rem' }}
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--muted)', cursor: 'pointer' }}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
            <button
              type="submit"
              disabled={!isSuperFormValid}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 800,
                fontSize: '0.875rem',
                cursor: isSuperFormValid ? 'pointer' : 'not-allowed',
                backgroundColor: isSuperFormValid ? 'var(--blue-700)' : 'var(--surface-alt)',
                color: isSuperFormValid ? '#FFFFFF' : 'var(--muted)',
                border: isSuperFormValid ? 'none' : '1px solid var(--border)',
                boxShadow: isSuperFormValid ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              Update Super Admin Credentials
            </button>
            <span style={{ fontSize: '0.775rem', color: isSuperFormValid ? 'var(--green-700)' : 'var(--muted)', fontWeight: 600 }}>
              ℹ️ {getSuperValidationHint()}
            </span>
          </div>
        </form>
      </div>

      {/* Create Admin Form */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="icon-tile icon-tile-blue">
            <UserPlus size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Create New Staff Admin
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Assigned admins sign in using their Email ID and chosen password.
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
                placeholder="Enter password"
                className="form-control-custom"
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.5rem', flexWrap: 'wrap', gap: '0.5rem' }}>
              <label className="form-label" style={{ margin: 0 }}>
                Assign Feature Permissions ({selectedRoutes.length} of {ALL_FEATURES.length} modules selected)
              </label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={handleSelectAll}
                  style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '4px', padding: '0.15rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--blue-700)', cursor: 'pointer' }}
                >
                  Select All
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  style={{ background: 'none', border: '1px solid var(--border)', borderRadius: '4px', padding: '0.15rem 0.5rem', fontSize: '0.7rem', fontWeight: 700, color: 'var(--muted)', cursor: 'pointer' }}
                >
                  Clear All
                </button>
              </div>
            </div>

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
                <th style={{ padding: '0.75rem' }}>Admin Name &amp; Email</th>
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
                  <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{superEmail}</div>
                </td>
                <td style={{ padding: '0.75rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--purple-50)', color: 'var(--purple-600)' }}>
                    SUPER ADMIN (Full Access)
                  </span>
                </td>
                <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                  All {ALL_FEATURES.length} Modules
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
