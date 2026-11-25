import { OtpRecord } from "@/types";
import { STORE_KEYS } from "@/config/store-keys";

const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
const MAX_ATTEMPTS = 3;

/**
 * Generates a random 6-digit numeric OTP.
 */
export function generateNumericOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Creates and stores an OTP record for an identifier (email or mobile).
 */
export function issueOtp(identifier: string): { otp: string; record: OtpRecord } {
  const cleanId = identifier.trim().toLowerCase();
  const otp = generateNumericOtp();
  const record: OtpRecord = {
    identifier: cleanId,
    otp,
    expiresAt: Date.now() + OTP_EXPIRY_MS,
    attemptsLeft: MAX_ATTEMPTS,
    createdAt: Date.now()
  };

  if (typeof window !== 'undefined') {
    try {
      const existingRaw = localStorage.getItem(STORE_KEYS.OTP_STORE);
      const store: Record<string, OtpRecord> = existingRaw ? JSON.parse(existingRaw) : {};
      store[cleanId] = record;
      localStorage.setItem(STORE_KEYS.OTP_STORE, JSON.stringify(store));
    } catch {
      // Ignore in SSR
    }
  }

  return { otp, record };
}

/**
 * Verifies the user-entered OTP against the stored record.
 */
export function verifyOtp(
  identifier: string,
  userOtp: string
): { success: boolean; message: string; attemptsLeft: number } {
  const cleanId = identifier.trim().toLowerCase();

  if (typeof window === 'undefined') {
    return { success: false, message: 'Server verification unavailable', attemptsLeft: 0 };
  }

  const existingRaw = localStorage.getItem(STORE_KEYS.OTP_STORE);
  if (!existingRaw) {
    return { success: false, message: 'No OTP requested. Please request a new code.', attemptsLeft: 0 };
  }

  const store: Record<string, OtpRecord> = JSON.parse(existingRaw);
  const record = store[cleanId];

  if (!record) {
    return { success: false, message: 'OTP expired or not found. Please request a new code.', attemptsLeft: 0 };
  }

  if (Date.now() > record.expiresAt) {
    delete store[cleanId];
    localStorage.setItem(STORE_KEYS.OTP_STORE, JSON.stringify(store));
    return { success: false, message: 'OTP has expired (validity is 5 minutes). Please request a new one.', attemptsLeft: 0 };
  }

  if (record.attemptsLeft <= 0) {
    delete store[cleanId];
    localStorage.setItem(STORE_KEYS.OTP_STORE, JSON.stringify(store));
    return { success: false, message: 'Maximum 3 attempts exceeded. Please request a fresh OTP.', attemptsLeft: 0 };
  }

  if (record.otp === userOtp.trim()) {
    delete store[cleanId]; // Consume OTP on success
    localStorage.setItem(STORE_KEYS.OTP_STORE, JSON.stringify(store));
    return { success: true, message: 'Verification successful.', attemptsLeft: record.attemptsLeft };
  }

  // Failed attempt
  record.attemptsLeft -= 1;
  store[cleanId] = record;
  localStorage.setItem(STORE_KEYS.OTP_STORE, JSON.stringify(store));

  if (record.attemptsLeft <= 0) {
    return {
      success: false,
      message: 'Invalid code. You have exhausted all 3 attempts. Please request a new OTP.',
      attemptsLeft: 0
    };
  }

  return {
    success: false,
    message: `Invalid OTP code. ${record.attemptsLeft} attempt(s) remaining.`,
    attemptsLeft: record.attemptsLeft
  };
}
