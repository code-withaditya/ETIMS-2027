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
    const reachable = await api.isBackendReachable();
    if (!reachable) {
      console.warn('[EtimsEmailService] Backend not reachable. Using fallback local OTP issuer.');
      const local = issueOtp(email.trim().toLowerCase());
      console.log(`[Local Fallback OTP for ${email}]: ${local.otp}`);
      return {
        success: true,
        messageId: `local_fallback_${Date.now()}`,
        message: `Backend offline. Fallback OTP generated: ${local.otp}`
      };
    }
    return api.post<OtpResponse>('/etims/send-otp', { email, purpose });
  },

  async verifyOtp(
    email: string,
    otp: string,
    referenceId?: string,
    purpose: string = 'Delegate Signup',
    actionTitle?: string,
    details?: string
  ): Promise<VerifyOtpResponse> {
    const reachable = await api.isBackendReachable();
    if (!reachable) {
      console.warn('[EtimsEmailService] Backend not reachable. Using fallback local OTP verifier.');
      const res = verifyOtp(email.trim().toLowerCase(), otp);
      return {
        success: res.success,
        message: res.message,
        confirmationId: res.success ? `ETIMS-LOCAL-CONF-${Math.floor(100000 + Math.random() * 900000)}` : undefined
      };
    }
    return api.post<VerifyOtpResponse>('/etims/verify-otp', {
      email,
      otp,
      referenceId,
      purpose,
      actionTitle,
      details
    });
  }
};
