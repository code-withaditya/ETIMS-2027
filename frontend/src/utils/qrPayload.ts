/**
 * QR Payload generator and validator for ETIMS 2027 Delegate Passes.
 * Format: ETIMS27|REG|<registrationId>|<theme>|<versionTimestamp>|<checksum>
 */

export function generateChecksum(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i++) {
    hash = ((hash << 5) + hash) + input.charCodeAt(i);
    hash = hash & 0xFFFFFF; // 24-bit integer
  }
  return hash.toString(16).toUpperCase().padStart(6, '0').slice(-6);
}

export function createQrPassPayload(registrationId: string, theme: string = 'navy', versionTimestamp: string = 'v1'): string {
  const base = `ETIMS27|REG|${registrationId.trim()}|${theme}|${versionTimestamp}`;
  const checksum = generateChecksum(base);
  return `${base}|${checksum}`;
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

  // Backward compatibility: If it's a legacy plain registration ID (e.g. REG-ETIMS27-8492)
  if (trimmed.startsWith('REG-') || /^REG-[A-Z0-9\-]+$/i.test(trimmed)) {
    return {
      isValidFormat: true,
      registrationId: trimmed,
      theme: 'navy',
      isLegacy: true
    };
  }

  const parts = trimmed.split('|');
  
  // Legacy 4-part format: ETIMS27|REG|<regId>|<checksum>
  if (parts.length === 4) {
    const [prefix, type, regId, checksum] = parts;
    if (prefix === 'ETIMS27' && type === 'REG') {
      const expectedBase = `ETIMS27|REG|${regId}`;
      if (checksum === generateChecksum(expectedBase)) {
        return {
          isValidFormat: true,
          registrationId: regId,
          theme: 'navy',
          isLegacy: true
        };
      }
    }
  }

  // Current 6-part format: ETIMS27|REG|<regId>|<theme>|<versionTimestamp>|<checksum>
  if (parts.length === 6) {
    const [prefix, type, regId, theme, versionTimestamp, checksum] = parts;
    if (prefix === 'ETIMS27' && type === 'REG') {
      const expectedBase = `ETIMS27|REG|${regId}|${theme}|${versionTimestamp}`;
      if (checksum === generateChecksum(expectedBase)) {
        return {
          isValidFormat: true,
          registrationId: regId,
          theme,
          isLegacy: false
        };
      }
    }
  }

  // Fallback scan: if raw contains a registration ID anywhere
  const regIdMatch = trimmed.match(/REG-ETIMS27-[0-9]+/i);
  if (regIdMatch) {
    return {
      isValidFormat: true,
      registrationId: regIdMatch[0],
      theme: 'navy',
      isLegacy: true
    };
  }

  return { isValidFormat: false, error: 'Unrecognized conference QR signature or malformed pass.' };
}
