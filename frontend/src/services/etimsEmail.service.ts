import { api } from './apiClient';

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
