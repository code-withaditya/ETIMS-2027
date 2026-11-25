/**
 * Unique Identifier Generators for ETIMS 2027.
 */

export function generatePaperId(trackId: string): string {
  const cleanTrack = trackId.toUpperCase().replace(/[^T0-9]/g, '') || 'T1';
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `ETIMS27-${cleanTrack}-${randomNum}`;
}

export function generateRegistrationId(): string {
  const randomNum = Math.floor(1000 + Math.random() * 9000);
  return `REG-ETIMS27-${randomNum}`;
}

export function generateAuditId(): string {
  return `AUD-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6).toUpperCase()}`;
}

export function generateAnnouncementId(): string {
  return `ann-${Date.now().toString(36)}`;
}
