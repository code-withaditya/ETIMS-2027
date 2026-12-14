'use client';

import React, { useState, useEffect } from 'react';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { api } from '@/services/apiClient';
import { Users, CheckCircle2, Mail, Send, ExternalLink } from 'lucide-react';

export default function AdminVolunteersPage() {
  const [volunteers, setVolunteers] = useState<VolunteerApplication[]>([]);
  const [selectedVol, setSelectedVol] = useState<VolunteerApplication | null>(null);
  const [editPermissions, setEditPermissions] = useState<string[]>([]);
  const [resettingVolId, setResettingVolId] = useState<string | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  const handleResetVolunteerPassword = async (vol: VolunteerApplication) => {
    if (!confirm(`Generate a new random password and email it to ${vol.email}?`)) return;
    setResettingVolId(vol.id);
    setSuccessMsg(null);
    try {
      const res = await api.post<{ success: boolean; message: string }>(`/volunteers/${vol.id}/reset-password`, {});
      setSuccessMsg(res.message || `Password reset email sent to ${vol.email}.`);
    } catch (err: any) {
      setSuccessMsg(err?.message || 'Failed to reset volunteer password.');
    } finally {
      setResettingVolId(null);
    }
  };
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [emailPreviewModal, setEmailPreviewModal] = useState<{ vol: VolunteerApplication; pass: string } | null>(null);

  // Registration control states
  const [regOpen, setRegOpen] = useState(true);
  const [maxLimit, setMaxLimit] = useState(100);
  const [closedMsg, setClosedMsg] = useState('Student volunteer registrations have been temporarily closed by the Admin.');
  const [limitMsg, setLimitMsg] = useState('Maximum volunteer registration capacity has been reached.');
  const [savedSettings, setSavedSettings] = useState(false);

  const availablePermissions = [
    'Registration & Helpdesk',
    'Hall & Session Management',
    'Hospitality & Guest Reception',
    'AV & IT Support',
    'Photography & Outreach',
    'Check-In & Badge Desk'
  ];

  useEffect(() => {
    setVolunteers(VolunteerService.getAll());
    const ctrl = VolunteerService.getControls();
    setRegOpen(ctrl.isOpen);
    setMaxLimit(ctrl.maxLimit);
    setClosedMsg(ctrl.closedMsg);
    setLimitMsg(ctrl.limitMsg);

    VolunteerService.fetchAll()
      .then((list) => setVolunteers(list))
      .catch((err: any) => setLoadError(err?.message || 'Failed to load volunteers from database.'));

    VolunteerService.fetchControls()
      .then((remote) => {
        setRegOpen(remote.isOpen);
        setMaxLimit(remote.maxLimit);
        setClosedMsg(remote.closedMsg);
        setLimitMsg(remote.limitMsg);
      })
      .catch(() => {});
  }, []);

  const handleSaveControls = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await VolunteerService.saveControlsRemote({ isOpen: regOpen, maxLimit, closedMsg, limitMsg });
      setSavedSettings(true);
      setTimeout(() => setSavedSettings(false), 3000);
    } catch (err: any) {
      alert(err?.message || 'Failed to save volunteer controls to server.');
    }
  };

  const handleOpenModal = (v: VolunteerApplication) => {
    setSelectedVol(v);
    setEditPermissions(v.assignedPermissions || ['Registration & Helpdesk', 'Check-In & Badge Desk']);
  };

  const handleTogglePerm = (perm: string) => {
    if (editPermissions.includes(perm)) {
      setEditPermissions(editPermissions.filter(p => p !== perm));
    } else {
      setEditPermissions([...editPermissions, perm]);
    }
  };

  const handleSaveApproval = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVol) return;

    const finalPass = '';
    try {
      const approvedObj = await VolunteerService.approveRemote(selectedVol.id, editPermissions, finalPass);
      const updatedList = await VolunteerService.fetchAll().catch(() => VolunteerService.getAll());
      setVolunteers(updatedList);
      setSelectedVol(null);

      setEmailPreviewModal({ vol: approvedObj, pass: finalPass });
      setSuccessMsg(`Volunteer "${approvedObj.fullName}" approved and saved to database!`);
      setTimeout(() => setSuccessMsg(null), 4000);
    } catch (err: any) {
      alert(err?.message || 'Failed to approve volunteer.');
    }
  };

  const handleReject = async (id: string) => {
    if (confirm('Are you sure you want to reject this volunteer application?')) {
      try {
        await VolunteerService.rejectRemote(id);
        const updatedList = await VolunteerService.fetchAll().catch(() => VolunteerService.getAll());
        setVolunteers(updatedList);
        setSuccessMsg('Volunteer application rejected.');
        setTimeout(() => setSuccessMsg(null), 3500);
      } catch (err: any) {
        alert(err?.message || 'Failed to reject volunteer.');
      }
    }
  };

  const pendingList = volunteers.filter(v => v.status === 'pending');
  const approvedList = volunteers.filter(v => v.status === 'approved');

  return (
    <div style={{ maxWidth: '1000px' }}>
      {loadError && (
        <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem', marginBottom: '1rem', fontWeight: 600 }}>
          {loadError}
        </div>
      )}
      <div style={{ marginBottom: '2rem' }}>
        <span className="badge-pill badge-amber" style={{ marginBottom: '0.5rem' }}>NSIT Student Corps</span>
        <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
          Student Volunteers Management & Approvals
        </h2>
        <span style={{ fontSize: '0.85rem', color: 'var(--muted)' }}>
          Review pending student registrations, assign duty permissions, generate passwords, and automatically dispatch approval emails with login credentials.
        </span>
      </div>

      {successMsg && (
        <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <CheckCircle2 size={18} /> {successMsg}
        </div>
      )}

      {/* Volunteer Registration Settings Card */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile" style={{ backgroundColor: regOpen ? 'var(--green-50)' : 'var(--red-50)', color: regOpen ? 'var(--green-600)' : 'var(--red-600)' }}>
            <Users size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Volunteer Registration Controls & Capacity Limits
            </h3>
            <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
              Current stats: <strong>{volunteers.length}</strong> total ({approvedList.length} approved) / Limit: <strong>{maxLimit > 0 ? maxLimit : 'Unlimited'}</strong>
            </span>
          </div>
        </div>

        {savedSettings && (
          <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <CheckCircle2 size={18} /> Volunteer registration controls saved successfully!
          </div>
        )}

        <form onSubmit={handleSaveControls}>
          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Registration Status
            </label>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <button
                type="button"
                onClick={() => setRegOpen(true)}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: regOpen ? '2px solid var(--green-600)' : '1px solid var(--border)',
                  backgroundColor: regOpen ? 'var(--green-50)' : 'var(--surface)',
                  color: regOpen ? 'var(--green-800)' : 'var(--muted)',
                  cursor: 'pointer'
                }}
              >
                🟢 REGISTRATION OPEN
              </button>
              <button
                type="button"
                onClick={() => setRegOpen(false)}
                style={{
                  flex: 1,
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-md)',
                  fontWeight: 750,
                  fontSize: '0.875rem',
                  border: !regOpen ? '2px solid var(--red-600)' : '1px solid var(--border)',
                  backgroundColor: !regOpen ? 'var(--red-50)' : 'var(--surface)',
                  color: !regOpen ? 'var(--red-800)' : 'var(--muted)',
                  cursor: 'pointer'
                }}
              >
                🔴 STOP REGISTRATION
              </button>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Maximum Volunteer Capacity Limit
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <input
                type="number"
                min="0"
                value={maxLimit}
                onChange={e => setMaxLimit(parseInt(e.target.value, 10) || 0)}
                className="form-control-custom"
                style={{ width: '130px', fontSize: '1rem' }}
              />
              <span style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                Volunteers (Set to 0 for unlimited)
              </span>
            </div>
          </div>

          <div style={{ marginBottom: '1.25rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Custom Message When Manually Stopped
            </label>
            <textarea
              rows={2}
              value={closedMsg}
              onChange={e => setClosedMsg(e.target.value)}
              className="form-control-custom"
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
              Custom Message When Capacity Limit Reached
            </label>
            <textarea
              rows={2}
              value={limitMsg}
              onChange={e => setLimitMsg(e.target.value)}
              className="form-control-custom"
              style={{ width: '100%', resize: 'vertical' }}
            />
          </div>

          <button type="submit" className="btn-primary">
            Save Volunteer Registration Controls
          </button>
        </form>
      </div>

      {/* Pending Approvals Section */}
      <div className="card-academic mb-4" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile icon-tile-amber">
            <Users size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Pending Volunteer Applications ({pendingList.length})
            </h3>
            <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
              Verify student enrollment and grant portal access
            </span>
          </div>
        </div>

        {pendingList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
            No pending student volunteer applications right now.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <th style={{ padding: '0.75rem' }}>Student Name & Roll No</th>
                  <th style={{ padding: '0.75rem' }}>Registered Email ID</th>
                  <th style={{ padding: '0.75rem' }}>Course & Branch</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingList.map(v => (
                  <tr key={v.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 800, color: 'var(--navy-900)' }}>{v.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Roll: <strong>{v.rollNumber}</strong></div>
                    </td>
                    <td style={{ padding: '0.75rem', fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}>
                      {v.email}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8125rem' }}>
                      <div>{v.course} — {v.branch}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>Session: {v.session}</div>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(v)}
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', backgroundColor: 'var(--amber-500)', color: '#0F172A', border: 'none', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontWeight: 700, marginRight: '0.5rem' }}
                      >
                        Review & Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReject(v.id)}
                        style={{ padding: '0.35rem 0.6rem', fontSize: '0.78rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)', border: '1px solid #FECACA', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontWeight: 700 }}
                      >
                        Reject
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approved Volunteers List */}
      <div className="card-academic" style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.25rem' }}>
          <div className="icon-tile icon-tile-green">
            <CheckCircle2 size={20} />
          </div>
          <div>
            <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
              Approved Student Volunteers ({approvedList.length})
            </h3>
            <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
              Active student corps with assigned duty modules and login credentials
            </span>
          </div>
        </div>

        {approvedList.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--muted)', fontSize: '0.875rem', fontStyle: 'italic' }}>
            No approved volunteers yet.
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.875rem' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid var(--border)', textAlign: 'left', color: 'var(--muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  <th style={{ padding: '0.75rem' }}>Student Name & ID</th>
                  <th style={{ padding: '0.75rem' }}>Login Email ID &amp; Security</th>
                  <th style={{ padding: '0.75rem' }}>Permissions Assigned</th>
                  <th style={{ padding: '0.75rem', textAlign: 'right' }}>Manage</th>
                </tr>
              </thead>
              <tbody>
                {approvedList.map(v => (
                  <tr key={v.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ fontWeight: 800, color: 'var(--navy-900)' }}>{v.fullName}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--muted)' }}>{v.course} ({v.branch}) · Roll: {v.rollNumber}</div>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.8rem' }}>
                      <div><strong style={{ fontFamily: 'var(--font-mono)' }}>{v.email}</strong></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem', flexWrap: 'wrap' }}>
                        <span style={{ color: 'var(--muted)', fontSize: '0.72rem' }}>Password hashed (hidden)</span>
                        <button
                          type="button"
                          disabled={resettingVolId === v.id}
                          onClick={() => handleResetVolunteerPassword(v)}
                          className="btn-secondary"
                          style={{ padding: '0.15rem 0.55rem', fontSize: '0.7rem', fontWeight: 700 }}
                        >
                          {resettingVolId === v.id ? 'Sending...' : 'Reset password'}
                        </button>
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.775rem', color: 'var(--muted)' }}>
                      {v.assignedPermissions.join(', ')}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'right', whiteSpace: 'nowrap' }}>
                      <button
                        type="button"
                        onClick={() => handleOpenModal(v)}
                        style={{ padding: '0.35rem 0.75rem', fontSize: '0.78rem', backgroundColor: 'var(--surface-alt)', color: 'var(--navy-900)', border: '1px solid var(--border)', borderRadius: 'var(--radius-pill)', cursor: 'pointer', fontWeight: 700 }}
                      >
                        Edit Duties & Pass
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Approval / Edit Modal */}
      {selectedVol && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 3000, backgroundColor: 'rgba(11,31,58,0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setSelectedVol(null)}>
          <div style={{ backgroundColor: 'var(--surface)', borderRadius: '20px', maxWidth: '580px', width: '100%', padding: '2.5rem', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border)', maxHeight: '90vh', overflowY: 'auto' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Approve & Configure Volunteer: {selectedVol.fullName}
              </h3>
              <button type="button" onClick={() => setSelectedVol(null)} style={{ background: 'none', border: 'none', fontSize: '1.25rem', cursor: 'pointer', color: 'var(--muted)' }}>✕</button>
            </div>

            <form onSubmit={handleSaveApproval} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.875rem' }}>
              
              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: '12px' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Volunteer Login ID (Student&apos;s Email):</div>
                <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)', color: 'var(--navy-900)' }}>{selectedVol.email}</div>
              </div>

              <div style={{ fontSize: '0.825rem', color: 'var(--muted)', backgroundColor: 'var(--surface-alt)', padding: '0.85rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
                Passwords are stored strictly as <strong>bcrypt hashes</strong> and cannot be viewed in plain text. After approving, click <strong>Reset password</strong> in the volunteer row to generate and email a new password.
              </div>

              <div>
                <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>
                  Assign Feature Permissions & Duties:
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.625rem', backgroundColor: 'var(--surface-alt)', padding: '1rem', borderRadius: '12px' }}>
                  {availablePermissions.map(perm => {
                    const isChecked = editPermissions.includes(perm);
                    return (
                      <label key={perm} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.8125rem', fontWeight: 600, color: 'var(--navy-900)', cursor: 'pointer' }}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => handleTogglePerm(perm)}
                          style={{ width: '16px', height: '16px', accentColor: '#D97706' }}
                        />
                        {perm}
                      </label>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', marginTop: '1rem' }}>
                <button type="button" onClick={() => setSelectedVol(null)} className="btn-secondary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.85rem' }}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary" style={{ padding: '0.6rem 1.5rem', fontSize: '0.85rem' }}>
                  Approve & Dispatch Credential Email
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Email Dispatch Preview Modal */}
      {emailPreviewModal && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 4000, backgroundColor: 'rgba(11,31,58,0.65)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }} onClick={() => setEmailPreviewModal(null)}>
          <div style={{ backgroundColor: 'var(--surface)', borderRadius: '20px', maxWidth: '600px', width: '100%', padding: '2.5rem', boxShadow: 'var(--shadow-xl)', border: '1px solid var(--border)' }} onClick={e => e.stopPropagation()}>
            
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem', color: '#16A34A' }}>
              <Mail size={24} />
              <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Approval Email Sent to Student Successfully
              </h3>
            </div>

            <p style={{ fontSize: '0.875rem', color: 'var(--muted)', marginBottom: '1.25rem' }}>
              Via Gmail SMTP / System Mailer to: <strong style={{ color: 'var(--navy-900)', fontFamily: 'var(--font-mono)' }}>{emailPreviewModal.vol.email}</strong>
            </p>

            <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '14px', padding: '1.25rem', fontFamily: 'var(--font-mono)', fontSize: '0.8rem', color: 'var(--text)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              <strong>Subject:</strong> ETIMS 2027 Student Volunteer Application Approved!<br /><br />
              Dear {emailPreviewModal.vol.fullName},<br /><br />
              Your application to join the ETIMS 2027 Student Corps at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna has been approved!<br /><br />
              <strong>Login ID (Email):</strong> {emailPreviewModal.vol.email}<br />
              <strong>Password:</strong> Sent securely via Reset Password (never shown in plain text)<br />
              <strong>Assigned Duties:</strong> {emailPreviewModal.vol.assignedPermissions.join(', ')}<br /><br />
              Sign in at the admin portal login page:<br />
              <a href="/admin/login/" target="_blank" rel="noreferrer" style={{ color: 'var(--info-blue)', wordBreak: 'break-all' }}>
                /admin/login/
              </a><br /><br />
              Regards,<br />
              Conference Secretariat, ETIMS 2027
            </div>

            <div style={{ textAlign: 'right' }}>
              <button
                type="button"
                onClick={() => setEmailPreviewModal(null)}
                className="btn-primary"
                style={{ padding: '0.6rem 1.75rem', fontSize: '0.85rem' }}
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
