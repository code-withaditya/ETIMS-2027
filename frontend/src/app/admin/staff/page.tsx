'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { AuthService } from '@/services/auth.service';
import { StorageService } from '@/services/storage.service';
import { STORE_KEYS } from '@/config/store-keys';
import { api } from '@/services/apiClient';
import { Users, UserPlus, Trash2, CheckCircle2, Lock, Eye, EyeOff, RefreshCw, AlertCircle, Mail, Edit3, X } from 'lucide-react';

interface DbStaffAccount {
  id: string;
  email: string;
  name: string;
  role: string;
  allowedRoutes: string[];
  isPrimarySuperAdmin?: boolean;
  createdAt?: string;
}

const ALL_FEATURES = [
  { route: '/admin', label: 'Dashboard Metrics' },
  { route: '/admin/delegates', label: 'Participants' },
  { route: '/admin/email', label: 'Email Center & Inquiries' },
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
  const { session, refreshSession } = useAdminAuth();
  const [staffList, setStaffList] = useState<DbStaffAccount[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [listError, setListError] = useState<string | null>(null);

  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [selectedRoutes, setSelectedRoutes] = useState<string[]>(ALL_FEATURES.map(f => f.route));
  const [creating, setCreating] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  // Super Admin Credential Change States
  const [superEmail, setSuperEmail] = useState(session?.email || '');
  const [currentPass, setCurrentPass] = useState('');
  const [newSuperPass, setNewSuperPass] = useState('');
  const [confirmSuperPass, setConfirmSuperPass] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [updatingSuper, setUpdatingSuper] = useState(false);
  const [superMsg, setSuperMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  // Edit existing staff admin modal state
  const [editingStaff, setEditingStaff] = useState<DbStaffAccount | null>(null);
  const [editName, setEditName] = useState('');
  const [editRoutes, setEditRoutes] = useState<string[]>([]);
  const [editNewPassword, setEditNewPassword] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const loadStaffList = useCallback(async () => {
    setLoadingList(true);
    setListError(null);
    try {
      const res = await api.get<{ success: boolean; staff: DbStaffAccount[] }>('/auth/staff');
      const rows = Array.isArray(res?.staff) ? res.staff : [];
      setStaffList(rows);
      const superRow = rows.find((r) => String(r.role).toUpperCase() === 'SUPER_ADMIN');
      if (superRow?.email) {
        setSuperEmail(superRow.email);
      }
    } catch (err: any) {
      setListError(err?.message || 'Failed to load staff admin accounts from PostgreSQL.');
    } finally {
      setLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadStaffList();
  }, [loadStaffList]);

  useEffect(() => {
    if (session?.email && !superEmail) {
      setSuperEmail(session.email);
    }
  }, [session?.email, superEmail]);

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
    setSelectedRoutes(['/admin']);
  };

  const handleCreateAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = name.trim();
    const rawPass = password.trim();
    if (!cleanEmail || !cleanName || rawPass.length < 6) {
      setCreateError('Please enter email, full name, and a password of at least 6 characters.');
      return;
    }

    setCreating(true);
    setCreateError(null);
    setSuccessMsg(null);
    try {
      const res = await api.post<{
        success: boolean;
        staff?: DbStaffAccount;
        mailSent?: boolean;
        mailError?: string | null;
      }>('/auth/staff', {
        email: cleanEmail,
        name: cleanName,
        password: rawPass,
        allowedRoutes: Array.from(new Set(['/admin', ...selectedRoutes])),
      });

      AuthService.logAudit(
        session?.role || 'SUPER_ADMIN',
        session?.name || 'Super Admin',
        'CREATE_STAFF_ADMIN',
        `Created PostgreSQL staff admin ${cleanEmail} with ${selectedRoutes.length} modules.`
      );

      setEmail('');
      setName('');
      setPassword('');
      setSelectedRoutes(ALL_FEATURES.map(f => f.route));
      const mailNote = res?.mailSent
        ? `Login credentials & assigned modules emailed to ${cleanEmail}.`
        : `Account saved to PostgreSQL, but email could not be sent${res?.mailError ? ` (${res.mailError})` : ' (check Email Center logs)'}.`;
      setSuccessMsg(`Staff admin "${cleanName}" (${cleanEmail}) created! ${mailNote}`);
      await loadStaffList();
    } catch (err: any) {
      setCreateError(err?.message || 'Failed to create staff admin account.');
    } finally {
      setCreating(false);
    }
  };

  const handleDeleteAdmin = async (adm: DbStaffAccount) => {
    if (!confirm(`Revoke and permanently delete staff admin account "${adm.email}" from PostgreSQL?`)) return;
    try {
      await api.delete(`/auth/staff/${adm.id}`);
      setSuccessMsg(`Staff admin ${adm.email} revoked and deleted.`);
      await loadStaffList();
    } catch (err: any) {
      setListError(err?.message || 'Failed to delete staff admin.');
    }
  };

  const openEditModal = (adm: DbStaffAccount) => {
    setEditingStaff(adm);
    setEditName(adm.name);
    setEditRoutes(adm.allowedRoutes?.length ? adm.allowedRoutes : ['/admin']);
    setEditNewPassword('');
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStaff || savingEdit) return;
    setSavingEdit(true);
    try {
      const res = await api.patch<{ success: boolean; mailSent?: boolean }>(`/auth/staff/${editingStaff.id}`, {
        name: editName.trim(),
        allowedRoutes: Array.from(new Set(['/admin', ...editRoutes])),
        ...(editNewPassword.trim() ? { password: editNewPassword.trim() } : {}),
      });
      setSuccessMsg(
        `Updated "${editName.trim()}" (${editingStaff.email})${
          editNewPassword.trim()
            ? res?.mailSent
              ? ' and emailed updated credentials.'
              : ' (password reset; check Email Center for SMTP status).'
            : '.'
        }`
      );
      setEditingStaff(null);
      await loadStaffList();
    } catch (err: any) {
      alert(err?.message || 'Failed to update staff admin.');
    } finally {
      setSavingEdit(false);
    }
  };

  const isSuperFormValid = currentPass.trim().length > 0 && superEmail.trim().length > 0 && newSuperPass === confirmSuperPass;

  const getSuperValidationHint = () => {
    if (!currentPass.trim()) return 'Enter Current Password (Verification) to enable update.';
    if (newSuperPass && newSuperPass.length < 6) return 'New password must be at least 6 characters.';
    if (newSuperPass && newSuperPass !== confirmSuperPass) return 'New passwords do not match.';
    return 'Ready to update PostgreSQL Super Admin credentials.';
  };

  const handleUpdateSuperCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (updatingSuper) return;
    const cleanSuperEmail = superEmail.trim().toLowerCase();
    if (!cleanSuperEmail || !currentPass.trim()) {
      setSuperMsg({ kind: 'error', text: 'Email and current password are required.' });
      return;
    }
    if (newSuperPass && newSuperPass.length < 6) {
      setSuperMsg({ kind: 'error', text: 'New password must be at least 6 characters long.' });
      return;
    }
    if (newSuperPass && newSuperPass !== confirmSuperPass) {
      setSuperMsg({ kind: 'error', text: 'New password and confirmation password do not match.' });
      return;
    }

    setUpdatingSuper(true);
    setSuperMsg(null);
    try {
      const res = await api.put<{ success: boolean; token?: string; user?: any; message?: string }>('/auth/super-credentials', {
        email: cleanSuperEmail,
        currentPassword: currentPass.trim(),
        ...(newSuperPass.trim() ? { newPassword: newSuperPass.trim() } : {}),
      });

      if (res?.token && session) {
        sessionStorage.setItem('etims.admin_jwt_token', res.token);
        StorageService.set(STORE_KEYS.ADMIN_SESSION, {
          ...session,
          email: res.user?.email || cleanSuperEmail,
          token: res.token,
        });
        refreshSession();
      }

      setSuperMsg({ kind: 'success', text: 'Super Admin email ID and password updated in PostgreSQL!' });
      setCurrentPass('');
      setNewSuperPass('');
      setConfirmSuperPass('');
      await loadStaffList();
    } catch (err: any) {
      setSuperMsg({ kind: 'error', text: err?.message || 'Failed to update Super Admin credentials.' });
    } finally {
      setUpdatingSuper(false);
    }
  };

  const superAdminRow = staffList.find((s) => String(s.role).toUpperCase() === 'SUPER_ADMIN');
  const customAdmins = staffList.filter((s) => String(s.role).toUpperCase() !== 'SUPER_ADMIN');

  return (
    <div style={{ maxWidth: '880px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '2rem' }}>
        <div>
          <span className="badge-pill badge-purple" style={{ marginBottom: '0.5rem' }}>PostgreSQL RBAC Management</span>
          <h2 style={{ fontFamily: 'var(--font-heading)', fontSize: '1.75rem', fontWeight: 700, color: 'var(--burgundy)', margin: 0 }}>
            Manage Staff Admins &amp; Feature Permissions
          </h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            All staff admin accounts are stored securely in PostgreSQL. New admins receive their credentials and module permissions by email automatically.
          </span>
        </div>

        <button
          type="button"
          onClick={loadStaffList}
          disabled={loadingList}
          className="btn-secondary"
          style={{ padding: '0.45rem 0.95rem', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
        >
          <RefreshCw size={14} className={loadingList ? 'spin-icon' : ''} />
          <span>{loadingList ? 'Refreshing…' : 'Refresh DB'}</span>
        </button>
      </div>

      {listError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.85rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <AlertCircle size={18} /> {listError}
        </div>
      )}

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', border: '1px solid #86EFAC', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Canonical Super Admin Account Credentials Card */}
      <div className="card-academic mb-4" style={{ padding: '2rem', border: '2px solid var(--purple-200)', backgroundColor: 'var(--surface-alt)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="icon-tile icon-tile-purple">
            <Lock size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Primary Super Admin Account Credentials
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Single canonical Super Admin email &amp; password stored in PostgreSQL ({superAdminRow?.email || session?.email || 'loading...'})
            </span>
          </div>
        </div>

        {superMsg && (
          <div
            style={{
              backgroundColor: superMsg.kind === 'success' ? 'var(--green-50)' : 'var(--red-50)',
              color: superMsg.kind === 'success' ? 'var(--green-700)' : 'var(--red-600)',
              padding: '0.75rem 1rem',
              borderRadius: 'var(--radius-md)',
              fontSize: '0.8125rem',
              fontWeight: 600,
              marginBottom: '1rem',
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
            }}
          >
            {superMsg.kind === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />} {superMsg.text}
          </div>
        )}

        <form onSubmit={handleUpdateSuperCredentials}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label className="form-label" htmlFor="super-email">Super Admin Email ID *</label>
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

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem', marginBottom: '1.25rem' }}>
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
              disabled={!isSuperFormValid || updatingSuper}
              style={{
                padding: '0.65rem 1.5rem',
                borderRadius: 'var(--radius-md)',
                fontWeight: 800,
                fontSize: '0.875rem',
                cursor: isSuperFormValid && !updatingSuper ? 'pointer' : 'not-allowed',
                backgroundColor: isSuperFormValid ? 'var(--blue-700)' : 'var(--surface-alt)',
                color: isSuperFormValid ? '#FFFFFF' : 'var(--muted)',
                border: isSuperFormValid ? 'none' : '1px solid var(--border)',
                boxShadow: isSuperFormValid ? 'var(--shadow-sm)' : 'none',
                transition: 'all 0.15s ease'
              }}
            >
              {updatingSuper ? 'Updating Credentials…' : 'Update Super Admin Credentials'}
            </button>
            <span style={{ fontSize: '0.775rem', color: isSuperFormValid ? 'var(--green-700)' : 'var(--muted)', fontWeight: 600 }}>
              ℹ️ {getSuperValidationHint()}
            </span>
          </div>
        </form>
      </div>

      {/* Create Staff Admin Form */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
          <div className="icon-tile icon-tile-blue">
            <UserPlus size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Create New Staff Admin &amp; Send Email Credentials
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Creates a Staff Admin in PostgreSQL and automatically emails login credentials to their official email ID.
            </span>
          </div>
        </div>

        {createError && (
          <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.82rem', fontWeight: 600, marginBottom: '1rem' }}>
            {createError}
          </div>
        )}

        <form onSubmit={handleCreateAdmin}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label className="form-label" htmlFor="admin-email">Official Admin Email ID *</label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. faculty@nsiterp.in"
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
              <label className="form-label" htmlFor="admin-pass">Assigned Password *</label>
              <input
                id="admin-pass"
                type="text"
                required
                minLength={6}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min 6 characters"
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
                  Dashboard Only
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '0.75rem', backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: 'var(--radius-md)' }}>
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

          <button type="submit" disabled={creating} className="btn-primary" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
            <Mail size={15} />
            <span>{creating ? 'Creating & Sending Email…' : 'Create Staff Admin & Email Credentials'}</span>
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
              Active Staff Admin Accounts ({staffList.length})
            </h3>
            <span style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>
              Live PostgreSQL staff &amp; Super Admin records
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
              {superAdminRow && (
                <tr style={{ borderBottom: '1px solid var(--border)', backgroundColor: 'var(--surface-alt)' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 800, color: 'var(--navy-900)' }}>{superAdminRow.name || 'Primary Super Admin'}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{superAdminRow.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--purple-50)', color: 'var(--purple-600)' }}>
                      PRIMARY SUPER ADMIN (Full Access)
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                    All {ALL_FEATURES.length} Modules
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', fontSize: '0.75rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                    System Root
                  </td>
                </tr>
              )}

              {customAdmins.map(adm => (
                <tr key={adm.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '0.75rem' }}>
                    <div style={{ fontWeight: 750, color: 'var(--navy-900)' }}>{adm.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{adm.email}</div>
                  </td>
                  <td style={{ padding: '0.75rem' }}>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, padding: '0.2rem 0.5rem', borderRadius: 'var(--radius-pill)', backgroundColor: 'var(--blue-50)', color: 'var(--blue-700)' }}>
                      {adm.role === 'CUSTOM_ADMIN' ? 'Staff Admin' : adm.role}
                    </span>
                  </td>
                  <td style={{ padding: '0.75rem', fontSize: '0.75rem', color: 'var(--muted)' }}>
                    {adm.allowedRoutes.length} Modules Assigned
                  </td>
                  <td style={{ padding: '0.75rem', textAlign: 'right', display: 'flex', justifyContent: 'flex-end', gap: '0.45rem' }}>
                    <button
                      type="button"
                      onClick={() => openEditModal(adm)}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--surface-alt)', color: 'var(--burgundy)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Edit3 size={12} /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteAdmin(adm)}
                      style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: 'var(--radius-sm)', cursor: 'pointer', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                    >
                      <Trash2 size={12} /> Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Staff Admin Modal */}
      {editingStaff && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.55)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          <div className="card-academic" style={{ maxWidth: '620px', width: '100%', padding: '1.75rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ margin: 0, fontWeight: 800, color: 'var(--burgundy)' }}>Edit Staff Admin</h3>
                <div style={{ fontSize: '0.78rem', color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{editingStaff.email}</div>
              </div>
              <button type="button" onClick={() => setEditingStaff(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSaveEdit}>
              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label">Full Name</label>
                <input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="form-control-custom"
                />
              </div>

              <div style={{ marginBottom: '1rem' }}>
                <label className="form-label">Reset Password (optional — emails new password if filled)</label>
                <input
                  type="text"
                  minLength={6}
                  value={editNewPassword}
                  onChange={(e) => setEditNewPassword(e.target.value)}
                  placeholder="Leave blank to keep existing password"
                  className="form-control-custom"
                />
              </div>

              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label">Assigned Modules ({editRoutes.length})</label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.6rem', backgroundColor: 'var(--surface-alt)', padding: '0.85rem', borderRadius: 'var(--radius-md)' }}>
                  {ALL_FEATURES.map((feat) => (
                    <label key={feat.route} style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer' }}>
                      <input
                        type="checkbox"
                        checked={editRoutes.includes(feat.route)}
                        onChange={() =>
                          setEditRoutes(editRoutes.includes(feat.route) ? editRoutes.filter((r) => r !== feat.route) : [...editRoutes, feat.route])
                        }
                      />
                      {feat.label}
                    </label>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
                <button type="button" onClick={() => setEditingStaff(null)} className="btn-secondary">Cancel</button>
                <button type="submit" disabled={savingEdit} className="btn-primary">
                  {savingEdit ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
