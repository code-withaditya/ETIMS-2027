import nodemailer from 'nodemailer';
import { ENV } from '../config/env';

const transporter = nodemailer.createTransport({
  host: ENV.SMTP_HOST,
  port: ENV.SMTP_PORT,
  secure: ENV.SMTP_SECURE, // true for 465, false for other ports
  auth: {
    user: ENV.SMTP_USER,
    pass: ENV.SMTP_PASS,
  },
  connectionTimeout: 10000, // 10 seconds
  greetingTimeout: 10000,
  socketTimeout: 15000,
});

export interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export const MailService = {
  async sendMail(options: MailOptions): Promise<boolean> {
    if (!ENV.SMTP_USER || !ENV.SMTP_PASS) {
      const errorMsg = 'SMTP credentials (SMTP_USER / SMTP_PASS) are missing or not configured in environment variables.';
      console.error(`[Email Error] ${errorMsg}`);
      throw new Error(errorMsg);
    }

    try {
      const info = await transporter.sendMail({
        from: `"${ENV.SMTP_FROM_NAME}" <${ENV.SMTP_USER}>`,
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      });
      console.log(`[Email Sent] MessageId: ${info.messageId} to ${options.to}`);
      return true;
    } catch (error: any) {
      console.error(`[Email Error] Failed to send email via SMTP to ${options.to}:`, error);
      throw new Error(`SMTP delivery failed: ${error.message || 'Unknown SMTP error'}`);
    }
  },

  // Template A: Registration Email OTP
  async sendRegistrationOtp(to: string, name: string, otp: string): Promise<boolean> {
    const subject = 'ETIMS 2027: Your Email Verification OTP';
    const text = `Hello ${name},\n\nThank you for starting your Participant Registration for ETIMS 2027 (NSIT Bihta).\nYour One-Time Password (OTP) to verify your email address is:\n\n${otp}\n\nThis OTP is valid for 10 minutes. Please do not share this code with anyone.\n\nRegards,\nETIMS 2027 Organizing Committee\nNetaji Subhas Institute of Technology (NSIT), Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0B1F3A; margin-top: 0;">ETIMS 2027 Email Verification</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Thank you for starting your Participant Registration for <strong>ETIMS 2027 (NSIT Bihta)</strong>.</p>
        <p>Your One-Time Password (OTP) to verify your email address is:</p>
        <div style="background-color: #f1f5f9; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #1d4ed8; border-radius: 6px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #64748b;">This OTP is valid for <strong>10 minutes</strong>. Please do not share this code with anyone.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  // Template C: Forgot Password Email OTP
  async sendForgotPasswordOtp(to: string, name: string, otp: string): Promise<boolean> {
    const subject = 'ETIMS 2027: Password Reset OTP';
    const text = `Hello ${name},\n\nWe received a request to reset the password for your ETIMS 2027 account.\nYour Password Reset OTP is:\n\n${otp}\n\nThis OTP is valid for 10 minutes. If you did not request a password reset, no changes will be made to your account.\n\nRegards,\nETIMS 2027 Organizing Committee\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0B1F3A; margin-top: 0;">ETIMS 2027 Password Reset</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>We received a request to reset the password for your <strong>ETIMS 2027</strong> account.</p>
        <p>Your Password Reset OTP is:</p>
        <div style="background-color: #f1f5f9; padding: 15px; text-align: center; font-size: 24px; font-weight: bold; letter-spacing: 4px; color: #1d4ed8; border-radius: 6px; margin: 20px 0;">
          ${otp}
        </div>
        <p style="font-size: 13px; color: #64748b;">This OTP is valid for <strong>10 minutes</strong>. If you did not request a password reset, no changes will be made to your account.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  // Template D: Successful Registration Confirmation Email
  async sendRegistrationSuccess(to: string, data: { delegateId: string; name: string; email: string; mobile: string; category: string; institution: string }): Promise<boolean> {
    const subject = `ETIMS 2027: Registration Successful – Participant ID ${data.delegateId}`;
    const text = `Dear ${data.name},\n\nWelcome to ETIMS 2027 at Netaji Subhas Institute of Technology (NSIT), Bihta, Patna! Your participant registration has been successfully completed.\n\nRegistration Details:\n- Participant ID: ${data.delegateId}\n- Full Name: ${data.name}\n- Email: ${data.email}\n- Mobile Number: ${data.mobile}\n- Category / Role: ${data.category}\n- Institution: ${data.institution}\n\nYou can now log in to your dashboard to submit papers, check payment status, and access event updates.\n\nWarm regards,\nETIMS 2027 Organizing Committee\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #0B1F3A; margin-top: 0;">Registration Successful! 🎉</h2>
        <p>Dear <strong>${data.name}</strong>,</p>
        <p>Welcome to <strong>ETIMS 2027</strong> at <strong>Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</strong>! Your participant registration has been successfully completed.</p>
        
        <div style="background-color: #f8fafc; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #e2e8f0;">
          <h4 style="margin: 0 0 10px 0; color: #0B1F3A;">Registration Details:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.6;">
            <li><strong>Participant ID:</strong> ${data.delegateId}</li>
            <li><strong>Full Name:</strong> ${data.name}</li>
            <li><strong>Email:</strong> ${data.email}</li>
            <li><strong>Mobile Number:</strong> ${data.mobile}</li>
            <li><strong>Category / Role:</strong> ${data.category}</li>
            <li><strong>Institution:</strong> ${data.institution}</li>
          </ul>
        </div>

        <p>You can now log in to your dashboard to submit papers, check payment status, and access event updates.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Organizing Committee<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  // Template E: Payment Confirmation Email
  async sendPaymentConfirmation(to: string, data: { delegateId: string; name: string; transactionId: string; amount: number; paymentMethod: string; paymentDate: string }): Promise<boolean> {
    const subject = `ETIMS 2027: Payment Confirmed – Receipt ${data.transactionId}`;
    const text = `Dear ${data.name},\n\nThank you! Your registration payment for ETIMS 2027 has been verified and confirmed.\n\nPayment Summary:\n- Participant ID: ${data.delegateId}\n- Transaction / Reference ID: ${data.transactionId}\n- Amount Paid: ₹${data.amount}\n- Payment Mode: ${data.paymentMethod}\n- Payment Status: Confirmed\n- Date: ${data.paymentDate}\n\nPlease keep this email for your records and event check-in.\n\nWarm regards,\nETIMS 2027 Finance & Registration Team\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #065f46; margin-top: 0;">Payment Confirmed ✅</h2>
        <p>Dear <strong>${data.name}</strong>,</p>
        <p>Thank you! Your registration payment for <strong>ETIMS 2027</strong> has been verified and confirmed.</p>
        
        <div style="background-color: #f0fdf4; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #bbf7d0;">
          <h4 style="margin: 0 0 10px 0; color: #065f46;">Payment Summary:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #166534; line-height: 1.6;">
            <li><strong>Participant ID:</strong> ${data.delegateId}</li>
            <li><strong>Transaction / Reference ID:</strong> ${data.transactionId}</li>
            <li><strong>Amount Paid:</strong> ₹${data.amount}</li>
            <li><strong>Payment Mode:</strong> ${data.paymentMethod}</li>
            <li><strong>Payment Status:</strong> Confirmed</li>
            <li><strong>Date:</strong> ${data.paymentDate}</li>
          </ul>
        </div>

        <p>Please keep this email for your records and event check-in.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Finance & Registration Team<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  // Template F: Paper Successfully Submitted Email
  async sendPaperSubmitted(to: string, data: { name: string; paperId: string; paperTitle: string; trackName: string; submittedDate: string }): Promise<boolean> {
    const subject = `ETIMS 2027: Paper Submitted Successfully – Paper ID ${data.paperId}`;
    const text = `Dear ${data.name},\n\nYour research paper has been successfully submitted to ETIMS 2027.\n\nSubmission Details:\n- Paper ID: ${data.paperId}\n- Paper Title: ${data.paperTitle}\n- Track: ${data.trackName}\n- Submitted On: ${data.submittedDate}\n- Current Status: Under Review\n\nYou will receive email notifications whenever a reviewer/admin posts feedback or updates your paper's selection status.\n\nBest regards,\nETIMS 2027 Technical Program Committee\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e40af; margin-top: 0;">Paper Submitted Successfully 📄</h2>
        <p>Dear <strong>${data.name}</strong>,</p>
        <p>Your research paper has been successfully submitted to <strong>ETIMS 2027</strong>.</p>
        
        <div style="background-color: #eff6ff; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #bfdbfe;">
          <h4 style="margin: 0 0 10px 0; color: #1e40af;">Submission Details:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #1e3a8a; line-height: 1.6;">
            <li><strong>Paper ID:</strong> ${data.paperId}</li>
            <li><strong>Paper Title:</strong> ${data.paperTitle}</li>
            <li><strong>Track:</strong> ${data.trackName}</li>
            <li><strong>Submitted On:</strong> ${data.submittedDate}</li>
            <li><strong>Current Status:</strong> Under Review</li>
          </ul>
        </div>

        <p>You will receive email notifications whenever a reviewer/admin posts feedback or updates your paper's selection status.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Technical Program Committee<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  // Template G: Paper Review / Feedback Notification Email
  async sendPaperReviewNotification(to: string, data: { name: string; paperId: string; paperTitle: string; reviewStatus: string; reviewComments: string }): Promise<boolean> {
    const subject = `ETIMS 2027: New Review Feedback on Your Paper (${data.paperId})`;
    const text = `Dear ${data.name},\n\nAn admin/reviewer has posted a review update for your research paper submitted to ETIMS 2027.\n\nReview Summary:\n- Paper ID: ${data.paperId}\n- Paper Title: ${data.paperTitle}\n- Review Status: ${data.reviewStatus}\n- Reviewer Comments / Remarks:\n"${data.reviewComments}"\n\nPlease log in to your ETIMS 2027 Delegate Dashboard to view full details or take any requested action.\n\nBest regards,\nETIMS 2027 Technical Program Committee\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #1e40af; margin-top: 0;">Review Update on Your Paper</h2>
        <p>Dear <strong>${data.name}</strong>,</p>
        <p>An admin/reviewer has posted a review update for your research paper submitted to <strong>ETIMS 2027</strong>.</p>
        
        <div style="background-color: #eff6ff; padding: 15px; border-radius: 6px; margin: 15px 0; border: 1px solid #bfdbfe;">
          <h4 style="margin: 0 0 10px 0; color: #1e40af;">Review Summary:</h4>
          <ul style="margin: 0; padding-left: 20px; font-size: 14px; color: #1e3a8a; line-height: 1.6;">
            <li><strong>Paper ID:</strong> ${data.paperId}</li>
            <li><strong>Paper Title:</strong> ${data.paperTitle}</li>
            <li><strong>Review Status:</strong> ${data.reviewStatus}</li>
          </ul>
          <div style="margin-top: 10px; background: #ffffff; padding: 10px; border-radius: 4px; border: 1px solid #cbd5e1; font-style: italic; color: #334155;">
            "${data.reviewComments}"
          </div>
        </div>

        <p>Please log in to your ETIMS 2027 Delegate Dashboard to view full details or take any requested action.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Technical Program Committee<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  },

  async sendPaperAccepted(to: string, data: { name: string; paperId: string; paperTitle: string; trackName: string }): Promise<boolean> {
    const subject = `ETIMS 2027: Paper Accepted – Paper ID ${data.paperId}`;
    const text = `Dear ${data.name},\n\nCongratulations! Your research paper "${data.paperTitle}" (${data.paperId}) has been ACCEPTED for presentation at ETIMS 2027.\n\nTrack: ${data.trackName}\n\nPlease prepare your camera-ready manuscript and complete delegate registration.\n\nBest regards,\nETIMS 2027 Technical Program Committee\nNSIT Bihta, Patna`;
    const html = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
        <h2 style="color: #065f46; margin-top: 0;">Paper Accepted! 🎉</h2>
        <p>Dear <strong>${data.name}</strong>,</p>
        <p>Congratulations! Your research paper <strong>"${data.paperTitle}"</strong> (ID: <code>${data.paperId}</code>) has been <strong>ACCEPTED</strong> for presentation at ETIMS 2027.</p>
        <p>Please prepare your camera-ready manuscript and complete delegate registration.</p>
        <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
        <p style="font-size: 12px; color: #94a3b8; margin: 0;">ETIMS 2027 Technical Program Committee<br/>NSIT Bihta, Patna</p>
      </div>
    `;
    return this.sendMail({ to, subject, text, html });
  }
};
