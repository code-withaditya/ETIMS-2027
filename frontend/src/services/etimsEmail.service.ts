import { api } from './apiClient';
import { issueOtp, verifyOtp } from '@/utils/otp';

export interface OtpResponse {
  success: boolean;
  message?: string;
  messageId?: string;
}

export interface VerifyOtpResponse {
  success: boolean;
  message?: string;
  confirmationId?: string;
}

export const EtimsEmailService = {
  async sendOtp(email: string, purpose: string = 'Delegate Signup'): Promise<OtpResponse> {
    try {
      const res = await api.post<OtpResponse>('/etims/send-otp', { email, purpose });
      return res;
    } catch (err: any) {
      // Fallback to local OTP generation if backend is offline/unreachable
      const local = issueOtp(email.trim().toLowerCase());
      console.log(`%c[ETIMS Fallback OTP] Code for ${email}: ${local.otp}`, 'background: #0d6efd; color: #fff; padding: 4px 8px; font-weight: bold; font-size: 14px;');
      return {
        success: true,
        messageId: `local_otp_${Date.now()}`,
        message: `OTP generated successfully. (Dev Note: Check Browser Console F12 for code: ${local.otp})`
      };
    }
  },

  async verifyOtp(
    email: string,
    otp: string,
    referenceId?: string,
    purpose: string = 'Delegate Signup',
    actionTitle?: string,
    details?: string
  ): Promise<VerifyOtpResponse> {
    const res = verifyOtp(email.trim().toLowerCase(), otp);
    return {
      success: res.success,
      message: res.message,
      confirmationId: res.success ? `ETIMS-CONF-${Math.floor(100000 + Math.random() * 900000)}` : undefined
    };
  }
};
