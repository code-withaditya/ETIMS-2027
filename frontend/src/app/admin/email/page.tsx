'use client';

import React, { useState, useEffect } from 'react';
import { useAdminAuth } from '@/context/AdminAuthProvider';
import { api } from '@/services/apiClient';
import { DelegateService } from '@/services/delegate.service';
import { PaymentService } from '@/services/payment.service';
import { PaperService } from '@/services/paper.service';
import { VolunteerService, VolunteerApplication } from '@/services/volunteer.service';
import { 
  Mail, Send, Inbox, History, CheckCircle2, AlertCircle, 
  Search, Filter, Reply, UserCheck, ShieldAlert, FileText, 
  Clock, Paperclip, Check, ChevronRight, RefreshCw, X, Copy, ChevronLeft, Users
} from 'lucide-react';

export interface BroadcastItem {
  id: string;
  subject: string;
  message_body: string;
  recipient_filter: string;
  recipient_count: number;
  sender_name: string;
  attachment_name?: string;
  created_at: string;
}

export interface InquiryItem {
  id: string;
  delegate_id?: string;
  sender_name: string;
  sender_email: string;
  subject: string;
  message: string;
  source: string;
  status: 'unread' | 'read' | 'replied';
  created_at: string;
  reply_message?: string;
  replied_at?: string;
  replied_by?: string;
  matchedDelegate?: {
    delegateId: string;
    fullName: string;
    email: string;
    mobile: string;
    category: string;
    institution: string;
    paymentStatus: string;
  } | null;
  matchedVolunteer?: {
    id: string;
    fullName: string;
    email: string;
    mobile: string;
    rollNumber: string;
    course: string;
    branch: string;
    status: string;
  } | null;
}

export interface EmailLogItem {
  id: string;
  type: string;
  recipient: string;
  subject?: string;
  status: 'SENT' | 'FAILED';
  error?: string | null;
  message_id?: string | null;
  created_at: string;
}

