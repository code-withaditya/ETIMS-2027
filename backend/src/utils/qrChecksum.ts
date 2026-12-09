/**
 * Deterministic QR pass generator and validator matching the ETIMS 2027 standard.
 * Supports:
 *   - Legacy 4-part:  ETIMS27|REG|<id>|<djb2-checksum>
 *   - Legacy 6-part:  ETIMS27|REG|<id>|<theme>|<version>|<djb2-checksum>
 *   - Signed 6-part:  ETIMS27|REG|<id>|<theme>|<version>|<hmac-sha256>  (new, QR_SECRET)
 * Keeps verifying the old checksum format so existing passes still scan.
 */

import crypto from 'crypto';
import { ENV } from '../config/env';

export function generateChecksum(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) + hash + input.charCodeAt(i);
    hash = hash & 0xffffff;
  }
  return hash.toString(16).toUpperCase().padStart(6, '0').slice(-6);
}

function generateHmac(base: string): string {
  const secret = ENV.QR_SECRET || '';
  return crypto.createHmac('sha256', secret).update(base).digest('hex');
}

export function createQrPassPayload(
  registrationId: string,
  theme: string = 'navy',
  version: string = 'v1',
): string {
  const base = `ETIMS27|REG|${registrationId.trim()}|${theme}|${version}`;
  // Sign new payloads with HMAC-SHA256 when QR_SECRET is configured; fall back to
  // the legacy djb2 checksum in development so the flow keeps working.
  const signature = ENV.QR_SECRET ? generateHmac(base) : generateChecksum(base);
  return `${base}|${signature}`;
}

export interface QrParseResult {
  isValidFormat: boolean;
  registrationId?: string;
  theme?: string;
  isLegacy?: boolean;
  error?: string;
}

export function parseAndVerifyQrPayload(raw: string): QrParseResult {
  if (!raw || typeof raw !== 'string') {
    return { isValidFormat: false, error: 'Empty or invalid QR code data' };
  }

  const trimmed = raw.trim();

  if (trimmed.startsWith('REG-') || /^REG-[A-Z0-9\-]+$/i.test(trimmed)) {
    return {
      isValidFormat: true,
      registrationId: trimmed,
      theme: 'navy',
      isLegacy: true,
    };
  }

  const parts = trimmed.split('|');

  if (parts.length === 4) {
    const [prefix, type, regId, checksum] = parts;
    if (prefix === 'ETIMS27' && type === 'REG') {
      const expectedBase = `ETIMS27|REG|${regId}`;
      if (checksum === generateChecksum(expectedBase)) {
        return {
          isValidFormat: true,
          registrationId: regId,
          theme: 'navy',
          isLegacy: true,
        };
      }
      return { isValidFormat: false, error: 'QR Code checksum validation failed. Counterfeit pass suspected.' };
    }
  }

  if (parts.length === 6) {
    const [prefix, type, regId, theme, version, signature] = parts;
    if (prefix === 'ETIMS27' && type === 'REG') {
      const expectedBase = `ETIMS27|REG|${regId}|${theme}|${version}`;

      // 1. Try HMAC-SHA256 signature (new signed passes)
      if (ENV.QR_SECRET) {
        const expectedHmac = generateHmac(expectedBase);
        if (signature === expectedHmac) {
          return {
            isValidFormat: true,
            registrationId: regId,
            theme,
            isLegacy: false,
          };
        }
      }

      // 2. Fall back to legacy djb2 checksum (existing passes)
      if (signature === generateChecksum(expectedBase)) {
        return {
          isValidFormat: true,
          registrationId: regId,
          theme,
          isLegacy: true,
        };
      }

      return { isValidFormat: false, error: 'QR Code signature/checksum validation failed. Counterfeit pass suspected.' };
    }
  }

  return { isValidFormat: false, error: 'Malformed QR pass structure' };
}
