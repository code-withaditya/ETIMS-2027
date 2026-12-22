import { Request, Response, NextFunction } from 'express';
import { pool } from '../db/databasePg';
import { MailService, sendMail, MailTemplateType } from '../services/mail.service';
import { AuthService } from '../services/auth.service';
import { fetchGmailInboxHeaders } from '../services/imap.service';

export const EmailController = {
  // 1. Broadcast Email to Delegates & Volunteers
  async broadcastEmail(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { subject, messageBody, recipientFilter, attachmentName, attachmentUrl } = req.body;
      const adminName = (req as any).user?.name || 'Super Admin';

      if (!subject || !messageBody) {
        res.status(400).json({ success: false, message: 'Subject and message body are required.' });
        return;
      }

      let uniqueEmails: string[] = [];

      // Check if recipientFilter targets volunteers
      if (recipientFilter === 'volunteers_all' || recipientFilter === 'volunteers_approved') {
        const volsResult = await pool.query('SELECT email, status FROM volunteers');
        let vols = volsResult.rows;
        if (recipientFilter === 'volunteers_approved') {
          vols = vols.filter(v => v.status === 'approved');
        }
        uniqueEmails = Array.from(new Set(vols.map(v => v.email?.toLowerCase().trim()).filter(Boolean)));
      } else if (recipientFilter === 'all_delegates_and_volunteers') {
        const profilesResult = await pool.query('SELECT email FROM delegate_profiles');
        const volsResult = await pool.query('SELECT email FROM volunteers');
        const emailsSet = new Set<string>();
        profilesResult.rows.forEach(p => { if (p.email) emailsSet.add(p.email.toLowerCase().trim()); });
        volsResult.rows.forEach(v => { if (v.email) emailsSet.add(v.email.toLowerCase().trim()); });
        uniqueEmails = Array.from(emailsSet);
      } else {
        // Standard delegate filters
        const profilesResult = await pool.query(`
          SELECT dp.delegate_id, dp.full_name, dp.email, dp.mobile, dp.delegate_type, dp.institution,
                 r.payment_status,
                 (SELECT COUNT(*) FROM papers_visible p WHERE p.delegate_id = dp.delegate_id) as paper_count
          FROM delegate_profiles dp
          LEFT JOIN registrations_visible r ON r.delegate_id = dp.delegate_id
        `);

        let targetRecipients = profilesResult.rows;
        if (recipientFilter === 'verified_paid') {
          targetRecipients = targetRecipients.filter(d => d.payment_status === 'VERIFIED' || d.payment_status === 'paid');
        } else if (recipientFilter === 'authors_presenters') {
          targetRecipients = targetRecipients.filter(d => Number(d.paper_count) > 0 || d.delegate_type?.toLowerCase().includes('author') || d.delegate_type?.toLowerCase().includes('presenter'));
        }

        uniqueEmails = Array.from(new Set(targetRecipients.map(d => d.email?.toLowerCase().trim()).filter(Boolean)));
      }

      if (uniqueEmails.length === 0) {
        res.status(400).json({ success: false, message: 'No recipient email addresses found matching the selected filter.' });
        return;
      }

      let sentCount = 0;
      let failedCount = 0;

      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
          <div style="border-bottom: 2px solid #0B1F3A; padding-bottom: 15px; margin-bottom: 20px;">
            <h2 style="color: #0B1F3A; margin: 0; font-size: 20px;">ETIMS 2027 Official Communication</h2>
            <p style="color: #64748b; font-size: 12px; margin: 5px 0 0 0;">Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
          </div>
          <div style="color: #1e293b; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">
            ${messageBody}
          </div>
          ${attachmentName ? `<div style="margin-top: 20px; padding: 12px; background-color: #f1f5f9; border-radius: 6px; font-size: 13px; color: #334155;">📎 <strong>Attachment:</strong> ${attachmentName}</div>` : ''}
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
          <p style="font-size: 11px; color: #94a3b8; margin: 0;">This is an official broadcast message sent from the Super Admin Email Center of ETIMS 2027.<br/>Please do not reply directly to this broadcast or contact etims2027@nsiterp.in for inquiries.</p>
        </div>
      `;

      for (const email of uniqueEmails) {
        const result = await sendMail('broadcast', {
          to: email,
          subject: `[ETIMS 2027] ${subject}`,
          text: messageBody,
          html: htmlBody,
        });
        if (result.success) {
          sentCount++;
        } else {
          console.error(`[Broadcast Error] Failed to send to ${email}:`, result.error);
          failedCount++;
        }
      }

      const broadcastId = `BC-${Date.now().toString(36).toUpperCase()}`;
      const createdAt = new Date().toISOString();
      await pool.query(
        `INSERT INTO email_broadcasts (id, subject, message_body, recipient_filter, recipient_count, sender_name, attachment_name, attachment_url, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [broadcastId, subject, messageBody, recipientFilter || 'all', uniqueEmails.length, adminName, attachmentName || null, attachmentUrl || null, createdAt]
      );

      await AuthService.logAudit(
        (req as any).user?.role || 'SUPER_ADMIN',
        adminName,
        'BROADCAST_EMAIL_SENT',
        `Broadcasted email "${subject}" to ${uniqueEmails.length} recipients (Filter: ${recipientFilter}). Sent: ${sentCount}, Failed: ${failedCount}`
      );

      res.json({
        success: true,
        message: `Broadcast completed successfully! Sent to ${sentCount} recipients (${failedCount} failed).`,
        recipientCount: uniqueEmails.length,
        broadcastId
      });
    } catch (error: any) {
      console.error('[EmailController.broadcastEmail Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Internal server error during broadcast.' });
    }
  },

  async getBroadcastHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const result = await pool.query('SELECT * FROM email_broadcasts ORDER BY created_at DESC');
      res.json({ success: true, broadcasts: result.rows });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch broadcast history.' });
    }
  },

  // 2. Delegate Inbox & Inquiries
  async getInbox(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const inquiriesResult = await pool.query('SELECT * FROM delegate_inquiries ORDER BY created_at DESC');
      const inquiries = inquiriesResult.rows;

      const profilesResult = await pool.query(`
        SELECT dp.*, r.payment_status, r.id as registration_id
        FROM delegate_profiles dp
        LEFT JOIN registrations r ON r.delegate_id = dp.delegate_id
      `);
      const profilesMap = new Map();
      profilesResult.rows.forEach(p => {
        if (p.email) profilesMap.set(p.email.toLowerCase().trim(), p);
      });

      const enhanced = inquiries.map(inq => {
        const match = profilesMap.get(inq.sender_email?.toLowerCase().trim());
        return {
          ...inq,
          matchedDelegate: match ? {
            delegateId: match.delegate_id,
            fullName: match.full_name,
            email: match.email,
            mobile: match.mobile,
            category: match.delegate_type,
            institution: match.institution,
            paymentStatus: match.payment_status || 'PENDING'
          } : null
        };
      });

      res.json({ success: true, inquiries: enhanced });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch delegate inbox.' });
    }
  },

  async createInquiry(req: Request, res: Response, _next: NextFunction): Promise<void> {
    try {
      const senderName = String(req.body?.senderName || req.body?.name || '').trim() || 'Participant / Visitor';
      const senderEmail = String(req.body?.senderEmail || req.body?.email || '').trim().toLowerCase();
      const subject = String(req.body?.subject || req.body?.category || 'Official Enquiry').trim();
      const message = String(req.body?.message || '').trim();
      const source = String(req.body?.source || 'direct_email').trim();

      if (!senderEmail || !message) {
        res.status(400).json({ success: false, message: 'Sender email and message are required.' });
        return;
      }

      const id = `INQ-${Date.now().toString(36).toUpperCase()}`;
      const createdAt = new Date().toISOString();
      const status = 'unread';

      const profileRes = await pool.query('SELECT delegate_id FROM delegate_profiles WHERE LOWER(email) = LOWER($1)', [senderEmail]);
      const delegateId = profileRes.rows[0]?.delegate_id || null;

      await pool.query(
        `INSERT INTO delegate_inquiries (id, delegate_id, sender_name, sender_email, subject, message, source, status, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
        [id, delegateId, senderName, senderEmail, subject, message, source, status, createdAt]
      );

      // Notify Conference Secretariat & acknowledge sender via SMTP
      const adminNotifyTarget = (process.env.ADMIN_EMAIL || process.env.SMTP_USER || '').trim();
      const frontendBase = (process.env.FRONTEND_URL || 'http://localhost:3000').replace(/\/+$/, '');
      let mailSent = false;

      const esc = (s: string) =>
        s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

      if (adminNotifyTarget) {
        const adminMail = await sendMail('custom', {
          to: adminNotifyTarget,
          subject: `[ETIMS 2027 Inquiry ${id}] ${subject} — ${senderName}`,
          text: `New Official Enquiry received (${id})\n\nFrom: ${senderName} <${senderEmail}>\nCategory/Subject: ${subject}\nParticipant Match: ${delegateId || 'Visitor / Unregistered'}\n\nMessage:\n${message}\n\nOpen Email Center Inbox to reply: ${frontendBase}/admin/email`,
          html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
              <h2 style="color: #7A1F3D; margin-top: 0;">New Official Enquiry (${esc(id)})</h2>
              <p style="font-size: 14px; color: #334155;"><strong>From:</strong> ${esc(senderName)} &lt;${esc(senderEmail)}&gt;<br/>
              <strong>Subject:</strong> ${esc(subject)}<br/>
              <strong>Account Match:</strong> ${esc(delegateId || 'Public Visitor')}</p>
              <div style="background: #f8fafc; border-left: 4px solid #be185d; padding: 12px 14px; margin: 14px 0; white-space: pre-wrap; color: #1e293b;">${esc(message)}</div>
              <p style="font-size: 13px;"><a href="${frontendBase}/admin/email" style="color: #be185d; font-weight: bold;">Open Admin Email Center Inbox to Reply →</a></p>
            </div>
          `,
          metadata: { inquiryId: id, senderEmail, source },
        });
        mailSent = adminMail.success;
      }

      // Send acknowledgment to inquirer (non-blocking if admin mail worked or standalone)
      await sendMail('custom', {
        to: senderEmail,
        subject: `ETIMS 2027: Enquiry Received [${id}] – ${subject}`,
        text: `Dear ${senderName},\n\nThank you for contacting the ETIMS 2027 Secretariat (NSIT Bihta, Patna).\nWe have logged your enquiry (${id}) under "${subject}" and our organizing team will reply shortly.\n\nRegards,\nETIMS 2027 Secretariat\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="color: #7A1F3D; margin-top: 0;">Official Enquiry Received</h2>
            <p>Dear <strong>${esc(senderName)}</strong>,</p>
            <p>Thank you for contacting the <strong>ETIMS 2027 Conference Secretariat</strong> at NSIT Bihta, Patna.</p>
            <p>Your enquiry (Reference: <strong>${esc(id)}</strong>) regarding <strong>${esc(subject)}</strong> has been logged for review, and our organizing committee will reply to this email address.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />
            <p style="font-size: 12px; color: #64748b; margin: 0;">ETIMS 2027 Secretariat • etims2027@nsiterp.in • +91 83402 58426</p>
          </div>
        `,
        metadata: { inquiryId: id, kind: 'inquiry_ack' },
      }).catch(() => {});

      res.json({ success: true, message: 'Inquiry received successfully.', inquiryId: id, mailSent });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to submit inquiry.' });
    }
  },

  async replyInquiry(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { replyMessage } = req.body;
      const adminName = (req as any).user?.name || 'Super Admin';

      if (!replyMessage) {
        res.status(400).json({ success: false, message: 'Reply message is required.' });
        return;
      }

      const inqRes = await pool.query('SELECT * FROM delegate_inquiries WHERE id = $1', [id]);
      if (inqRes.rows.length === 0) {
        res.status(404).json({ success: false, message: 'Inquiry not found.' });
        return;
      }

      const inquiry = inqRes.rows[0];
      const recipientEmail = inquiry.sender_email;

      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 650px; margin: 0 auto; padding: 25px; border: 1px solid #e2e8f0; border-radius: 8px; background-color: #ffffff;">
          <h2 style="color: #0B1F3A; margin-top: 0; font-size: 18px;">Response to Your Inquiry: ${inquiry.subject}</h2>
          <p>Dear <strong>${inquiry.sender_name}</strong>,</p>
          <div style="background-color: #f8fafc; padding: 15px; border-left: 4px solid #1d4ed8; margin: 15px 0; font-size: 14px; color: #334155;">
            <strong>Your Original Message:</strong><br/>
            ${inquiry.message}
          </div>
          <div style="color: #1e293b; font-size: 15px; line-height: 1.6; margin: 20px 0; white-space: pre-wrap;">
            ${replyMessage}
          </div>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 25px 0;" />
          <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Official Conference Secretariat<br/>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna<br/>Email: etims2027@nsiterp.in</p>
        </div>
      `;

      const replyResult = await sendMail('inquiry_reply', {
        to: recipientEmail,
        subject: `Re: ${inquiry.subject} [ETIMS 2027 Support]`,
        text: replyMessage,
        html: emailHtml,
      });
      if (!replyResult.success) {
        throw new Error(replyResult.error || 'Failed to deliver reply email.');
      }

      const repliedAt = new Date().toISOString();
      await pool.query(
        `UPDATE delegate_inquiries SET status = 'replied', reply_message = $1, replied_at = $2, replied_by = $3 WHERE id = $4`,
        [replyMessage, repliedAt, adminName, id]
      );

      await AuthService.logAudit(
        (req as any).user?.role || 'SUPER_ADMIN',
        adminName,
        'REPLIED_DELEGATE_INQUIRY',
        `Replied to inquiry ${id} from ${recipientEmail}.`
      );

      res.json({ success: true, message: 'Reply sent successfully and logged.' });
    } catch (error: any) {
      console.error('[EmailController.replyInquiry Error]:', error);
      res.status(500).json({ success: false, message: error.message || 'Failed to send reply.' });
    }
  },

  async updateInquiryStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      await pool.query('UPDATE delegate_inquiries SET status = $1 WHERE id = $2', [status, id]);
      res.json({ success: true, message: 'Inquiry status updated.' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to update status.' });
    }
  },

  // 3. Send Typed Email (Used by Staff Admin actions & templates)
  async sendTypedEmail(req: Request, res: Response): Promise<void> {
    try {
      const { type, recipientEmail, to, subject, text, html, htmlBody, data } = req.body;
      const targetEmail = (recipientEmail || to || data?.to || '').trim();

      if (!targetEmail) {
        res.status(400).json({ success: false, message: 'Recipient email is required.' });
        return;
      }

      const templateType: MailTemplateType = (type || 'custom') as MailTemplateType;
      const mailResult = await sendMail(templateType, {
        ...(data || {}),
        to: targetEmail,
        subject: subject || data?.subject,
        text: text || data?.text,
        html: html || htmlBody || data?.html,
      });

      if (!mailResult.success) {
        res.status(502).json({
          success: false,
          message: mailResult.error || 'Email delivery failed.',
          logId: mailResult.logId,
        });
        return;
      }

      res.json({
        success: true,
        message: `Email (${templateType}) sent to ${targetEmail}.`,
        logId: mailResult.logId,
        messageId: mailResult.messageId,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to send email.' });
    }
  },

  // 4. Fetch Email Delivery & Failure Audit Logs
  async getEmailLogs(req: Request, res: Response): Promise<void> {
    try {
      const { status, type, limit } = req.query;
      const maxRows = Math.min(Math.max(parseInt(String(limit || '200'), 10) || 200, 1), 500);

      let query = 'SELECT * FROM email_logs WHERE 1=1';
      const params: any[] = [];

      if (status && String(status).toUpperCase() !== 'ALL') {
        params.push(String(status).toUpperCase());
        query += ` AND status = $${params.length}`;
      }

      if (type && String(type).toLowerCase() !== 'all') {
        params.push(String(type).toLowerCase());
        query += ` AND LOWER(type) = $${params.length}`;
      }

      params.push(maxRows);
      query += ` ORDER BY created_at DESC LIMIT $${params.length}`;

      const [logsRes, summaryRes] = await Promise.all([
        pool.query(query, params),
        pool.query(`
          SELECT
            COUNT(*)::int as total,
            COUNT(*) FILTER (WHERE status = 'SENT')::int as sent,
            COUNT(*) FILTER (WHERE status = 'FAILED')::int as failed
          FROM email_logs
        `),
      ]);

      const counts = summaryRes.rows[0] || { total: 0, sent: 0, failed: 0 };

      res.json({
        success: true,
        logs: logsRes.rows,
        counts,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to fetch email logs.' });
    }
  },

  async getImapInbox(_req: Request, res: Response): Promise<void> {
    try {
      const imapRes = await fetchGmailInboxHeaders(25);
      if (!imapRes.configured) {
        res.json({
          success: true,
          configured: false,
          account: imapRes.account,
          messages: [],
          message: imapRes.error,
        });
        return;
      }
      if (imapRes.error) {
        res.status(502).json({
          success: false,
          configured: true,
          account: imapRes.account,
          messages: [],
          message: imapRes.error,
        });
        return;
      }

      const [participantsRes, volunteersRes] = await Promise.all([
        pool.query('SELECT LOWER(email) AS email FROM delegate_profiles'),
        pool.query('SELECT LOWER(email) AS email FROM volunteers'),
      ]);
      const participantEmails = new Set(participantsRes.rows.map((r: any) => r.email));
      const volunteerEmails = new Set(volunteersRes.rows.map((r: any) => r.email));

      const enriched = imapRes.messages.map((m) => ({
        ...m,
        category: volunteerEmails.has(m.fromEmail)
          ? 'volunteer'
          : participantEmails.has(m.fromEmail)
            ? 'participant'
            : 'other',
      }));

      res.json({
        success: true,
        configured: true,
        account: imapRes.account,
        messages: enriched,
      });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message || 'Failed to read IMAP inbox.' });
    }
  }
};