export default function SuperAdminEmailCenterPage() {
  const { session } = useAdminAuth();

  const [activeTab, setActiveTab] = useState<'broadcast' | 'inbox' | 'history' | 'logs'>('broadcast');

  // Broadcast state
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const [recipientFilter, setRecipientFilter] = useState<'all' | 'verified_paid' | 'authors_presenters' | 'volunteers_all' | 'volunteers_approved' | 'all_delegates_and_volunteers'>('all');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentUrl, setAttachmentUrl] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [broadcastSuccess, setBroadcastSuccess] = useState('');
  const [broadcastError, setBroadcastError] = useState('');

  // History, Logs & Inbox state
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLogItem[]>([]);
  const [emailLogCounts, setEmailLogCounts] = useState<{ total: number; sent: number; failed: number }>({
    total: 0,
    sent: 0,
    failed: 0,
  });
  const [logStatusFilter, setLogStatusFilter] = useState<'ALL' | 'FAILED' | 'SENT'>('ALL');
  const [logTypeFilter, setLogTypeFilter] = useState<string>('all');
  const [isLoading, setIsLoading] = useState(true);

  // Delegate Emails list for live rotation card
  const [delegateEmails, setDelegateEmails] = useState<string[]>([]);
  const [currentDelegateBatch, setCurrentDelegateBatch] = useState(0);
  const [isDelegatePaused, setIsDelegatePaused] = useState(false);
  const [delegateProgress, setDelegateProgress] = useState(0);

  // Volunteer Emails list for live rotation card
  const [volunteerEmails, setVolunteerEmails] = useState<string[]>([]);
  const [currentVolunteerBatch, setCurrentVolunteerBatch] = useState(0);
  const [isVolunteerPaused, setIsVolunteerPaused] = useState(false);
  const [volunteerProgress, setVolunteerProgress] = useState(0);

  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  // Inbox Filters & Selection (Added 'volunteer' filter button right next to 'delegate')
  const [inboxFilter, setInboxFilter] = useState<'all' | 'delegate' | 'volunteer' | 'unread' | 'replied'>('all');
  const [inboxSearch, setInboxSearch] = useState('');
  const [selectedInquiry, setSelectedInquiry] = useState<InquiryItem | null>(null);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const [replySuccess, setReplySuccess] = useState('');

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [bcRes, inqRes, logsRes] = await Promise.all([
        api.get<{ success: boolean; broadcasts: BroadcastItem[] }>('/admin/email/broadcasts').catch(() => ({ broadcasts: [] })),
        api.get<{ success: boolean; inquiries: InquiryItem[] }>('/admin/email/inquiries').catch(() => ({ inquiries: [] })),
        api
          .get<{ success: boolean; logs: EmailLogItem[]; counts?: { total: number; sent: number; failed: number } }>(
            `/admin/email/logs?status=${encodeURIComponent(logStatusFilter)}&type=${encodeURIComponent(logTypeFilter)}`
          )
          .catch(() => ({ logs: [], counts: { total: 0, sent: 0, failed: 0 } })),
      ]);
      setBroadcasts(bcRes.broadcasts || []);
      setInquiries(inqRes.inquiries || []);
      setEmailLogs(logsRes.logs || []);
      if (logsRes.counts) setEmailLogCounts(logsRes.counts);

      // Load registered delegate & volunteer emails dynamically from PostgreSQL (with local fallback)
      const [delRes, volList] = await Promise.all([
        api.get<{ success: boolean; delegates: any[] }>('/delegates').catch(() => null),
        VolunteerService.fetchAll().catch(() => VolunteerService.getAll()),
      ]);

      const accounts = DelegateService.getAllAccounts();
      const profiles = delRes?.delegates || DelegateService.getAllProfiles();
      const payments = PaymentService.getAll();
      const papers = PaperService.getAll();

      let emailsSet = new Set<string>();
      accounts.forEach(a => { if (a.email) emailsSet.add(a.email.trim().toLowerCase()); });
      profiles.forEach(p => { if (p.email) emailsSet.add(p.email.trim().toLowerCase()); });

      let filteredEmails = Array.from(emailsSet);
      if (recipientFilter === 'verified_paid') {
        const paidDelegateIds = new Set(payments.filter(r => r.paymentStatus === 'VERIFIED' || r.paymentStatus === 'paid').map(r => r.delegateId));
        filteredEmails = filteredEmails.filter(email => {
          const acc = accounts.find(a => a.email.toLowerCase() === email);
          return acc && paidDelegateIds.has(acc.id);
        });
      } else if (recipientFilter === 'authors_presenters') {
        const authorDelegateIds = new Set(papers.map(p => p.delegateId));
        filteredEmails = filteredEmails.filter(email => {
          const acc = accounts.find(a => a.email.toLowerCase() === email);
          return acc && authorDelegateIds.has(acc.id);
        });
      }
      setDelegateEmails(filteredEmails);

      // Load registered student volunteer emails
      let volEmailsSet = new Set<string>();
      (volList || []).forEach(v => {
        if (v.email) volEmailsSet.add(v.email.trim().toLowerCase());
      });
      setVolunteerEmails(Array.from(volEmailsSet));

    } catch (e) {
      console.error('Failed to load email center data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [recipientFilter, logStatusFilter, logTypeFilter]);

  // 10-Second Batch Rotation Effect for Registered Delegate Emails Card
  useEffect(() => {
    if (isDelegatePaused || delegateEmails.length <= 5) return;

    const totalBatches = Math.ceil(delegateEmails.length / 5);
    const intervalTime = 10000;
    const tickTime = 100;
    let elapsed = 0;

    const timer = setInterval(() => {
      if (!isDelegatePaused) {
        elapsed += tickTime;
        const pct = Math.min(100, (elapsed / intervalTime) * 100);
        setDelegateProgress(pct);

        if (elapsed >= intervalTime) {
          elapsed = 0;
          setCurrentDelegateBatch(prev => (prev + 1) % totalBatches);
          setDelegateProgress(0);
        }
      }
    }, tickTime);

    return () => clearInterval(timer);
  }, [delegateEmails, isDelegatePaused]);

  // 10-Second Batch Rotation Effect for Student Volunteer Emails Card
  useEffect(() => {
    if (isVolunteerPaused || volunteerEmails.length <= 5) return;

    const totalBatches = Math.ceil(volunteerEmails.length / 5);
    const intervalTime = 10000;
    const tickTime = 100;
    let elapsed = 0;

    const timer = setInterval(() => {
      if (!isVolunteerPaused) {
        elapsed += tickTime;
        const pct = Math.min(100, (elapsed / intervalTime) * 100);
        setVolunteerProgress(pct);

        if (elapsed >= intervalTime) {
          elapsed = 0;
          setCurrentVolunteerBatch(prev => (prev + 1) % totalBatches);
          setVolunteerProgress(0);
        }
      }
    }, tickTime);

    return () => clearInterval(timer);
  }, [volunteerEmails, isVolunteerPaused]);

  const totalDelegateBatches = Math.max(1, Math.ceil(delegateEmails.length / 5));
  const activeDelegateBatchEmails = delegateEmails.slice(currentDelegateBatch * 5, (currentDelegateBatch + 1) * 5);

  const totalVolunteerBatches = Math.max(1, Math.ceil(volunteerEmails.length / 5));
  const activeVolunteerBatchEmails = volunteerEmails.slice(currentVolunteerBatch * 5, (currentVolunteerBatch + 1) * 5);

  const handleCopyEmail = (email: string) => {
    navigator.clipboard.writeText(email);
    setCopiedEmail(email);
    setTimeout(() => setCopiedEmail(null), 2000);
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !messageBody.trim()) {
      setBroadcastError('Please provide both a Subject and Message Body.');
      return;
    }

    setIsSending(true);
    setBroadcastError('');
    setBroadcastSuccess('');

    try {
      const res = await api.post<{ success: boolean; message: string; recipientCount: number }>('/admin/email/broadcast', {
        subject: subject.trim(),
        messageBody: messageBody.trim(),
        recipientFilter,
        attachmentName: attachmentName || undefined,
        attachmentUrl: attachmentUrl || undefined
      });

      setBroadcastSuccess(res.message || 'Broadcast sent successfully!');
      setSubject('');
      setMessageBody('');
      setAttachmentName('');
      setAttachmentUrl('');
      loadData();
      setTimeout(() => setBroadcastSuccess(''), 5000);
    } catch (err: any) {
      setBroadcastError(err.message || 'Failed to send broadcast.');
    } finally {
      setIsSending(false);
    }
  };

  const handleSendReply = async () => {
    if (!selectedInquiry || !replyText.trim()) return;

    setIsReplying(true);
    setReplySuccess('');
    try {
      await api.post(`/admin/email/inquiries/${selectedInquiry.id}/reply`, {
        replyMessage: replyText.trim()
      });
      setReplySuccess('Reply sent successfully and logged!');
      setReplyText('');
      loadData();
      const updatedRes = await api.get<{ success: boolean; inquiries: InquiryItem[] }>('/admin/email/inquiries');
      const updatedList = updatedRes.inquiries || [];
      const refreshed = updatedList.find(i => i.id === selectedInquiry.id);
      if (refreshed) setSelectedInquiry(refreshed);
      setInquiries(updatedList);

      setTimeout(() => setReplySuccess(''), 4000);
    } catch (err: any) {
      alert(err.message || 'Failed to send reply.');
    } finally {
      setIsReplying(false);
    }
  };

  const handleSelectInquiry = async (item: InquiryItem) => {
    setSelectedInquiry(item);
    setReplyText('');
    setReplySuccess('');
    if (item.status === 'unread') {
      try {
        await api.patch(`/admin/email/inquiries/${item.id}/status`, { status: 'read' });
        setInquiries(prev => prev.map(i => i.id === item.id ? { ...i, status: 'read' } : i));
      } catch (e) {
        // ignore
      }
    }
  };

  // Enhance inquiries with volunteer matching as well
  const enhancedInquiries = inquiries.map(item => {
    const vols = VolunteerService.getAll();
    const matchVol = vols.find(v => v.email?.toLowerCase().trim() === item.sender_email?.toLowerCase().trim());
    return {
      ...item,
      matchedVolunteer: matchVol ? {
        id: matchVol.id,
        fullName: matchVol.fullName,
        email: matchVol.email,
        mobile: matchVol.mobile,
        rollNumber: matchVol.rollNumber,
        course: matchVol.course,
        branch: matchVol.branch,
        status: matchVol.status
      } : null
    };
  });

  const filteredInquiries = enhancedInquiries.filter(item => {
    const matchesSearch = 
      (item.sender_name || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.sender_email || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.subject || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.matchedDelegate?.fullName || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.matchedDelegate?.delegateId || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.matchedVolunteer?.fullName || '').toLowerCase().includes(inboxSearch.toLowerCase()) ||
      (item.matchedVolunteer?.rollNumber || '').toLowerCase().includes(inboxSearch.toLowerCase());

    if (!matchesSearch) return false;

    if (inboxFilter === 'delegate') return !!item.matchedDelegate;
    if (inboxFilter === 'volunteer') return !!item.matchedVolunteer;
    if (inboxFilter === 'unread') return item.status === 'unread';
    if (inboxFilter === 'replied') return item.status === 'replied';
    return true;
  });

  const unreadCount = inquiries.filter(i => i.status === 'unread').length;

  return (
    <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.75rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
            <span className="badge-pill badge-blue">Super Admin CMS</span>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, backgroundColor: 'var(--surface-alt)', color: 'var(--muted)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
              🔒 Isolated from Public Notice Board
            </span>
          </div>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
            Super Admin Email Center
          </h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--muted)', margin: '0.25rem 0 0 0' }}>
            Broadcast delegate &amp; volunteer emails and manage direct communications &amp; inquiries in one secure place.
          </p>
        </div>

        <button
          type="button"
          onClick={loadData}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.5rem 1rem',
            backgroundColor: 'var(--surface)',
            border: '1px solid var(--border-strong)',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: '0.8125rem',
            color: 'var(--navy-900)',
            cursor: 'pointer'
          }}
        >
          <RefreshCw size={14} className={isLoading ? 'spin' : ''} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* Tabs Navigation */}
      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem', borderBottom: '2px solid var(--border)', paddingBottom: '0.5rem' }}>
        <button
          type="button"
          onClick={() => setActiveTab('broadcast')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
            fontWeight: activeTab === 'broadcast' ? 800 : 600,
            fontSize: '0.875rem',
            backgroundColor: activeTab === 'broadcast' ? 'var(--blue-600)' : 'var(--surface-alt)',
            color: activeTab === 'broadcast' ? '#FFFFFF' : 'var(--text)',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <Send size={16} />
          <span>Compose &amp; Broadcast</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('inbox')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
            fontWeight: activeTab === 'inbox' ? 800 : 600,
            fontSize: '0.875rem',
            backgroundColor: activeTab === 'inbox' ? 'var(--blue-600)' : 'var(--surface-alt)',
            color: activeTab === 'inbox' ? '#FFFFFF' : 'var(--text)',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s',
            position: 'relative'
          }}
        >
          <Inbox size={16} />
          <span>Delegate Inbox</span>
          {unreadCount > 0 && (
            <span style={{ backgroundColor: 'var(--red-600)', color: '#FFFFFF', fontSize: '0.6875rem', fontWeight: 800, padding: '0.1rem 0.45rem', borderRadius: 'var(--radius-pill)', marginLeft: '0.25rem' }}>
              {unreadCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('history')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
            fontWeight: activeTab === 'history' ? 800 : 600,
            fontSize: '0.875rem',
            backgroundColor: activeTab === 'history' ? 'var(--blue-600)' : 'var(--surface-alt)',
            color: activeTab === 'history' ? '#FFFFFF' : 'var(--text)',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <History size={16} />
          <span>Sent Broadcast History ({broadcasts.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('logs')}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem 1.25rem',
            borderRadius: 'var(--radius-md) var(--radius-md) 0 0',
            fontWeight: activeTab === 'logs' ? 800 : 600,
            fontSize: '0.875rem',
            backgroundColor: activeTab === 'logs' ? 'var(--blue-600)' : 'var(--surface-alt)',
            color: activeTab === 'logs' ? '#FFFFFF' : 'var(--text)',
            border: 'none',
            cursor: 'pointer',
            transition: 'all 0.2s'
          }}
        >
          <AlertCircle size={16} />
          <span>Delivery &amp; Failure Logs ({emailLogCounts.total})</span>
          {emailLogCounts.failed > 0 && (
            <span style={{ backgroundColor: 'var(--red-600)', color: '#FFFFFF', fontSize: '0.6875rem', fontWeight: 800, padding: '0.1rem 0.45rem', borderRadius: 'var(--radius-pill)', marginLeft: '0.2rem' }}>
              {emailLogCounts.failed} Failed
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: COMPOSE & BROADCAST */}
      {activeTab === 'broadcast' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: '1.75rem', alignItems: 'flex-start' }} className="email-broadcast-grid">
          
          {/* Form Composer */}
          <div className="card-academic" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
              <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
                <Send size={22} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Send Notice by Email Only
                </h3>
                <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                  Dispatches direct emails to delegates &amp; volunteers without publishing to public /notices.
                </span>
              </div>
            </div>

            {broadcastSuccess && (
              <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <CheckCircle2 size={18} /> {broadcastSuccess}
              </div>
            )}

            {broadcastError && (
              <div style={{ backgroundColor: 'var(--red-50)', color: 'var(--red-600)', padding: '0.85rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.875rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={18} /> {broadcastError}
              </div>
            )}

            <form onSubmit={handleSendBroadcast}>
              
              {/* Recipient Selector (Including Volunteers) */}
              <div style={{ marginBottom: '1.5rem' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 800 }}>
                  Recipient Group Selector *
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '0.75rem' }}>
                  
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'all' ? 'var(--blue-50)' : 'var(--surface-alt)', border: recipientFilter === 'all' ? '2px solid var(--blue-600)' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700 }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'all'}
                      onChange={() => setRecipientFilter('all')}
                    />
                    <span>All Registered Delegates</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'verified_paid' ? 'var(--blue-50)' : 'var(--surface-alt)', border: recipientFilter === 'verified_paid' ? '2px solid var(--blue-600)' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700 }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'verified_paid'}
                      onChange={() => setRecipientFilter('verified_paid')}
                    />
                    <span>Verified / Paid Delegates Only</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'authors_presenters' ? 'var(--blue-50)' : 'var(--surface-alt)', border: recipientFilter === 'authors_presenters' ? '2px solid var(--blue-600)' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700 }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'authors_presenters'}
                      onChange={() => setRecipientFilter('authors_presenters')}
                    />
                    <span>Authors / Presenters Only</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'volunteers_all' ? 'var(--emerald-50, #ecfdf5)' : 'var(--surface-alt)', border: recipientFilter === 'volunteers_all' ? '2px solid #059669' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700, color: recipientFilter === 'volunteers_all' ? '#047857' : 'inherit' }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'volunteers_all'}
                      onChange={() => setRecipientFilter('volunteers_all')}
                    />
                    <span>All Student Volunteers</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'volunteers_approved' ? 'var(--emerald-50, #ecfdf5)' : 'var(--surface-alt)', border: recipientFilter === 'volunteers_approved' ? '2px solid #059669' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700, color: recipientFilter === 'volunteers_approved' ? '#047857' : 'inherit' }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'volunteers_approved'}
                      onChange={() => setRecipientFilter('volunteers_approved')}
                    />
                    <span>Approved Volunteers Only</span>
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', backgroundColor: recipientFilter === 'all_delegates_and_volunteers' ? 'var(--purple-50, #f5f3ff)' : 'var(--surface-alt)', border: recipientFilter === 'all_delegates_and_volunteers' ? '2px solid #7c3aed' : '1px solid var(--border)', padding: '0.85rem', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 700 }}>
                    <input
                      type="radio"
                      name="recipientFilter"
                      checked={recipientFilter === 'all_delegates_and_volunteers'}
                      onChange={() => setRecipientFilter('all_delegates_and_volunteers')}
                    />
                    <span>All Delegates &amp; Volunteers</span>
                  </label>

                </div>

                {/* Target Summary Badge */}
                <div style={{ marginTop: '0.75rem', fontSize: '0.775rem', fontWeight: 700, color: recipientFilter.includes('volunteers') ? '#047857' : 'var(--blue-700)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                  <span>✓ Target Group:</span>
                  <span>
                    {recipientFilter === 'volunteers_all' ? `All Student Volunteers (${volunteerEmails.length} Registered Volunteer Emails)` :
                     recipientFilter === 'volunteers_approved' ? `Approved Student Volunteers` :
                     recipientFilter === 'all_delegates_and_volunteers' ? `All Delegates & Volunteers (${delegateEmails.length + volunteerEmails.length} total recipients)` :
                     `Delegates (${delegateEmails.length} Registered Delegate Emails)`} · No public notice created
                  </span>
                </div>
              </div>

              {/* Subject */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" htmlFor="broadcast-subject">Email Subject *</label>
                <input
                  id="broadcast-subject"
                  type="text"
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Important Update Regarding Conference Schedule & Venue Arrival"
                  className="form-control-custom"
                />
              </div>

              {/* Message Body */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label className="form-label" htmlFor="broadcast-body">Message Body *</label>
                <textarea
                  id="broadcast-body"
                  rows={6}
                  value={messageBody}
                  onChange={e => setMessageBody(e.target.value)}
                  placeholder="Dear Recipient,&#10;&#10;Please note the following important instructions for ETIMS 2027..."
                  className="form-control-custom"
                  style={{ resize: 'vertical' }}
                />
              </div>

              {/* Optional Attachment */}
              <div style={{ marginBottom: '1.75rem', backgroundColor: 'var(--surface-alt)', padding: '1.25rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <label className="form-label" style={{ display: 'block', marginBottom: '0.5rem' }}>
                  Optional Attachment (PDF / Document, not compulsory)
                </label>
                <input
                  type="file"
                  accept="application/pdf,.doc,.docx"
                  onChange={e => {
                    const file = e.target.files?.[0];
                    if (file) {
                      setAttachmentName(file.name);
                      const reader = new FileReader();
                      reader.onload = (evt) => {
                        if (evt.target?.result) {
                          setAttachmentUrl(evt.target.result as string);
                        }
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  style={{ fontSize: '0.85rem' }}
                />
                {attachmentName && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                    <span style={{ fontSize: '0.775rem', color: 'var(--green-600)', fontWeight: 700 }}>
                      ✓ Attached File: {attachmentName}
                    </span>
                    <button
                      type="button"
                      onClick={() => { setAttachmentName(''); setAttachmentUrl(''); }}
                      style={{ background: 'none', border: 'none', color: 'var(--red-600)', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
                    >
                      Remove File
                    </button>
                  </div>
                )}
              </div>

              {/* Submit */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button
                  type="submit"
                  disabled={isSending}
                  className="btn-primary"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 1.75rem', fontSize: '0.9rem' }}
                >
                  <Send size={16} />
                  <span>{isSending ? 'Sending Broadcast...' : 'Send Email to Recipients'}</span>
                </button>
              </div>

            </form>
          </div>

          {/* Right Sidebar Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Guidelines Card */}
            <div className="card-academic" style={{ padding: '1.5rem', backgroundColor: 'var(--surface-alt)' }}>
              <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ShieldAlert size={18} style={{ color: 'var(--blue-600)' }} />
                <span>Email Center Guidelines</span>
              </h4>
              <ul style={{ margin: 0, paddingLeft: '1.25rem', fontSize: '0.8125rem', color: 'var(--muted)', lineHeight: 1.6 }}>
                <li><strong>No Public Notice Pollution:</strong> Emails sent here are dispatched directly to delegate &amp; volunteer inboxes and are NEVER published on the public website&apos;s Notice section (`/notices`).</li>
                <li><strong>SMTP Integration:</strong> Powered by professional Nodemailer configuration (`etims.notification.nsit@gmail.com`).</li>
                <li><strong>Delivery History:</strong> Every broadcast is permanently recorded in the <strong>Sent History</strong> tab with recipient counts and timestamps.</li>
              </ul>
            </div>

            {/* Quick Stats Card */}
            <div className="card-academic" style={{ padding: '1.5rem' }}>
              <h4 style={{ fontSize: '0.95rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.5rem 0' }}>
                Quick Stats
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Total Broadcasts Sent:</span>
                  <span style={{ fontWeight: 800, color: 'var(--navy-900)' }}>{broadcasts.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Delegate Inquiries Inbox:</span>
                  <span style={{ fontWeight: 800, color: 'var(--navy-900)' }}>{inquiries.length}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8125rem' }}>
                  <span style={{ color: 'var(--muted)' }}>Logged Emails (Sent / Failed):</span>
                  <span style={{ fontWeight: 800, color: emailLogCounts.failed > 0 ? 'var(--red-600)' : 'var(--green-700)' }}>
                    {emailLogCounts.sent} / {emailLogCounts.failed}
                  </span>
                </div>
              </div>
            </div>

            {/* CARD 1: Registered Delegate Emails (5-at-a-Time Live Rotation) */}
            <div
              onMouseEnter={() => setIsDelegatePaused(true)}
              onMouseLeave={() => setIsDelegatePaused(false)}
              style={{
                borderRadius: '20px',
                background: 'linear-gradient(135deg, var(--surface-alt) 0%, var(--surface) 50%, rgba(37, 99, 235, 0.04) 100%)',
                border: '1px solid var(--border)',
                boxShadow: 'var(--shadow-md)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <div style={{ height: '4px', background: 'linear-gradient(90deg, #2563eb, #d97706, #10b981)' }} />

              <div style={{ padding: '1.25rem 1.25rem 1rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981', boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)', animation: 'pulse 2s infinite' }} />
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                      Registered Delegate IDs
                    </h4>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: 'var(--blue-50)', color: 'var(--blue-700)', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-pill)', border: '1px solid #bfdbfe' }}>
                      {isDelegatePaused ? 'Paused' : '10s Auto-Rotate'}
                    </span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: 'var(--surface)', color: 'var(--text)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      {delegateEmails.length} Total
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.725rem', color: 'var(--muted)' }}>
                  <span>Batch {currentDelegateBatch + 1} / {totalDelegateBatches} ({Math.min(delegateEmails.length, currentDelegateBatch * 5 + 1)}–{Math.min(delegateEmails.length, (currentDelegateBatch + 1) * 5)})</span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setCurrentDelegateBatch(prev => (prev - 1 + totalDelegateBatches) % totalDelegateBatches)}
                      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
                      title="Previous 5"
                    >
                      <ChevronLeft size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentDelegateBatch(prev => (prev + 1) % totalDelegateBatches)}
                      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
                      title="Next 5"
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>

                {delegateEmails.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', fontSize: '0.8rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                    No registered delegate emails found for this filter.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '170px' }}>
                    {activeDelegateBatchEmails.map((email, idx) => {
                      const absoluteIndex = currentDelegateBatch * 5 + idx + 1;
                      const formattedIndex = String(absoluteIndex).padStart(2, '0');
                      const isJustCopied = copiedEmail === email;

                      return (
                        <div
                          key={email}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: 'var(--surface)',
                            border: '1px solid var(--border)',
                            borderRadius: '8px',
                            padding: '0.45rem 0.65rem',
                            fontSize: '0.775rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0, flex: 1 }}>
                            <span style={{ fontFamily: 'monospace', fontSize: '0.675rem', fontWeight: 800, color: 'var(--muted)', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                              {formattedIndex}
                            </span>
                            <span
                              title={email}
                              style={{
                                fontFamily: 'monospace',
                                color: 'var(--navy-900)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                fontWeight: 650,
                                flex: 1
                              }}
                            >
                              {email}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyEmail(email)}
                            style={{
                              background: isJustCopied ? 'var(--green-50)' : 'var(--surface-alt)',
                              border: isJustCopied ? '1px solid #bbf7d0' : '1px solid var(--border)',
                              color: isJustCopied ? 'var(--green-700)' : 'var(--muted)',
                              padding: '0.2rem 0.45rem',
                              borderRadius: '4px',
                              fontSize: '0.675rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              flexShrink: 0,
                              marginLeft: '0.5rem'
                            }}
                            title="Copy email ID"
                          >
                            {isJustCopied ? <Check size={11} /> : <Copy size={11} />}
                            <span>{isJustCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: 'var(--surface-alt)', padding: '0.65rem 1.25rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  {Array.from({ length: Math.min(totalDelegateBatches, 8) }).map((_, i) => (
                    <span
                      key={i}
                      onClick={() => setCurrentDelegateBatch(i)}
                      style={{
                        width: i === currentDelegateBatch ? '16px' : '6px',
                        height: '6px',
                        borderRadius: '3px',
                        backgroundColor: i === currentDelegateBatch ? 'var(--blue-600)' : 'var(--border)',
                        cursor: 'pointer'
                      }}
                      title={`Jump to batch ${i + 1}`}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.675rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                  {isDelegatePaused ? 'Paused on hover' : 'Auto-rotating (10s)'}
                </span>
              </div>

              <div style={{ height: '3px', width: '100%', backgroundColor: 'var(--border)' }}>
                <div style={{ height: '100%', width: `${isDelegatePaused ? 100 : delegateProgress}%`, backgroundColor: 'var(--blue-600)', transition: isDelegatePaused ? 'none' : 'width 0.1s linear' }} />
              </div>
            </div>

            {/* CARD 2: Registered Student Volunteer Emails (5-at-a-Time Live Rotation) */}
            <div
              onMouseEnter={() => setIsVolunteerPaused(true)}
              onMouseLeave={() => setIsVolunteerPaused(false)}
              style={{
                borderRadius: '20px',
                background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.05) 0%, var(--surface) 50%, rgba(20, 184, 166, 0.04) 100%)',
                border: '1px solid #a7f3d0',
                boxShadow: 'var(--shadow-md)',
                overflow: 'hidden',
                position: 'relative'
              }}
            >
              <div style={{ height: '4px', background: 'linear-gradient(90deg, #10b981, #14b8a6, #0d9488)' }} />

              <div style={{ padding: '1.25rem 1.25rem 1rem 1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#059669', boxShadow: '0 0 8px rgba(5, 150, 105, 0.6)', animation: 'pulse 2s infinite' }} />
                    <h4 style={{ fontSize: '0.9rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                      Student Volunteer IDs
                    </h4>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    <span style={{ fontSize: '0.65rem', fontWeight: 700, backgroundColor: '#ecfdf5', color: '#047857', padding: '0.15rem 0.5rem', borderRadius: 'var(--radius-pill)', border: '1px solid #a7f3d0' }}>
                      {isVolunteerPaused ? 'Paused' : '10s Rotate'}
                    </span>
                    <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: 'var(--surface)', color: 'var(--text)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                      {volunteerEmails.length} Total
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem', fontSize: '0.725rem', color: 'var(--muted)' }}>
                  <span>Batch {currentVolunteerBatch + 1} / {totalVolunteerBatches} ({Math.min(volunteerEmails.length, currentVolunteerBatch * 5 + 1)}–{Math.min(volunteerEmails.length, (currentVolunteerBatch + 1) * 5)})</span>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button
                      type="button"
                      onClick={() => setCurrentVolunteerBatch(prev => (prev - 1 + totalVolunteerBatches) % totalVolunteerBatches)}
                      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
                      title="Previous 5"
                    >
                      <ChevronLeft size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setCurrentVolunteerBatch(prev => (prev + 1) % totalVolunteerBatches)}
                      style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '4px', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'var(--text)' }}
                      title="Next 5"
                    >
                      <ChevronRight size={12} />
                    </button>
                  </div>
                </div>

                {volunteerEmails.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '1.5rem', fontSize: '0.8rem', color: 'var(--muted)', fontStyle: 'italic' }}>
                    No registered student volunteer emails found.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', minHeight: '170px' }}>
                    {activeVolunteerBatchEmails.map((email, idx) => {
                      const absoluteIndex = currentVolunteerBatch * 5 + idx + 1;
                      const formattedIndex = String(absoluteIndex).padStart(2, '0');
                      const isJustCopied = copiedEmail === email;

                      return (
                        <div
                          key={email}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            backgroundColor: 'var(--surface)',
                            border: '1px solid #a7f3d0',
                            borderRadius: '8px',
                            padding: '0.45rem 0.65rem',
                            fontSize: '0.775rem'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', minWidth: 0, flex: 1 }}>
                            <span style={{ fontFamily: 'monospace', fontSize: '0.675rem', fontWeight: 800, color: '#059669', fontVariantNumeric: 'tabular-nums', flexShrink: 0 }}>
                              {formattedIndex}
                            </span>
                            <span
                              title={email}
                              style={{
                                fontFamily: 'monospace',
                                color: 'var(--navy-900)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                fontWeight: 650,
                                flex: 1
                              }}
                            >
                              {email}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyEmail(email)}
                            style={{
                              background: isJustCopied ? '#ecfdf5' : 'var(--surface-alt)',
                              border: isJustCopied ? '1px solid #10b981' : '1px solid var(--border)',
                              color: isJustCopied ? '#047857' : 'var(--muted)',
                              padding: '0.2rem 0.45rem',
                              borderRadius: '4px',
                              fontSize: '0.675rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '0.2rem',
                              flexShrink: 0,
                              marginLeft: '0.5rem'
                            }}
                            title="Copy email ID"
                          >
                            {isJustCopied ? <Check size={11} /> : <Copy size={11} />}
                            <span>{isJustCopied ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ backgroundColor: '#f0fdf4', padding: '0.65rem 1.25rem', borderTop: '1px solid #a7f3d0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '3px', alignItems: 'center' }}>
                  {Array.from({ length: Math.min(totalVolunteerBatches, 8) }).map((_, i) => (
                    <span
                      key={i}
                      onClick={() => setCurrentVolunteerBatch(i)}
                      style={{
                        width: i === currentVolunteerBatch ? '16px' : '6px',
                        height: '6px',
                        borderRadius: '3px',
                        backgroundColor: i === currentVolunteerBatch ? '#059669' : '#a7f3d0',
                        cursor: 'pointer'
                      }}
                      title={`Jump to batch ${i + 1}`}
                    />
                  ))}
                </div>
                <span style={{ fontSize: '0.675rem', color: '#047857', fontStyle: 'italic', fontWeight: 600 }}>
                  {isVolunteerPaused ? 'Paused on hover' : 'Auto-rotating (10s)'}
                </span>
              </div>

              <div style={{ height: '3px', width: '100%', backgroundColor: '#a7f3d0' }}>
                <div style={{ height: '100%', width: `${isVolunteerPaused ? 100 : volunteerProgress}%`, backgroundColor: '#059669', transition: isVolunteerPaused ? 'none' : 'width 0.1s linear' }} />
              </div>
            </div>

          </div>

        </div>
      )}

      {/* TAB 2: DELEGATE INBOX & DIRECT REPLY */}
      {activeTab === 'inbox' && (
        <div style={{ display: 'grid', gridTemplateColumns: selectedInquiry ? '420px 1fr' : '1fr', gap: '1.5rem', alignItems: 'flex-start' }} className="inbox-layout">
          
          {/* Left: Message List */}
          <div className="card-academic" style={{ padding: '1.5rem' }}>
            
            {/* Search & Filters (Including 'Volunteer' filter button right next to 'Delegate') */}
            <div style={{ marginBottom: '1.25rem' }}>
              <div style={{ position: 'relative', marginBottom: '0.75rem' }}>
                <Search size={16} style={{ position: 'absolute', left: '10px', top: '50% - 8px', color: 'var(--muted)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  value={inboxSearch}
                  onChange={e => setInboxSearch(e.target.value)}
                  placeholder="Search by name, email, subject..."
                  className="form-control-custom"
                  style={{ paddingLeft: '2rem', fontSize: '0.8125rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                {(['all', 'delegate', 'volunteer', 'unread', 'replied'] as const).map(f => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setInboxFilter(f)}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: 'var(--radius-pill)',
                      fontSize: '0.7125rem',
                      fontWeight: inboxFilter === f ? 800 : 600,
                      backgroundColor: inboxFilter === f ? 'var(--blue-600)' : 'var(--surface-alt)',
                      color: inboxFilter === f ? '#FFFFFF' : 'var(--muted)',
                      border: '1px solid var(--border)',
                      cursor: 'pointer',
                      textTransform: 'capitalize'
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* List */}
            {filteredInquiries.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '2.5rem 1rem', color: 'var(--muted)', fontSize: '0.85rem' }}>
                No delegate or volunteer inquiries/messages found.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', maxHeight: '650px', overflowY: 'auto' }}>
                {filteredInquiries.map(item => {
                  const isSelected = selectedInquiry?.id === item.id;
                  const isRegisteredDelegate = !!item.matchedDelegate;
                  const isRegisteredVolunteer = !!item.matchedVolunteer;

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleSelectInquiry(item)}
                      style={{
                        backgroundColor: isSelected ? 'var(--blue-50)' : item.status === 'unread' ? 'var(--surface)' : 'var(--surface-alt)',
                        border: isSelected ? '2px solid var(--blue-600)' : '1px solid var(--border)',
                        borderRadius: 'var(--radius-md)',
                        padding: '1rem',
                        cursor: 'pointer',
                        transition: 'all 0.15s'
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                          {item.status === 'unread' && <span style={{ width: '8px', height: '8px', backgroundColor: 'var(--blue-600)', borderRadius: '50%' }} />}
                          <span style={{ fontWeight: 800, fontSize: '0.85rem', color: 'var(--navy-900)' }}>
                            {item.sender_name}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.6875rem', color: 'var(--muted)' }}>
                          {new Date(item.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </span>
                      </div>

                      <div style={{ fontSize: '0.75rem', color: 'var(--blue-700)', fontWeight: 700, marginBottom: '0.25rem' }}>
                        {item.sender_email}
                      </div>

                      <div style={{ fontSize: '0.8125rem', fontWeight: 750, color: 'var(--text)', marginBottom: '0.35rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.subject}
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                        {isRegisteredDelegate ? (
                          <span style={{ fontSize: '0.675rem', backgroundColor: 'var(--green-50)', color: 'var(--green-700)', fontWeight: 800, padding: '0.1rem 0.4rem', borderRadius: '4px', border: '1px solid #bbf7d0' }}>
                            ✓ Registered Delegate
                          </span>
                        ) : isRegisteredVolunteer ? (
                          <span style={{ fontSize: '0.675rem', backgroundColor: '#ecfdf5', color: '#047857', fontWeight: 800, padding: '0.1rem 0.4rem', borderRadius: '4px', border: '1px solid #a7f3d0' }}>
                            ✓ Registered Volunteer
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.675rem', backgroundColor: 'var(--surface)', color: 'var(--muted)', fontWeight: 700, padding: '0.1rem 0.4rem', borderRadius: '4px', border: '1px solid var(--border)' }}>
                            External Sender
                          </span>
                        )}

                        <span style={{ fontSize: '0.6875rem', fontWeight: 700, color: item.status === 'replied' ? 'var(--green-600)' : item.status === 'unread' ? 'var(--blue-600)' : 'var(--muted)', textTransform: 'uppercase' }}>
                          {item.status}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Thread & Reply Panel */}
          {selectedInquiry && (
            <div className="card-academic" style={{ padding: '2rem' }}>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.25rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--muted)', textTransform: 'uppercase', fontWeight: 800, letterSpacing: '0.05em' }}>
                    Source: {selectedInquiry.source.replace('_', ' ')}
                  </span>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0.25rem 0' }}>
                    {selectedInquiry.subject}
                  </h3>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    Received on {new Date(selectedInquiry.created_at).toLocaleString('en-IN')}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedInquiry(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--muted)' }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Sender Verification & Tagging Card (Delegate or Volunteer) */}
              <div style={{ backgroundColor: selectedInquiry.matchedDelegate || selectedInquiry.matchedVolunteer ? 'var(--green-50)' : 'var(--surface-alt)', border: selectedInquiry.matchedDelegate || selectedInquiry.matchedVolunteer ? '1px solid #bbf7d0' : '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem', marginBottom: '1.5rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                  <UserCheck size={18} style={{ color: selectedInquiry.matchedDelegate || selectedInquiry.matchedVolunteer ? 'var(--green-700)' : 'var(--muted)' }} />
                  <span style={{ fontWeight: 800, fontSize: '0.9rem', color: selectedInquiry.matchedDelegate || selectedInquiry.matchedVolunteer ? 'var(--green-800)' : 'var(--navy-900)' }}>
                    {selectedInquiry.matchedDelegate ? 'Matched Registered Delegate Profile' : selectedInquiry.matchedVolunteer ? 'Matched Registered Student Volunteer' : 'External / Unregistered Sender'}
                  </span>
                </div>

                {selectedInquiry.matchedDelegate ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.8125rem' }}>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Name:</span> <strong style={{ color: 'var(--navy-900)' }}>{selectedInquiry.matchedDelegate.fullName}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Delegate / Pass ID:</span> <code style={{ backgroundColor: '#ffffff', padding: '0.1rem 0.3rem', borderRadius: '4px', fontWeight: 700 }}>{selectedInquiry.matchedDelegate.delegateId}</code>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Category / Role:</span> <span style={{ fontWeight: 700, color: 'var(--blue-700)' }}>{selectedInquiry.matchedDelegate.category}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Institution:</span> <span style={{ fontWeight: 700 }}>{selectedInquiry.matchedDelegate.institution}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Registration Status:</span> <span style={{ fontWeight: 800, color: selectedInquiry.matchedDelegate.paymentStatus === 'VERIFIED' ? 'var(--green-700)' : 'var(--blue-600)' }}>{selectedInquiry.matchedDelegate.paymentStatus}</span>
                    </div>
                  </div>
                ) : selectedInquiry.matchedVolunteer ? (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '0.75rem', fontSize: '0.8125rem' }}>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Name:</span> <strong style={{ color: 'var(--navy-900)' }}>{selectedInquiry.matchedVolunteer.fullName}</strong>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Roll Number:</span> <code style={{ backgroundColor: '#ffffff', padding: '0.1rem 0.3rem', borderRadius: '4px', fontWeight: 700 }}>{selectedInquiry.matchedVolunteer.rollNumber}</code>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Course / Branch:</span> <span style={{ fontWeight: 700, color: '#047857' }}>{selectedInquiry.matchedVolunteer.course} - {selectedInquiry.matchedVolunteer.branch}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--muted)' }}>Volunteer Status:</span> <span style={{ fontWeight: 800, color: '#047857', textTransform: 'uppercase' }}>{selectedInquiry.matchedVolunteer.status}</span>
                    </div>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.8125rem', color: 'var(--muted)' }}>
                    Sender Email <strong style={{ color: 'var(--text)' }}>{selectedInquiry.sender_email}</strong> is not currently matched to any registered delegate or volunteer account.
                  </div>
                )}
              </div>

              {/* Message Thread History */}
              <div style={{ marginBottom: '1.5rem' }}>
                <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--muted)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                  Original Inquiry Message
                </div>
                <div style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', padding: '1.25rem', fontSize: '0.875rem', color: 'var(--text)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                  {selectedInquiry.message}
                </div>
              </div>

              {/* Previous Reply if any */}
              {selectedInquiry.reply_message && (
                <div style={{ marginBottom: '1.5rem' }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--green-700)', textTransform: 'uppercase', marginBottom: '0.5rem' }}>
                    ✓ Admin Reply Sent ({selectedInquiry.replied_by || 'Admin'} on {selectedInquiry.replied_at ? new Date(selectedInquiry.replied_at).toLocaleString('en-IN') : ''})
                  </div>
                  <div style={{ backgroundColor: 'var(--green-50)', border: '1px solid #bbf7d0', borderRadius: 'var(--radius-md)', padding: '1.25rem', fontSize: '0.875rem', color: 'var(--green-900)', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                    {selectedInquiry.reply_message}
                  </div>
                </div>
              )}

              {/* Reply Box */}
              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
                <h4 style={{ fontSize: '1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.75rem 0', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Reply size={18} style={{ color: 'var(--blue-600)' }} />
                  <span>Reply Directly to Sender ({selectedInquiry.sender_email})</span>
                </h4>

                {replySuccess && (
                  <div style={{ backgroundColor: 'var(--green-50)', color: 'var(--green-700)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-md)', fontSize: '0.8125rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CheckCircle2 size={16} /> {replySuccess}
                  </div>
                )}

                <textarea
                  rows={4}
                  value={replyText}
                  onChange={e => setReplyText(e.target.value)}
                  placeholder="Type your official reply here. It will be emailed directly to the delegate/volunteer and saved to thread history..."
                  className="form-control-custom"
                  style={{ marginBottom: '1rem', resize: 'vertical' }}
                />

                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={handleSendReply}
                    disabled={isReplying || !replyText.trim()}
                    className="btn-primary"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', padding: '0.65rem 1.5rem', fontSize: '0.875rem' }}
                  >
                    <Send size={15} />
                    <span>{isReplying ? 'Sending Reply...' : 'Send Reply'}</span>
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      )}

      {/* TAB 3: SENT BROADCAST HISTORY */}
      {activeTab === 'history' && (
        <div className="card-academic" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
            <div className="icon-tile" style={{ backgroundColor: 'var(--blue-50)', color: 'var(--blue-600)' }}>
              <History size={20} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                Sent Broadcast History ({broadcasts.length})
              </h3>
              <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                Archive of all broadcast emails sent to delegates &amp; volunteers with recipient counts and status.
              </span>
            </div>
          </div>

          {broadcasts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)', fontSize: '0.85rem', fontStyle: 'italic' }}>
              No broadcast emails sent yet.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {broadcasts.map(bc => (
                <div key={bc.id} style={{ backgroundColor: 'var(--surface-alt)', border: '1px solid var(--border)', borderRadius: '12px', padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '1.5rem', flexWrap: 'wrap' }}>
                  <div style={{ flex: 1, minWidth: '280px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '0.7rem', fontWeight: 800, backgroundColor: 'var(--blue-50)', color: 'var(--blue-700)', padding: '0.15rem 0.5rem', borderRadius: '4px', border: '1px solid #bfdbfe' }}>
                        Filter: {bc.recipient_filter.toUpperCase()}
                      </span>
                      <span style={{ fontSize: '0.75rem', color: 'var(--muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Clock size={12} /> {new Date(bc.created_at).toLocaleString('en-IN')}
                      </span>
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--green-700)', backgroundColor: 'var(--green-50)', padding: '0.15rem 0.5rem', borderRadius: '4px' }}>
                        👥 {bc.recipient_count} Recipients
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--navy-900)', margin: '0 0 0.5rem 0' }}>
                      {bc.subject}
                    </h4>

                    <p style={{ fontSize: '0.85rem', color: 'var(--muted)', margin: 0, lineHeight: 1.5, whiteSpace: 'pre-wrap', maxHeight: '100px', overflowY: 'hidden' }}>
                      {bc.message_body}
                    </p>

                    {bc.attachment_name && (
                      <div style={{ marginTop: '0.75rem', fontSize: '0.775rem', color: 'var(--blue-700)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                        <Paperclip size={13} /> Attachment: {bc.attachment_name}
                      </div>
                    )}
                  </div>

                  <div style={{ textAlign: 'right', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <span style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>Sender:</span>
                    <span style={{ fontSize: '0.8125rem', fontWeight: 800, color: 'var(--navy-900)' }}>{bc.sender_name}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--green-600)', fontWeight: 700, marginTop: '0.5rem' }}>
                      ✓ Delivered via SMTP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: EMAIL DELIVERY & FAILURE LOGS */}
      {activeTab === 'logs' && (
        <div className="card-academic" style={{ padding: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div className="icon-tile" style={{ backgroundColor: emailLogCounts.failed > 0 ? 'var(--red-50)' : 'var(--green-50)', color: emailLogCounts.failed > 0 ? 'var(--red-600)' : 'var(--green-600)' }}>
                <AlertCircle size={20} />
              </div>
              <div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--navy-900)', margin: 0 }}>
                  Transactional Email Delivery &amp; Failure Logs
                </h3>
                <span style={{ fontSize: '0.775rem', color: 'var(--muted)' }}>
                  Every OTP, payment approval, paper submission receipt, review decision, reply, and broadcast logged in PostgreSQL.
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge-pill" style={{ margin: 0 }}>Total: {emailLogCounts.total}</span>
              <span className="badge-pill badge-green" style={{ margin: 0 }}>Sent: {emailLogCounts.sent}</span>
              <span className="badge-pill" style={{ margin: 0, backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
                Failed: {emailLogCounts.failed}
              </span>
            </div>
          </div>

          {emailLogCounts.failed > 0 && logStatusFilter !== 'SENT' && (
            <div style={{ backgroundColor: 'var(--red-50)', border: '1px solid #FECACA', color: 'var(--red-600)', borderRadius: 'var(--radius-md)', padding: '0.85rem 1rem', marginBottom: '1.25rem', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span>⚠ {emailLogCounts.failed} email delivery failure(s) recorded. Check SMTP environment credentials or recipient addresses below.</span>
              <button
                type="button"
                onClick={() => setLogStatusFilter('FAILED')}
                style={{ backgroundColor: 'var(--red-600)', color: '#FFFFFF', border: 'none', borderRadius: 'var(--radius-sm)', padding: '0.35rem 0.75rem', fontSize: '0.75rem', fontWeight: 700, cursor: 'pointer' }}
              >
                Show Failures Only
              </button>
            </div>
          )}

          {/* Filters */}
          <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '0.35rem' }}>
              {(['ALL', 'FAILED', 'SENT'] as const).map(st => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setLogStatusFilter(st)}
                  style={{
                    padding: '0.4rem 0.85rem',
                    borderRadius: 'var(--radius-pill)',
                    fontSize: '0.775rem',
                    fontWeight: 750,
                    border: logStatusFilter === st ? '1px solid var(--blue-600)' : '1px solid var(--border)',
                    backgroundColor: logStatusFilter === st ? 'var(--blue-600)' : 'var(--surface-alt)',
                    color: logStatusFilter === st ? '#FFFFFF' : 'var(--text)',
                    cursor: 'pointer'
                  }}
                >
                  {st === 'ALL' ? 'All Logs' : st === 'FAILED' ? 'Failures Only' : 'Sent Only'}
                </button>
              ))}
            </div>

            <select
              value={logTypeFilter}
              onChange={e => setLogTypeFilter(e.target.value)}
              className="form-control-custom"
              style={{ width: 'auto', fontSize: '0.8125rem', padding: '0.35rem 0.75rem' }}
            >
              <option value="all">All Email Types</option>
              <option value="registration_otp">Registration OTP</option>
              <option value="forgot_password_otp">Forgot Password OTP</option>
              <option value="registration_success">Registration Success</option>
              <option value="payment_approved">Payment Approved &amp; Pass</option>
              <option value="paper_submitted">Paper Submitted Receipt</option>
              <option value="paper_review">Paper Review Decision</option>
              <option value="broadcast">Broadcast</option>
              <option value="inquiry_reply">Inquiry Reply</option>
              <option value="custom">Custom / Manual</option>
            </select>
          </div>

          {emailLogs.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--muted)', fontSize: '0.875rem' }}>
              No email logs matching the selected filters.
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '760px' }}>
                <thead>
                  <tr style={{ backgroundColor: 'var(--surface-alt)', borderBottom: '1px solid var(--border)', fontSize: '0.72rem', color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Timestamp</th>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Type</th>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Recipient</th>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Subject</th>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Status</th>
                    <th style={{ padding: '0.7rem 0.9rem' }}>Error Details</th>
                  </tr>
                </thead>
                <tbody>
                  {emailLogs.map(log => {
                    const isFailed = log.status === 'FAILED';
                    return (
                      <tr key={log.id} style={{ borderBottom: '1px solid var(--border)', fontSize: '0.8125rem', backgroundColor: isFailed ? 'rgba(220, 38, 38, 0.04)' : 'transparent' }}>
                        <td style={{ padding: '0.75rem 0.9rem', whiteSpace: 'nowrap', color: 'var(--muted)', fontSize: '0.75rem' }}>
                          {new Date(log.created_at).toLocaleString('en-IN')}
                        </td>
                        <td style={{ padding: '0.75rem 0.9rem' }}>
                          <span className="mono-track-pill" style={{ fontSize: '0.7rem' }}>{log.type}</span>
                        </td>
                        <td style={{ padding: '0.75rem 0.9rem', fontFamily: 'monospace', fontWeight: 600 }}>
                          {log.recipient}
                        </td>
                        <td style={{ padding: '0.75rem 0.9rem', maxWidth: '240px', color: 'var(--navy-900)' }}>
                          {log.subject || '—'}
                        </td>
                        <td style={{ padding: '0.75rem 0.9rem' }}>
                          {isFailed ? (
                            <span className="badge-pill" style={{ margin: 0, fontSize: '0.7rem', backgroundColor: 'var(--red-50)', color: 'var(--red-600)' }}>
                              FAILED
                            </span>
                          ) : (
                            <span className="badge-pill badge-green" style={{ margin: 0, fontSize: '0.7rem' }}>
                              SENT
                            </span>
                          )}
                        </td>
                        <td style={{ padding: '0.75rem 0.9rem', maxWidth: '280px', color: isFailed ? 'var(--red-600)' : 'var(--muted)', fontSize: '0.75rem' }}>
                          {log.error || (log.message_id ? `Delivered (${log.message_id})` : 'OK')}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
