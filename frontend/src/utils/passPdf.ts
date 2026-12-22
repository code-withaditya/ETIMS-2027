import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { createQrPassPayload } from './qrPayload';
import { downloadBlobSafely } from './downloadBlob';
import { getInitials } from './imageCompress';

export interface PassPdfInput {
  registrationId: string;
  participantName: string;
  participantCode?: string;
  email?: string;
  mobile?: string;
  categoryLabel: string;
  institution: string;
  receiptNumber?: string;
  paidAt?: string;
  amountInr?: number;
  passTheme?: 'navy' | 'crest' | 'minimal';
  foodIncluded?: boolean;
  mealPreference?: string;
  photoUrl?: string;
}

async function resolvePortraitJpeg(src?: string): Promise<string | null> {
  if (!src) return null;
  try {
    if (src.startsWith('data:image/jpeg') || src.startsWith('data:image/jpg')) return src;
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.crossOrigin = 'anonymous';
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('Image load failed'));
      i.src = src;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 240;
    canvas.height = 240;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, 240, 240);
    const scale = Math.max(240 / img.width, 240 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (240 - dw) / 2, Math.min(0, (240 - dh) * 0.2), dw, dh);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return null;
  }
}

/**
 * Generates and downloads an official ETIMS 2027 Verified Pass PDF with embedded QR code.
 * Uses pure vector rendering + PNG QR data URL for instant cross-device reliability.
 */
