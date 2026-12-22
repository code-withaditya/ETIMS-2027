import { jsPDF } from 'jspdf';
import QRCode from 'qrcode';
import { createQrPassPayload } from './qrPayload';
import { downloadBlobSafely } from './downloadBlob';
import { getInitials } from './imageCompress';

export type IdCardKind = 'participant' | 'volunteer' | 'faculty';

export interface UnifiedIdCardData {
  id: string;
  kind: IdCardKind;
  name: string;
  badgeText: string; // e.g., "VERIFIED PARTICIPANT", "STUDENT CORPS", "FACULTY / ORGANISER"
  subtitle: string; // Category, Course/Branch, or Designation
  institution: string;
  codeLabel: string; // e.g., "Participant ID", "Volunteer Ref", "Faculty ID"
  codeValue: string;
  extraLines: Array<{ label: string; value: string }>;
  photoUrl?: string;
  qrSourceId?: string; // If set, generates scannable ETIMS QR payload
  foodIncluded?: boolean; // Defaults to true for participants; false if opted out
  mealPreference?: string;
}

async function resolveImageAsJpegDataUrl(src?: string): Promise<string | null> {
  if (!src) return null;
  try {
    if (src.startsWith('data:image/jpeg') || src.startsWith('data:image/jpg')) {
      return src;
    }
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
    // Cover fit keeping top centered
    const scale = Math.max(240 / img.width, 240 / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    const dx = (240 - dw) / 2;
    const dy = Math.min(0, (240 - dh) * 0.2);
    ctx.drawImage(img, dx, dy, dw, dh);
    return canvas.toDataURL('image/jpeg', 0.85);
  } catch {
    return null;
  }
}

function getHeaderColors(kind: IdCardKind): { band: [number, number, number]; accent: [number, number, number]; pill: [number, number, number] } {
  if (kind === 'volunteer') {
    return { band: [122, 31, 61], accent: [217, 119, 6], pill: [190, 24, 93] };
  }
  if (kind === 'faculty') {
    return { band: [15, 23, 42], accent: [180, 83, 9], pill: [122, 31, 61] };
  }
  return { band: [122, 31, 61], accent: [180, 83, 9], pill: [22, 163, 74] };
}

async function drawSingleIdCard(
  doc: jsPDF,
  card: UnifiedIdCardData,
  x: number,
  y: number,
  w: number,
  h: number
): Promise<void> {
  const palette = getHeaderColors(card.kind);

  // Outer card background & border
  doc.setFillColor(255, 252, 247);
  doc.setDrawColor(palette.band[0], palette.band[1], palette.band[2]);
  doc.setLineWidth(0.5);
  doc.roundedRect(x, y, w, h, 3, 3, 'FD');

  // Top header band
  const headerH = 21;
  doc.setFillColor(palette.band[0], palette.band[1], palette.band[2]);
  doc.roundedRect(x, y, w, headerH, 3, 3, 'F');
  doc.rect(x, y + headerH - 4, w, 4, 'F');

  // Gold divider under header
  doc.setDrawColor(palette.accent[0], palette.accent[1], palette.accent[2]);
  doc.setLineWidth(0.6);
  doc.line(x, y + headerH, x + w, y + headerH);

  // Conference Header Title
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.text('ETIMS 2027', x + 5, y + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.setTextColor(253, 230, 138);
  doc.text('1st National Conference • NSIT Bihta, Patna', x + 5, y + 13);
  doc.text('23–24 July 2027 (Dates Tentative)', x + 5, y + 17.2);

  // Role pill top-right
  doc.setFillColor(palette.pill[0], palette.pill[1], palette.pill[2]);
  doc.roundedRect(x + w - 33, y + 5, 28, 5.5, 1.5, 1.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(5.8);
  doc.text(card.badgeText.slice(0, 20), x + w - 19, y + 8.7, { align: 'center' });

  // Portrait Photo or Initials Avatar (top-center-left)
  const photoSize = 24;
  const photoX = x + 6;
  const photoY = y + headerH + 5;

  const jpegPhoto = await resolveImageAsJpegDataUrl(card.photoUrl);
  doc.setFillColor(252, 231, 240);
  doc.setDrawColor(palette.accent[0], palette.accent[1], palette.accent[2]);
  doc.setLineWidth(0.5);
  doc.roundedRect(photoX, photoY, photoSize, photoSize, 2.5, 2.5, 'FD');

  if (jpegPhoto) {
    doc.addImage(jpegPhoto, 'JPEG', photoX + 0.5, photoY + 0.5, photoSize - 1, photoSize - 1);
  } else {
    doc.setTextColor(palette.band[0], palette.band[1], palette.band[2]);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(getInitials(card.name), photoX + photoSize / 2, photoY + photoSize / 2 + 2, { align: 'center' });
  }

  // Name, Subtitle, Institution to the right of photo
  const infoX = photoX + photoSize + 4;
  const infoMaxW = w - (infoX - x) - 5;

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  const nameLines = doc.splitTextToSize(card.name, infoMaxW);
  doc.text(nameLines.slice(0, 2), infoX, photoY + 5);

  let curY = photoY + 5 + Math.min(2, nameLines.length) * 4.5;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(palette.band[0], palette.band[1], palette.band[2]);
  const subLines = doc.splitTextToSize(card.subtitle || '', infoMaxW);
  doc.text(subLines.slice(0, 2), infoX, curY);

  curY += Math.min(2, subLines.length) * 3.8 + 0.5;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(71, 85, 105);
  const instLines = doc.splitTextToSize(card.institution || 'NSIT Bihta', infoMaxW);
  doc.text(instLines.slice(0, 2), infoX, curY);

  // Details block below photo
  const boxY = photoY + photoSize + 5;
  const hasQr = Boolean(card.qrSourceId);
  const detailsW = hasQr ? w - 34 : w - 10;

  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.3);
  doc.roundedRect(x + 5, boxY, detailsW, 34, 2, 2, 'FD');

  let rowY = boxY + 5.5;
  doc.setFontSize(7.2);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text(`${card.codeLabel}:`, x + 7.5, rowY);
  doc.setTextColor(15, 23, 42);
  doc.text(String(card.codeValue).slice(0, 24), x + 7.5 + detailsW - 5, rowY, { align: 'right' });

  for (const item of card.extraLines.slice(0, 4)) {
    rowY += 6.2;
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(100, 116, 139);
    doc.text(`${item.label}:`, x + 7.5, rowY);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(15, 23, 42);
    const valStr = String(item.value || '—');
    doc.text(valStr.slice(0, 26), x + 7.5 + detailsW - 5, rowY, { align: 'right' });
  }

  // Optional QR Code on bottom-right
  if (hasQr && card.qrSourceId) {
    const payload = createQrPassPayload(card.qrSourceId, 'navy', 'v1');
    const qrDataUrl = await QRCode.toDataURL(payload, { width: 220, margin: 1, errorCorrectionLevel: 'M' });
    const qrX = x + w - 27;
    const qrY = boxY + 2;
    doc.setFillColor(255, 255, 255);
    doc.setDrawColor(203, 213, 225);
    doc.roundedRect(qrX, qrY, 22, 22, 1.5, 1.5, 'FD');
    doc.addImage(qrDataUrl, 'PNG', qrX + 1, qrY + 1, 20, 20);
    doc.setFontSize(5.5);
    doc.setTextColor(71, 85, 105);
    doc.text('SCAN GATE PASS', qrX + 11, qrY + 26, { align: 'center' });
  }

  // Visual Food / Meal Verification Badge (works independently without QR scanner)
  if (card.foodIncluded !== undefined) {
    const mealBarY = boxY + 36;
    const hasMeal = card.foodIncluded !== false;
    if (hasMeal) {
      doc.setFillColor(236, 253, 245);
      doc.setDrawColor(16, 185, 129);
    } else {
      doc.setFillColor(254, 242, 242);
      doc.setDrawColor(239, 68, 68);
    }
    doc.setLineWidth(0.35);
    doc.roundedRect(x + 5, mealBarY, w - 10, 8.5, 1.8, 1.8, 'FD');

    // Simple Plate + Utensils Vector Icon
    const ix = x + 9.5;
    const iy = mealBarY + 4.2;
    if (hasMeal) {
      doc.setFillColor(16, 185, 129);
      doc.setDrawColor(5, 150, 105);
    } else {
      doc.setFillColor(239, 68, 68);
      doc.setDrawColor(220, 38, 38);
    }
    doc.circle(ix, iy, 2.3, 'FD');
    doc.setFillColor(255, 255, 255);
    doc.circle(ix, iy, 1.1, 'F');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(7.2);
    if (hasMeal) {
      doc.setTextColor(6, 95, 70);
      const prefText = card.mealPreference && card.mealPreference !== 'no_meal' ? ` • ${card.mealPreference}` : '';
      doc.text(`FOOD PASS: YES${prefText}`.slice(0, 40), x + 14.5, mealBarY + 5.4);
      doc.setTextColor(5, 150, 105);
      doc.text('ALLOW', x + w - 8, mealBarY + 5.4, { align: 'right' });
    } else {
      doc.setTextColor(153, 27, 27);
      doc.text('FOOD PASS: NO (OPTED OUT)', x + 14.5, mealBarY + 5.4);
      doc.setTextColor(220, 38, 38);
      doc.text('NO MEAL', x + w - 8, mealBarY + 5.4, { align: 'right' });
    }
  }

  // Footer strip
  const footY = y + h - 9;
  doc.setDrawColor(226, 232, 240);
  doc.line(x + 4, footY - 2, x + w - 4, footY - 2);
  doc.setFontSize(6.5);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(122, 31, 61);
  doc.text('NSIT Amhara, Bihta, Patna – 801106', x + 5, footY + 2);
  doc.setTextColor(22, 163, 74);
  doc.text('OFFICIAL ETIMS 2027 ID', x + w - 5, footY + 2, { align: 'right' });
}

/**
 * Generates and downloads a multi-up A4 PDF (4 ID cards per page, 2x2 grid)
 * or a single card PDF.
 */
export async function downloadIdCardsPdf(cards: UnifiedIdCardData[], filename: string): Promise<void> {
  if (!cards || cards.length === 0) {
    throw new Error('No ID cards selected for PDF generation.');
  }

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const marginX = 12;
  const marginY = 14;
  const gapX = 8;
  const gapY = 10;
  const cardW = 89;
  const cardH = 128;

  for (let i = 0; i < cards.length; i++) {
    const posOnPage = i % 4;
    if (i > 0 && posOnPage === 0) {
      doc.addPage();
    }
    const col = posOnPage % 2;
    const row = Math.floor(posOnPage / 2);
    const x = marginX + col * (cardW + gapX);
    const y = marginY + row * (cardH + gapY);
    await drawSingleIdCard(doc, cards[i], x, y, cardW, cardH);
  }

  const blob = doc.output('blob');
  downloadBlobSafely(blob, filename);
}
