/**
 * Deterministic QR pass generator and validator matching the ETIMS 2027 standard.
 * Format: ETIMS27|REG|<registrationId>|<checksum>
 */

export function generateChecksum(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) + input.charCodeAt(i);
    hash = hash & 0xFFFFFF;
  }
  return hash.toString(16).toUpperCase().padStart(6, '0').slice(-6);
}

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
    return { isValidFormat: false, error: 'QR Code checksum validation failed. Counterfeit pass suspected.' };
  }

  return {
    isValidFormat: true,
    registrationId: regId
  };
}
