import nodemailer from 'nodemailer';
import crypto from 'crypto';
import { ENV } from '../config/env';
import { pool } from '../db/databasePg';

const transporter = nodemailer.createTransport({
  host: ENV.SMTP_HOST,
  port: ENV.SMTP_PORT,
  secure: ENV.SMTP_SECURE, // true for 465, false for other ports
  auth: {
    user: ENV.SMTP_USER,
    pass: ENV.SMTP_PASS,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

export type MailTemplateType =
  | 'otp'
  | 'registration_otp'
  | 'forgot_password_otp'
  | 'registration_success'
  | 'payment_approved'
  | 'paper_submitted'
  | 'paper_review'
  | 'paper_accepted'
  | 'accommodation_approved'
  | 'accommodation_not_allotted'
  | 'staff_admin_created'
  | 'broadcast'
  | 'inquiry_reply'
  | 'custom';

export interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
  logType?: MailTemplateType;
  metadata?: Record<string, any>;
}

export interface MailTemplateData {
  to: string;
  name?: string;
  subject?: string;
  text?: string;
  html?: string;
  // OTP
  otp?: string;
  purpose?: 'registration' | 'forgot_password';
  // Registration / Payment
  delegateId?: string;
  registrationId?: string;
  email?: string;
  mobile?: string;
  category?: string;
  institution?: string;
  transactionId?: string;
  receiptNumber?: string;
  amount?: number | string;
  paymentMethod?: string;
  paymentDate?: string;
  note?: string;
  // Paper / Review
  paperId?: string;
  paperTitle?: string;
  trackId?: string;
  trackName?: string;
  submittedDate?: string;
  reviewStatus?: string;
  decision?: string;
  paymentVerified?: boolean;
  // Accommodation
  hostelBlock?: string;
  roomNumber?: string;
  fromDate?: string;
  toDate?: string;
  // Dedupe key: if set, email is never sent twice for the same key
  dedupeKey?: string;
  // Generic metadata
  [key: string]: any;
}

export interface MailSendResult {
  success: boolean;
  logId: string;
  type: MailTemplateType;
  recipient: string;
  subject: string;
  messageId?: string;
  error?: string;
  emailDeduplicated?: boolean;
}

function escapeHtml(value: any): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function getFrontendBaseUrl(): string {
  const url = (process.env.FRONTEND_URL || ENV.CORS_ORIGIN.split(',')[0] || '').trim().replace(/\/+$/, '');
  return url || 'http://localhost:3000';
}

function formatReviewStatusLabel(status?: string): string {
  const clean = String(status || 'UPDATED').trim().toUpperCase();
  const labels: Record<string, string> = {
    SUBMITTED: 'Submitted (Received)',
    UNDER_REVIEW: 'Under Review',
    UNDER_SCREENING: 'Under Preliminary Screening',
    PEER_REVIEW: 'Assigned to Peer Review',
    ACCEPTED: 'Accepted for Presentation',
    REVISE: 'Revision Requested',
    REJECTED: 'Not Accepted / Rejected',
  };
  return labels[clean] || clean.replace(/_/g, ' ');
}

function buildMailPayload(type: MailTemplateType, data: MailTemplateData): { subject: string; text: string; html: string } {
  const name = data.name || 'Participant';
  const portalUrl = getFrontendBaseUrl();

  switch (type) {
    case 'otp':
    case 'registration_otp': {
      if (type === 'otp' && data.purpose === 'forgot_password') {
        return buildMailPayload('forgot_password_otp', data);
      }
      const otp = data.otp || '';
      return {
        subject: 'ETIMS 2027: Your Email Verification OTP',
        text: `Hello ${name},\n\nThank you for starting your Participant Registration for ETIMS 2027 (NSIT Bihta).\nYour One-Time Password (OTP) to verify your email address is:\n\n${otp}\n\nThis OTP is valid for 10 minutes. Please do not share this code with anyone.\n\nRegards,\nETIMS 2027 Organizing Committee\nNetaji Subhas Institute of Technology (NSIT), Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #7A1F3D; margin-top: 0;">ETIMS 2027 Email Verification</h2>
            <p>Hello <strong>${escapeHtml(name)}</strong>,</p>
            <p>Thank you for starting your Participant Registration for <strong>ETIMS 2027 (NSIT Bihta)</strong>.</p>
            <p>Your One-Time Password (OTP) to verify your email address is:</p>
            <div style="background-color: #fdf2f8; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #be185d; border: 1px solid #fbcfe8; border-radius: 6px; margin: 20px 0;">
              ${escapeHtml(otp)}
            </div>
            <p style="font-size: 13px; color: #64748b;">This OTP is valid for <strong>10 minutes</strong>. Please do not share this code with anyone.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'forgot_password_otp': {
      const otp = data.otp || '';
      return {
        subject: 'ETIMS 2027: Password Reset OTP',
        text: `Hello ${name},\n\nWe received a request to reset the password for your ETIMS 2027 account.\nYour Password Reset OTP is:\n\n${otp}\n\nThis OTP is valid for 10 minutes. If you did not request a password reset, no changes will be made to your account.\n\nRegards,\nETIMS 2027 Organizing Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #7A1F3D; margin-top: 0;">ETIMS 2027 Password Reset</h2>
            <p>Hello <strong>${escapeHtml(name)}</strong>,</p>
            <p>We received a request to reset the password for your <strong>ETIMS 2027</strong> account.</p>
            <p>Your Password Reset OTP is:</p>
            <div style="background-color: #fdf2f8; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #be185d; border: 1px solid #fbcfe8; border-radius: 6px; margin: 20px 0;">
              ${escapeHtml(otp)}
            </div>
            <p style="font-size: 13px; color: #64748b;">This OTP is valid for <strong>10 minutes</strong>. If you did not request a password reset, no changes will be made to your account.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'registration_success': {
      const delegateId = data.delegateId || 'N/A';
      const email = data.email || data.to;
      const mobile = data.mobile || 'N/A';
      const category = data.category || 'Participant';
      const institution = data.institution || 'Not specified yet';
      return {
        subject: `ETIMS 2027: Registration Successful – Participant ID ${delegateId}`,
        text: `Dear ${name},\n\nWelcome to ETIMS 2027 at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna! Your participant account has been created.\n\nRegistration Details:\n- Participant ID: ${delegateId}\n- Full Name: ${name}\n- Email: ${email}\n- Mobile Number: ${mobile}\n- Category / Role: ${category}\n- Institution: ${institution}\n\nLog in at ${portalUrl}/participant/login to complete your profile, submit papers, and complete registration fee payment.\n\nWarm regards,\nETIMS 2027 Organizing Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
            <h2 style="color: #7A1F3D; margin-top: 0;">Registration Successful!</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>Welcome to <strong>ETIMS 2027</strong> at <strong>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</strong>! Your participant account is now active.</p>
            <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #e2e8f0;">
              <h4 style="margin: 0 0 10px 0; color: #0B1F3A;">Account Details:</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.6;">
                <li><strong>Participant ID:</strong> ${escapeHtml(delegateId)}</li>
                <li><strong>Full Name:</strong> ${escapeHtml(name)}</li>
                <li><strong>Email:</strong> ${escapeHtml(email)}</li>
                <li><strong>Mobile Number:</strong> ${escapeHtml(mobile)}</li>
                <li><strong>Category / Role:</strong> ${escapeHtml(category)}</li>
                <li><strong>Institution:</strong> ${escapeHtml(institution)}</li>
              </ul>
            </div>
            <p>Log in at <a href="${escapeHtml(portalUrl)}/participant/login">${escapeHtml(portalUrl)}/participant/login</a> to complete your profile, submit papers, and track status.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'payment_approved': {
      const passId = data.registrationId || data.delegateId || 'N/A';
      const receiptNumber = data.receiptNumber || data.transactionId || 'N/A';
      const txnId = data.transactionId || 'Verified';
      const amount = data.amount ?? 'N/A';
      const paymentMethod = data.paymentMethod || 'UPI / Bank Transfer';
      const paymentDate = data.paymentDate || new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' });
      const note = data.note || '';
      const passUrl = `${portalUrl}/participant/fees`;
      return {
        subject: `ETIMS 2027: Payment Approved & Participant Pass Issued (${passId})`,
        text: `Dear ${name},\n\nGreat news! Your ETIMS 2027 registration payment has been verified and approved by the Finance & Registration Team.\n\nPayment & Pass Summary:\n- Participant / Pass ID: ${passId}\n- Receipt Number: ${receiptNumber}\n- Transaction / UTR Reference: ${txnId}\n- Amount Paid: INR ${amount}\n- Payment Mode: ${paymentMethod}\n- Approved Date: ${paymentDate}\n- Pass Status: ISSUED & UNLOCKED${note ? `\n- Committee Remark: ${note}` : ''}\n\nNext Steps:\n1. Log in to your Participant Portal and open Fee & QR Pass (${passUrl}) to view or print your verified QR Participant Pass.\n2. Carry a digital or printed copy of your QR Pass along with your institution/photo ID for conference check-in on 23–24 July 2027 at NSIT Bihta, Patna.\n3. Ensure your presentation/camera-ready paper milestones are completed if you are a presenting author.\n\nWarm regards,\nETIMS 2027 Finance & Registration Team\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
            <h2 style="color: #065f46; margin-top: 0;">Payment Approved &amp; Participant Pass Issued</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>Your registration payment for <strong>ETIMS 2027 (NSIT Bihta, Patna)</strong> has been verified and approved. Your official QR Participant Pass is now unlocked!</p>

            <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; margin: 16px 0; border: 1px solid #bbf7d0;">
              <h4 style="margin: 0 0 10px 0; color: #065f46;">Pass &amp; Payment Details</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #166534; line-height: 1.7;">
                <li><strong>Participant / Pass ID:</strong> ${escapeHtml(passId)}</li>
                <li><strong>Receipt Number:</strong> ${escapeHtml(receiptNumber)}</li>
                <li><strong>Transaction / UTR ID:</strong> ${escapeHtml(txnId)}</li>
                <li><strong>Amount Paid:</strong> ₹${escapeHtml(amount)}</li>
                <li><strong>Payment Mode:</strong> ${escapeHtml(paymentMethod)}</li>
                <li><strong>Approval Date:</strong> ${escapeHtml(paymentDate)}</li>
                <li><strong>Pass Status:</strong> UNLOCKED (Physical Mode • 23–24 July 2027)</li>
                ${note ? `<li><strong>Remark:</strong> ${escapeHtml(note)}</li>` : ''}
              </ul>
            </div>

            <div style="background-color: #f8fafc; padding: 14px; border-radius: 8px; border: 1px solid #e2e8f0; margin-bottom: 16px;">
              <h4 style="margin: 0 0 8px 0; color: #7A1F3D;">Your Official Pass &amp; Fee Receipt Are Attached</h4>
              <ol style="margin: 0; padding-left: 20px; font-size: 13.5px; color: #334155; line-height: 1.65;">
                <li>Both your <strong>Official QR Participant Entry Pass PDF</strong> and <strong>Official Payment Receipt / Invoice PDF</strong> are attached to this email.</li>
                <li>You can also open your <a href="${escapeHtml(passUrl)}">Fee &amp; QR Pass Portal</a> anytime to view or download them.</li>
                <li>Carry your QR Pass (digital or printed) and institutional ID card to the registration desk at <strong>NSIT Bihta, Patna</strong> on <strong>23–24 July 2027</strong>.</li>
              </ol>
            </div>

            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Finance &amp; Registration Team<br/>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'paper_submitted': {
      const paperId = data.paperId || 'N/A';
      const paperTitle = data.paperTitle || 'Untitled Manuscript';
      const trackLabel = data.trackId
        ? `${data.trackId}${data.trackName ? ` — ${data.trackName}` : ''}`
        : data.trackName || 'Assigned Track';
      const submittedDate = data.submittedDate || new Date().toLocaleDateString('en-IN', { dateStyle: 'medium' });
      const statusUrl = `${portalUrl}/papers/status?id=${encodeURIComponent(paperId)}`;
      const feesUrl = `${portalUrl}/participant/fees`;
      const isFeeVerified = data.paymentVerified === true;
      const feeStatusBlockText = isFeeVerified
        ? 'Registration Fee Status: VERIFIED & APPROVED — Your paper submission and registration are complete.'
        : `IMPORTANT — Registration Fee Pending: You have submitted your paper, however you have NOT yet paid / got approval for your registration fee. Please pay your registration fee at ${feesUrl} for further evaluation and review.`;
      return {
        subject: isFeeVerified
          ? `ETIMS 2027: Paper Submission Completed (${paperId})`
          : `ETIMS 2027: Paper Received – Fee Payment Pending (${paperId})`,
        text: `Dear ${name},\n\nWe have received your manuscript submission for ETIMS 2027 at NSIT Bihta, Patna.\n\nSubmission Receipt:\n- Paper ID: ${paperId}\n- Track: ${trackLabel}\n- Paper Title: ${paperTitle}\n- Received On: ${submittedDate}\n- Current Status: Received / Under Technical Screening\n\n${feeStatusBlockText}\n\nTrack your paper review progress anytime at: ${statusUrl}\n\nBest regards,\nETIMS 2027 Technical Program Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
            <h2 style="color: ${isFeeVerified ? '#065f46' : '#1e40af'}; margin-top: 0;">
              ${isFeeVerified ? 'Paper Submission Completed' : 'Paper Received — Registration Fee Pending'}
            </h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>Thank you for submitting your research paper to <strong>ETIMS 2027</strong>. Your manuscript has been recorded for technical screening.</p>

            <div style="background-color: #eff6ff; padding: 15px; border-radius: 8px; margin: 16px 0; border: 1px solid #bfdbfe;">
              <h4 style="margin: 0 0 10px 0; color: #1e40af;">Submission Summary</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #1e3a8a; line-height: 1.7;">
                <li><strong>Paper ID:</strong> <code>${escapeHtml(paperId)}</code></li>
                <li><strong>Track:</strong> ${escapeHtml(trackLabel)}</li>
                <li><strong>Paper Title:</strong> ${escapeHtml(paperTitle)}</li>
                <li><strong>Received On:</strong> ${escapeHtml(submittedDate)}</li>
                <li><strong>Status:</strong> Received (Under Screening)</li>
              </ul>
            </div>

            ${
              isFeeVerified
                ? `<div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; padding: 13px; border-radius: 8px; margin-bottom: 16px; color: #166534; font-size: 13.5px;">
                    <strong>Registration Fee Verified:</strong> Your payment is already approved and your paper submission is complete.
                   </div>`
                : `<div style="background-color: #fffbeb; border: 1px solid #fde68a; padding: 13px; border-radius: 8px; margin-bottom: 16px; color: #92400e; font-size: 13.5px;">
                    <strong>Action Required — Registration Fee Not Verified:</strong> You have submitted your paper, but your conference registration fee is not yet paid or approved. Please <a href="${escapeHtml(feesUrl)}" style="color: #7A1F3D; font-weight: bold;">pay your registration fee</a> for further evaluation and review.
                   </div>`
            }

            <p style="font-size: 14px; color: #334155;">Track your paper review status anytime at <a href="${escapeHtml(statusUrl)}">${escapeHtml(statusUrl)}</a>.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Technical Program Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'paper_review':
    case 'paper_accepted': {
      const rawStatus = type === 'paper_accepted' ? 'ACCEPTED' : (data.decision || data.reviewStatus || 'UNDER_REVIEW');
      const statusLabel = formatReviewStatusLabel(rawStatus);
      const isAccepted = String(rawStatus).toUpperCase() === 'ACCEPTED';
      const isRejected = String(rawStatus).toUpperCase() === 'REJECTED';
      const paperId = data.paperId || 'N/A';
      const paperTitle = data.paperTitle || 'Submitted Manuscript';
      const trackLabel = data.trackId
        ? `${data.trackId}${data.trackName ? ` — ${data.trackName}` : ''}`
        : data.trackName || '';
      const note = (data.note ?? data.reviewComments ?? '').trim() || 'No additional reviewer remarks provided.';
      const statusUrl = `${portalUrl}/participant/status`;
      const accentColor = isAccepted ? '#065f46' : isRejected ? '#b91c1c' : '#1e40af';
      const boxBg = isAccepted ? '#f0fdf4' : isRejected ? '#fef2f2' : '#eff6ff';
      const boxBorder = isAccepted ? '#bbf7d0' : isRejected ? '#fecaca' : '#bfdbfe';

      return {
        subject: `ETIMS 2027: Paper Review Decision (${statusLabel}) – ${paperId}`,
        text: `Dear ${name},\n\nThe ETIMS 2027 Technical Program Committee has updated the review decision for your manuscript.\n\nReview Summary:\n- Paper ID: ${paperId}${trackLabel ? `\n- Track: ${trackLabel}` : ''}\n- Paper Title: ${paperTitle}\n- Review Decision / Status: ${statusLabel}\n- Reviewer / Committee Note:\n"${note}"\n\nPlease log in to your Participant Portal (${statusUrl}) to view your paper status and next steps.\n\nBest regards,\nETIMS 2027 Technical Program Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
            <h2 style="color: ${accentColor}; margin-top: 0;">Paper Review Decision Update</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>The <strong>ETIMS 2027 Review Committee</strong> has recorded a review decision for your submitted manuscript.</p>

            <div style="background-color: ${boxBg}; padding: 15px; border-radius: 8px; margin: 16px 0; border: 1px solid ${boxBorder};">
              <h4 style="margin: 0 0 10px 0; color: ${accentColor};">Decision &amp; Manuscript Details</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #1e293b; line-height: 1.7;">
                <li><strong>Paper ID:</strong> <code>${escapeHtml(paperId)}</code></li>
                ${trackLabel ? `<li><strong>Track:</strong> ${escapeHtml(trackLabel)}</li>` : ''}
                <li><strong>Paper Title:</strong> ${escapeHtml(paperTitle)}</li>
                <li><strong>Decision / Status:</strong> <strong style="color: ${accentColor};">${escapeHtml(statusLabel)}</strong></li>
              </ul>
              <div style="margin-top: 12px; background: #ffffff; padding: 12px; border-radius: 6px; border: 1px solid #cbd5e1; color: #334155; font-size: 13.5px;">
                <strong>Reviewer / Committee Note:</strong><br/>
                <span style="white-space: pre-wrap;">${escapeHtml(note)}</span>
              </div>
            </div>

            <p style="font-size: 14px; color: #334155;">
              ${isAccepted
                ? 'Congratulations! Please prepare your camera-ready manuscript and ensure your participant registration fee is completed.'
                : 'Please log in to your Participant Portal to check details and follow committee instructions.'}
              <br/><a href="${escapeHtml(statusUrl)}">${escapeHtml(statusUrl)}</a>
            </p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Technical Program Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'accommodation_approved': {
      const hostelBlock = data.hostelBlock || 'NSIT Conference Hostel';
      const roomNumber = data.roomNumber || 'To Be Assigned';
      const fromDate = data.fromDate || '2027-07-22';
      const toDate = data.toDate || '2027-07-24';
      const note = (data.note || '').trim();
      const dashUrl = `${portalUrl}/participant`;
      return {
        subject: `ETIMS 2027: Hostel Accommodation Approved – ${hostelBlock} (Room ${roomNumber})`,
        text: `Dear ${name},\n\nYour hostel accommodation request for ETIMS 2027 at NSIT Bihta, Patna has been APPROVED.\n\nAllotment Details:\n- Hostel / Ward: ${hostelBlock}\n- Room Number: ${roomNumber}\n- Allotted From: ${fromDate}\n- Allotted To: ${toDate}${note ? `\n- Note: ${note}` : ''}\n\nPlease bring your Participant ID card and verified QR pass at the hostel reception desk.\nView details in your Participant Portal: ${dashUrl}\n\nBest regards,\nETIMS 2027 Accommodation Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
            <h2 style="color: #065f46; margin-top: 0;">Hostel Accommodation Approved</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>We are pleased to confirm your hostel accommodation allotment for <strong>ETIMS 2027</strong> at NSIT Bihta, Patna.</p>
            <div style="background-color: #f0fdf4; padding: 15px; border-radius: 8px; margin: 16px 0; border: 1px solid #bbf7d0;">
              <h4 style="margin: 0 0 10px 0; color: #065f46;">Room &amp; Ward Allotment Details</h4>
              <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #166534; line-height: 1.75;">
                <li><strong>Hostel / Ward Name:</strong> ${escapeHtml(hostelBlock)}</li>
                <li><strong>Room Number:</strong> ${escapeHtml(roomNumber)}</li>
                <li><strong>Allotted From:</strong> ${escapeHtml(fromDate)}</li>
                <li><strong>Allotted To:</strong> ${escapeHtml(toDate)}</li>
                ${note ? `<li><strong>Instructions / Note:</strong> ${escapeHtml(note)}</li>` : ''}
              </ul>
            </div>
            <p style="font-size: 13.5px; color: #334155;">You can also view these allotment details anytime on your <a href="${escapeHtml(dashUrl)}">Participant Dashboard</a>.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Accommodation &amp; Hospitality Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'accommodation_not_allotted': {
      const reason = (data.note || '').trim() || 'You were not allotted hostel accommodation for this event due to limited room availability.';
      const dashUrl = `${portalUrl}/participant`;
      return {
        subject: 'ETIMS 2027: Hostel Accommodation Update (Not Allotted)',
        text: `Dear ${name},\n\nThank you for your interest in ETIMS 2027 at NSIT Bihta, Patna.\n\nHostel Accommodation Status: NOT ALLOTTED\nMessage from Admin Committee:\n${reason}\n\nPlease make your own stay arrangements near Bihta / Patna for the conference days (23-24 July 2027).\n\nView your dashboard: ${dashUrl}\n\nBest regards,\nETIMS 2027 Accommodation Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px; background: #ffffff;">
            <h2 style="color: #991b1b; margin-top: 0;">Hostel Accommodation Not Allotted</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>Regarding your hostel accommodation request for <strong>ETIMS 2027</strong> at NSIT Bihta, Patna:</p>
            <div style="background-color: #fef2f2; padding: 15px; border-radius: 8px; margin: 16px 0; border: 1px solid #fecaca; color: #7f1d1d; font-size: 14px; line-height: 1.65;">
              <strong>Status:</strong> Not Allotted<br/>
              <strong>Message:</strong> ${escapeHtml(reason)}
            </div>
            <p style="font-size: 13.5px; color: #334155;">We kindly request you to arrange your own accommodation near Bihta / Patna for the conference dates. For assistance, contact <a href="mailto:etims2027@nsiterp.in">etims2027@nsiterp.in</a>.</p>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
            <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Accommodation &amp; Hospitality Committee<br/>NSIT Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'staff_admin_created': {
      const assignedEmail = data.email || data.to;
      const rawPass = data.password || '(set by Super Admin)';
      const routes: string[] = Array.isArray(data.allowedRoutes) ? data.allowedRoutes : ['/admin'];
      const routeItemsHtml = routes.map((r) => `<li><code>${escapeHtml(r)}</code></li>`).join('');
      return {
        subject: `ETIMS 2027 Staff Admin Access Granted – ${name}`,
        text: `Dear ${name},\n\nYou have been appointed as a Staff Admin on the ETIMS 2027 Conference Portal (NSIT Bihta, Patna).\n\nStaff Login Portal: ${portalUrl}/admin/login\nPortal Role: Custom Staff Admin (Email ID Login)\nOfficial Email ID: ${assignedEmail}\nAssigned Password: ${rawPass}\nAssigned Modules (${routes.length}): ${routes.join(', ')}\n\nPlease keep these credentials confidential.\n\nRegards,\nETIMS 2027 Super Admin & Organizing Committee\nNSIT Bihta, Patna`,
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 22px; border: 1px solid #e2e8f0; border-radius: 10px;">
            <h2 style="color: #7A1F3D; margin-top: 0;">Staff Admin Portal Access Granted</h2>
            <p>Dear <strong>${escapeHtml(name)}</strong>,</p>
            <p>The Super Admin has created your <strong>ETIMS 2027 Staff Admin</strong> account for conference administration.</p>
            <div style="background-color: #fdf2f8; padding: 15px; border-radius: 8px; border: 1px solid #fbcfe8; margin: 16px 0;">
              <p style="margin: 0 0 8px 0; font-weight: bold; color: #7A1F3D;">Your Staff Login Credentials:</p>
              <p style="margin: 4px 0; font-size: 14px;"><strong>Login URL:</strong> <a href="${portalUrl}/admin/login">${portalUrl}/admin/login</a></p>
              <p style="margin: 4px 0; font-size: 14px;"><strong>Portal Access Type:</strong> Custom Staff Admin (Email ID Login)</p>
              <p style="margin: 4px 0; font-size: 14px;"><strong>Official Email ID:</strong> ${escapeHtml(assignedEmail)}</p>
              <p style="margin: 4px 0; font-size: 14px;"><strong>Assigned Password:</strong> <code style="background:#fff;padding:2px 6px;border-radius:4px;border:1px solid #e2e8f0;">${escapeHtml(rawPass)}</code></p>
            </div>
            <p style="margin: 12px 0 6px 0; font-size: 13.5px; font-weight: bold; color: #0B1F3A;">Assigned Admin Modules (${routes.length}):</p>
            <ul style="margin: 0 0 16px 0; padding-left: 20px; font-size: 13px; color: #334155; line-height: 1.55;">
              ${routeItemsHtml}
            </ul>
            <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 18px 0;" />
            <p style="font-size: 12px; color: #64748b; margin: 0;">ETIMS 2027 Super Admin • Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
          </div>
        `,
      };
    }

    case 'broadcast':
    case 'inquiry_reply':
    case 'custom':
    default: {
      return {
        subject: data.subject || 'ETIMS 2027 Notification',
        text: data.text || '',
        html: data.html || `<p>${escapeHtml(data.text || '')}</p>`,
      };
    }
  }
}

async function recordEmailLog(entry: {
  id: string;
  type: MailTemplateType;
  recipient: string;
  subject: string;
  status: 'SENT' | 'FAILED';
  error: string | null;
  metadata?: Record<string, any>;
  messageId?: string | null;
  dedupeKey?: string | null;
}): Promise<void> {
  try {
    await pool.query(
      `INSERT INTO email_logs (id, type, recipient, subject, status, error, metadata_json, message_id, dedupe_key, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
      [
        entry.id,
        entry.type,
        entry.recipient,
        entry.subject,
        entry.status,
        entry.error,
        entry.metadata ? JSON.stringify(entry.metadata) : null,
        entry.messageId || null,
        entry.dedupeKey || null,
        new Date().toISOString(),
      ]
    );
  } catch (logErr) {
    console.error('[Email Log Error] Could not persist email log row:', logErr);
  }
}

/**
 * Single reusable email helper for all ETIMS 2027 transactional & admin emails.
 * Renders the template, dispatches via env-configured SMTP, and logs every attempt
 * (SENT or FAILED + error details) to PostgreSQL table `email_logs`.
 */
export async function sendMail(type: MailTemplateType, data: MailTemplateData): Promise<MailSendResult> {
  const recipient = String(data?.to || '').trim();
  const payload = buildMailPayload(type, data || { to: recipient });
  const logId = `MLOG-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;

  const metadata: Record<string, any> = {};
  for (const key of ['delegateId', 'registrationId', 'paperId', 'trackId', 'reviewStatus', 'decision']) {
    if (data && data[key] !== undefined && data[key] !== null) {
      metadata[key] = data[key];
    }
  }

  // Dedupe: if this dedupe_key already has a SENT email_log, skip sending.
  const dedupeKey = data?.dedupeKey || null;
  if (dedupeKey) {
    const existing = await pool.query(
      `SELECT id, status, message_id FROM email_logs WHERE dedupe_key = $1 AND status = 'SENT' ORDER BY created_at DESC LIMIT 1`,
      [dedupeKey]
    );
    if (existing.rows.length > 0) {
      return {
        success: true,
        logId: existing.rows[0].id,
        type,
        recipient,
        subject: payload.subject,
        messageId: existing.rows[0].messageId || null,
        emailDeduplicated: true,
      };
    }
  }

  if (!recipient) {
    const errorMsg = 'Recipient email address is missing.';
    await recordEmailLog({
      id: logId,
      type,
      recipient: '(missing)',
      subject: payload.subject,
      status: 'FAILED',
      error: errorMsg,
      metadata,
      dedupeKey: dedupeKey || null,
    });
    return {
      success: false,
      logId,
      type,
      recipient: '',
      subject: payload.subject,
      error: errorMsg,
    };
  }

  if (!ENV.SMTP_USER || !ENV.SMTP_PASS) {
    const errorMsg = 'SMTP credentials (SMTP_USER / SMTP_PASS) are missing or not configured in environment variables.';
    console.error(`[Email Error] ${errorMsg}`);
    await recordEmailLog({
      id: logId,
      type,
      recipient,
      subject: payload.subject,
      status: 'FAILED',
      error: errorMsg,
      metadata,
      dedupeKey: dedupeKey || null,
    });
    return {
      success: false,
      logId,
      type,
      recipient,
      subject: payload.subject,
      error: errorMsg,
    };
  }

  try {
    const mailOptions: any = {
      from: `"${ENV.SMTP_FROM_NAME}" <${ENV.SMTP_USER}>`,
      to: recipient,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    };
    if (data?.attachments && Array.isArray(data.attachments)) {
      mailOptions.attachments = data.attachments;
    }

    const info = await transporter.sendMail(mailOptions);
    console.log(`[Email Sent] (${type}) MessageId: ${info.messageId} to ${recipient}`);
    await recordEmailLog({
      id: logId,
      type,
      recipient,
      subject: payload.subject,
      status: 'SENT',
      error: null,
      metadata,
      messageId: info.messageId || null,
      dedupeKey: dedupeKey || null,
    });
    return {
      success: true,
      logId,
      type,
      recipient,
      subject: payload.subject,
      messageId: info.messageId,
    };
  } catch (error: any) {
    const errorMsg = `SMTP delivery failed: ${error?.message || 'Unknown SMTP error'}`;
    console.error(`[Email Error] (${type}) Failed to send email to ${recipient}:`, error);
    await recordEmailLog({
      id: logId,
      type,
      recipient,
      subject: payload.subject,
      status: 'FAILED',
      error: errorMsg,
      metadata,
      dedupeKey: dedupeKey || null,
    });
    return {
      success: false,
      logId,
      type,
      recipient,
      subject: payload.subject,
      error: errorMsg,
    };
  }
}

export const MailService = {
  async sendMail(
    typeOrOptions: MailTemplateType | MailOptions,
    data?: MailTemplateData
  ): Promise<boolean> {
    if (typeof typeOrOptions === 'string') {
      const result = await sendMail(typeOrOptions, data || { to: '' });
      if (!result.success) {
        throw new Error(result.error || 'Email delivery failed');
      }
      return true;
    }

    const result = await sendMail(typeOrOptions.logType || 'custom', {
      to: typeOrOptions.to,
      subject: typeOrOptions.subject,
      text: typeOrOptions.text,
      html: typeOrOptions.html,
      ...(typeOrOptions.metadata || {}),
    });
    if (!result.success) {
      throw new Error(result.error || 'Email delivery failed');
    }
    return true;
  },

  async sendTypedMail(type: MailTemplateType, data: MailTemplateData): Promise<MailSendResult> {
    return sendMail(type, data);
  },

  // Template A: Registration Email OTP
  async sendRegistrationOtp(to: string, name: string, otp: string): Promise<boolean> {
    const result = await sendMail('registration_otp', { to, name, otp });
    if (!result.success) throw new Error(result.error);
    return true;
  },

  // Template C: Forgot Password Email OTP
  async sendForgotPasswordOtp(to: string, name: string, otp: string): Promise<boolean> {
    const result = await sendMail('forgot_password_otp', { to, name, otp });
    if (!result.success) throw new Error(result.error);
    return true;
  },

  // Template D: Successful Registration Confirmation Email
  async sendRegistrationSuccess(
    to: string,
    data: { delegateId: string; name: string; email: string; mobile: string; category: string; institution: string }
  ): Promise<MailSendResult> {
    return sendMail('registration_success', { to, ...data });
  },

  // Template E: Payment Approval & Pass Info Email
  async sendPaymentConfirmation(
    to: string,
    data: {
      delegateId: string;
      registrationId?: string;
      receiptNumber?: string;
      name: string;
      transactionId: string;
      amount: number;
      paymentMethod: string;
      paymentDate: string;
      note?: string;
    }
  ): Promise<MailSendResult> {
    return sendMail('payment_approved', { to, ...data });
  },

  // Template F: Paper Received Confirmation Email
  async sendPaperSubmitted(
    to: string,
    data: { name: string; paperId: string; paperTitle: string; trackId?: string; trackName: string; submittedDate: string }
  ): Promise<MailSendResult> {
    return sendMail('paper_submitted', { to, ...data });
  },

  // Template G: Paper Review Decision & Note Notification Email
  async sendPaperReviewNotification(
    to: string,
    data: { name: string; paperId: string; paperTitle: string; trackName?: string; reviewStatus: string; reviewComments: string }
  ): Promise<MailSendResult> {
    return sendMail('paper_review', {
      to,
      name: data.name,
      paperId: data.paperId,
      paperTitle: data.paperTitle,
      trackName: data.trackName,
      reviewStatus: data.reviewStatus,
      reviewComments: data.reviewComments,
    });
  },

  async sendPaperAccepted(
    to: string,
    data: { name: string; paperId: string; paperTitle: string; trackName: string; note?: string }
  ): Promise<MailSendResult> {
    return sendMail('paper_review', {
      to,
      name: data.name,
      paperId: data.paperId,
      paperTitle: data.paperTitle,
      trackName: data.trackName,
      reviewStatus: 'ACCEPTED',
      reviewComments: data.note || 'Congratulations! Your paper has been accepted for presentation at ETIMS 2027.',
    });
  },
};
