/**
 * QR Payload generator and validator for ETIMS 2027 Delegate Passes.
 * Format: ETIMS27|REG|<registrationId>|<checksum>
 */

/**
 * Computes a deterministic 6-character hex checksum for a payload string.
 */
export function generateChecksum(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) + input.charCodeAt(i);
    hash = hash & 0xFFFFFF; // 24-bit integer
  }
  return hash.toString(16).toUpperCase().padStart(6, '0').slice(-6);
}

/**
 * Generates the complete QR pass payload.
 */
export function createQrPassPayload(registrationId: string): string {
  const base = `ETIMS27|REG|${registrationId.trim()}`;
  const checksum = generateChecksum(base);
  return `${base}|${checksum}`;
}

export interface QrParseResult {
  isValidFormat: boolean;
  registrationId?: string;
  error?: string;
}

/**
 * Parses and verifies the QR payload structure and checksum.
 */
export function parseAndVerifyQrPayload(raw: string): QrParseResult {
  if (!raw || typeof raw !== 'string') {
    return { isValidFormat: false, error: 'Empty or invalid QR code data' };
  }

  const parts = raw.trim().split('|');
  if (parts.length !== 4) {
    return { isValidFormat: false, error: 'Malformed QR pass structure' };
  }

  const [prefix, type, regId, checksum] = parts;

  if (prefix !== 'ETIMS27' || type !== 'REG') {
    return { isValidFormat: false, error: 'Unrecognized conference QR signature' };
  }

  const expectedBase = `ETIMS27|REG|${regId}`;
  const expectedChecksum = generateChecksum(expectedBase);

  if (checksum !== expectedChecksum) {
    return { isValidFormat: false, error: 'Checksum mismatch. Pass may be altered or corrupted.' };
  }

  return {
    isValidFormat: true,
    registrationId: regId
  };
}