export async function generateAndDownloadPassPdf(input: PassPdfInput): Promise<void> {
  const theme = input.passTheme || 'navy';
  const payload = createQrPassPayload(input.registrationId, theme, 'v1');
  const qrDataUrl = await QRCode.toDataURL(payload, {
    width: 420,
    margin: 2,
    errorCorrectionLevel: 'H',
    color: {
      dark: theme === 'navy' ? '#0B1F3A' : theme === 'crest' ? '#1E293B' : '#0F172A',
      light: '#FFFFFF',
    },
  });

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  // Soft blush page frame background
  doc.setFillColor(251, 239, 242);
  doc.rect(12, 14, pageWidth - 24, 152, 'F');

  // Outer card border
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(190, 24, 93);
  doc.setLineWidth(0.7);
  doc.roundedRect(16, 18, pageWidth - 32, 144, 4, 4, 'FD');

  // Header gradient-style burgundy band
  doc.setFillColor(122, 31, 61);
  doc.roundedRect(16, 18, pageWidth - 32, 30, 4, 4, 'F');
  doc.rect(16, 40, pageWidth - 32, 8, 'F');

  // Header text
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.text('ETIMS 2027 - VERIFIED PARTICIPANT PASS', 24, 30);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(252, 231, 240);
  doc.text('1st National Conference | 23-24 July 2027 (Dates Tentative) | NSIT Bihta, Patna', 24, 37);

  // Verified Status Pill
  doc.setFillColor(180, 83, 9);
  doc.roundedRect(24, 40.5, 42, 5.5, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('VERIFIED ENTRY PASS', 26.5, 44.3);

  // Gold accent line
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.5);
  doc.line(16, 48.2, pageWidth - 16, 48.2);

  // QR Box (left)
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.6);
  doc.roundedRect(24, 56, 54, 54, 3, 3, 'FD');
  doc.addImage(qrDataUrl, 'PNG', 27, 59, 48, 48);

  doc.setTextColor(107, 91, 98);
  doc.setFont('courier', 'bold');
  doc.setFontSize(8);
  doc.text(`PASS: ${input.registrationId}`, 51, 116, { align: 'center' });

  // Visual Food Icon Badge below QR box
  const hasFood = input.foodIncluded !== false;
  doc.setFillColor(hasFood ? 236 : 254, hasFood ? 253 : 242, hasFood ? 245 : 242);
  doc.setDrawColor(hasFood ? 16 : 239, hasFood ? 185 : 68, hasFood ? 129 : 68);
  doc.setLineWidth(0.4);
  doc.roundedRect(24, 120, 54, 13, 2, 2, 'FD');
  doc.setFillColor(hasFood ? 16 : 239, hasFood ? 185 : 68, hasFood ? 129 : 68);
  doc.circle(31, 126.5, 3, 'F');
  doc.setFillColor(255, 255, 255);
  doc.circle(31, 126.5, 1.3, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(hasFood ? 6 : 153, hasFood ? 95 : 27, hasFood ? 70 : 27);
  doc.text(hasFood ? 'FOOD PASS: YES' : 'FOOD PASS: NO', 36, 125.5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text(
    hasFood ? String(input.mealPreference && input.mealPreference !== 'no_meal' ? input.mealPreference : 'Vegetarian').slice(0, 22) : 'Opted Out',
    36,
    130
  );

  // Participant Details + Optional Portrait Photo (right column)
  const colX = 86;
  const photoBoxSize = 24;
  const photoBoxX = pageWidth - 22 - photoBoxSize;
  const photoBoxY = 56;
  const maxW = photoBoxX - colX - 5;

  const portraitJpeg = await resolvePortraitJpeg(input.photoUrl);
  doc.setFillColor(252, 231, 240);
  doc.setDrawColor(180, 83, 9);
  doc.setLineWidth(0.5);
  doc.roundedRect(photoBoxX, photoBoxY, photoBoxSize, photoBoxSize, 2.5, 2.5, 'FD');
  if (portraitJpeg) {
    doc.addImage(portraitJpeg, 'JPEG', photoBoxX + 0.6, photoBoxY + 0.6, photoBoxSize - 1.2, photoBoxSize - 1.2);
  } else {
    doc.setTextColor(122, 31, 61);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(getInitials(input.participantName), photoBoxX + photoBoxSize / 2, photoBoxY + photoBoxSize / 2 + 1.8, { align: 'center' });
  }

  doc.setTextColor(180, 83, 9);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('PARTICIPANT NAME', colX, 60);

  doc.setTextColor(31, 26, 28);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  const nameLines = doc.splitTextToSize(input.participantName || 'Participant', maxW);
  doc.text(nameLines, colX, 66.5);

  const afterNameY = Math.max(66.5 + nameLines.length * 5.8, photoBoxY + photoBoxSize + 1);

  const rows: Array<[string, string]> = [
    ['PARTICIPANT ID', input.participantCode || input.registrationId],
    ['REGISTRATION CATEGORY', input.categoryLabel || 'Participant'],
    ['INSTITUTION / AFFILIATION', input.institution || 'NSIT Bihta'],
    ['RECEIPT NUMBER', input.receiptNumber || 'VERIFIED'],
    ['FEE STATUS', `VERIFIED${input.amountInr ? ` (INR ${input.amountInr.toLocaleString('en-IN')})` : ''}`],
    [
      'CONFERENCE FOOD',
      input.foodIncluded === false
        ? 'NO (OPTED OUT)'
        : `YES (${input.mealPreference && input.mealPreference !== 'no_meal' ? input.mealPreference : 'Vegetarian'})`,
    ],
    ['REGISTERED EMAIL', input.email || 'N/A'],
  ];

  let curY = afterNameY + 4;
  rows.forEach(([label, val]) => {
    doc.setTextColor(107, 91, 98);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7);
    doc.text(label, colX, curY);

    doc.setTextColor(31, 26, 28);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    const valLines = doc.splitTextToSize(String(val || 'N/A'), maxW);
    doc.text(valLines, colX, curY + 4.2);
    curY += 4.2 + valLines.length * 4.5 + 2.5;
  });

  // Footer Instructions inside pass
  doc.setDrawColor(231, 213, 220);
  doc.setLineWidth(0.4);
  doc.line(24, 142, pageWidth - 24, 142);

  doc.setTextColor(122, 31, 61);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('CHECK-IN & ENTRY INSTRUCTIONS', 24, 148.5);

  doc.setTextColor(107, 91, 98);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.text(
    'Present this digital or printed QR Pass at the NSIT Bihta Conference Registration Desk (23-24 July 2027). Keep a valid photo ID ready.',
    24,
    154,
    { maxWidth: pageWidth - 48 }
  );

  // Bottom notice
  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8);
  doc.text(
    'Official Conference Pass generated by ETIMS 2027 Portal | Netaji Subhas Institute of Technology (NSIT), Bihta, Patna | etims2027@nsiterp.in',
    pageWidth / 2,
    176,
    { align: 'center' }
  );

  const blob = doc.output('blob');
  const safeId = (input.registrationId || 'PASS').replace(/[^a-zA-Z0-9_-]/g, '_');
  downloadBlobSafely(blob, `ETIMS2027_Pass_${safeId}.pdf`);
}
