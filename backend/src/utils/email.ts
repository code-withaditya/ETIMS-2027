import crypto from 'crypto';
import { ENV } from '../config/env';

export interface SendEmailOptions {
  toEmail: string;
  toName?: string;
  subject: string;
  htmlContent: string;
}

export async function sendBrevoEmail(options: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const apiKey = ENV.BREVO_API_KEY;
  const senderEmail = ENV.ETIMS_SENDER_EMAIL;
  const senderName = ENV.ETIMS_SENDER_NAME;

  if (!apiKey || apiKey.trim() === '') {
    console.warn('[Brevo Email] BREVO_API_KEY is not configured. Simulating email send successfully.');
    return { success: true, messageId: `simulated_${Date.now()}` };
  }

  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': apiKey,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail
        },
        to: [
          {
            email: options.toEmail,
            name: options.toName || options.toEmail.split('@')[0]
          }
        ],
        subject: options.subject,
        htmlContent: options.htmlContent
      })
    });

    const data: any = await response.json();

    if (!response.ok) {
      console.error('[Brevo Email API Error]:', data);
      return { success: false, error: data.message || 'Failed to send email via Brevo' };
    }

    return { success: true, messageId: data.messageId || `brevo_${Date.now()}` };
  } catch (err: any) {
    console.error('[Brevo Email Network Error]:', err);
    return { success: false, error: err.message || 'Network error while contacting Brevo API' };
  }
}

export async function sendEtimsOtpEmail(toEmail: string, otpCode: string, purpose: string): Promise<boolean> {
  const subject = `[ETIMS 2027] Your Verification Code for ${purpose || 'Authentication'}`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #fdfdfd;">
      <div style="text-align: center; border-bottom: 2px solid #0d6efd; padding-bottom: 15px; margin-bottom: 20px;">
        <h2 style="color: #0d6efd; margin: 0;">ETIMS 2027 Conference Platform</h2>
        <p style="font-size: 13px; color: #6c757d; margin: 5px 0 0 0;">Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
      </div>
      <p style="font-size: 15px; color: #333;">Hello,</p>
      <p style="font-size: 15px; color: #333;">You have requested a verification code for <strong>${purpose || 'delegate authentication'}</strong> on the ETIMS 2027 portal.</p>
      <div style="background-color: #f1f3f5; padding: 20px; text-align: center; border-radius: 6px; margin: 25px 0;">
        <span style="font-size: 32px; font-weight: bold; letter-spacing: 6px; color: #0d6efd;">${otpCode}</span>
      </div>
      <p style="font-size: 14px; color: #555;">This code is valid for <strong>5 minutes</strong>. Do not share this code with anyone.</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #888; text-align: center;">
        Notice Ref: NSIT/DO/NOT/128/26 | 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies
      </p>
    </div>
  `;

  const res = await sendBrevoEmail({ toEmail, subject, htmlContent });
  return res.success;
}

export async function sendEtimsConfirmationEmail(options: {
  toEmail: string;
  actionTitle: string;
  referenceId: string;
  details: string;
}): Promise<{ success: boolean; confirmationId: string; error?: string }> {
  const confirmationId = `ETIMS-CONF-${Math.floor(100000 + Math.random() * 900000)}`;
  const timestamp = new Date().toUTCString();

  const subject = `[ETIMS 2027 Confirmation] ${options.actionTitle} (${options.referenceId})`;
  const htmlContent = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e0e0e0; border-radius: 8px; background-color: #fdfdfd;">
      <div style="text-align: center; border-bottom: 2px solid #198754; padding-bottom: 15px; margin-bottom: 20px;">
        <h2 style="color: #198754; margin: 0;">✓ ETIMS 2027 Official Confirmation</h2>
        <p style="font-size: 13px; color: #6c757d; margin: 5px 0 0 0;">Netaji Subhas Institute of Technology (NSIT), Bihta, Patna</p>
      </div>
      <p style="font-size: 15px; color: #333;">Dear Delegate / Participant,</p>
      <p style="font-size: 15px; color: #333;">Your action <strong>${options.actionTitle}</strong> has been successfully processed and verified.</p>
      
      <div style="background-color: #f8f9fa; border-left: 4px solid #198754; padding: 15px; margin: 20px 0; border-radius: 4px;">
        <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Confirmation ID:</strong> <span style="font-family: monospace; color: #198754; font-weight: bold;">${confirmationId}</span></p>
        <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Reference ID:</strong> <span style="font-family: monospace;">${options.referenceId}</span></p>
        <p style="margin: 0 0 8px 0; font-size: 14px;"><strong>Timestamp:</strong> ${timestamp}</p>
        <p style="margin: 0; font-size: 14px;"><strong>Details:</strong> ${options.details}</p>
      </div>

      <p style="font-size: 14px; color: #555;">Please retain this confirmation for your records during the conference (23–24 July 2027).</p>
      <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;" />
      <p style="font-size: 12px; color: #888; text-align: center;">
        Notice Ref: NSIT/DO/NOT/128/26 | ETIMS 2027 Organizing Committee
      </p>
    </div>
  `;

  const res = await sendBrevoEmail({ toEmail: options.toEmail, subject, htmlContent });
  return {
    success: res.success,
    confirmationId,
    error: res.error
  };
}
