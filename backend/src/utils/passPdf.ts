import QRCode from 'qrcode';
import { pool as db } from '../db/databasePg';

function decodeDataUrlImage(dataUrl?: string): Buffer | null {
  if (!dataUrl || typeof dataUrl !== 'string') return null;
  const match = dataUrl.match(/^data:image\/(png|jpeg|jpg);base64,(.+)$/i);
  if (!match) return null;
  try {
    return Buffer.from(match[2], 'base64');
  } catch {
    return null;
  }
}

/**
 * Generates an Official ETIMS 2027 Participant QR Pass PDF (with Portrait Photo/Initials & Food Pass indicator).
 */
export async function generatePassPdfBuffer(registrationId: string): Promise<Buffer> {
  const PDFDocument = (await import('pdfkit')).default;
  const regRes = await db.query(
    `SELECT r.*, u.email as user_email, u.name as user_name,
            dp.full_name as profile_name, dp.email as profile_email,
            dp.institution as profile_institution, dp.participant_code,
            dp.dietary_preference, dp.profile_json
     FROM registrations_visible r
     LEFT JOIN users u ON r.delegate_id = u.id
     LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
     WHERE r.id = $1`,
    [registrationId]
  );
  const reg = regRes.rows[0];
  if (!reg) {
    throw new Error('Registration record not found.');
  }

  let parsedProfile: Record<string, any> = {};
  if (reg.profile_json) {
    try {
      parsedProfile = JSON.parse(reg.profile_json);
    } catch {
      parsedProfile = {};
    }
  }

  const participantName = reg.profile_name || parsedProfile.fullName || reg.user_name || 'Participant';
  const participantCode = reg.participant_code || parsedProfile.participantCode || reg.id;
  const institution = reg.profile_institution || parsedProfile.institution || 'NSIT Bihta, Patna';
  const category = reg.category_name || parsedProfile.delegateType || 'Participant';
  const email = reg.profile_email || reg.user_email || '';
  const photoBuffer = decodeDataUrlImage(parsedProfile.photoUrl);

  const foodIncluded =
    parsedProfile.mealNeeded !== false &&
    String(parsedProfile.mealPreference || reg.dietary_preference || '').toLowerCase() !== 'no_meal';
  const mealPref =
    parsedProfile.mealPreference && String(parsedProfile.mealPreference).toLowerCase() !== 'no_meal'
      ? parsedProfile.mealPreference
      : reg.dietary_preference && String(reg.dietary_preference).toLowerCase() !== 'no_meal'
      ? reg.dietary_preference
      : 'Vegetarian';

  const qrContent = reg.qr_payload || `ETIMS27|REG|${reg.id}|navy|v1|verified`;
  const qrBuffer = await QRCode.toBuffer(qrContent, {
    errorCorrectionLevel: 'H',
    margin: 2,
    width: 240,
    color: { dark: '#0B1F3A', light: '#FFFFFF' },
  });

  return new Promise<Buffer>((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks: Buffer[] = [];
      doc.on('data', (c: Buffer) => chunks.push(c));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err: any) => reject(err));

      // Outer Frame
      doc.rect(36, 40, 523, 390).fillAndStroke('#FFFDF9', '#BE185D');

      // Burgundy Header Band
      doc.rect(36, 40, 523, 66).fill('#7A1F3D');
      doc.rect(36, 104, 523, 3).fill('#B45309');

      doc.fillColor('#FFFFFF').fontSize(17).font('Helvetica-Bold').text('ETIMS 2027 — OFFICIAL PARTICIPANT PASS', 54, 56);
      doc.fillColor('#FCE7F0').fontSize(9.5).font('Helvetica').text('1st National Conference • 23–24 July 2027 • NSIT Bihta, Patna', 54, 80);

      // Verified Pill top right
      doc.roundedRect(438, 56, 102, 22, 4).fill('#B45309');
      doc.fillColor('#FFFFFF').fontSize(8.5).font('Helvetica-Bold').text('VERIFIED PASS', 438, 63, { width: 102, align: 'center' });

      // Photo / Initials Avatar top left under header
      const photoX = 56;
      const photoY = 124;
      doc.roundedRect(photoX, photoY, 82, 82, 8).fillAndStroke('#FCE7F0', '#B45309');
      if (photoBuffer) {
        try {
          doc.image(photoBuffer, photoX + 2, photoY + 2, { fit: [78, 78], align: 'center', valign: 'center' });
        } catch {
          const initials = participantName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'P';
          doc.fillColor('#7A1F3D').fontSize(24).font('Helvetica-Bold').text(initials, photoX, photoY + 28, { width: 82, align: 'center' });
        }
      } else {
        const initials = participantName.split(' ').map((n: string) => n[0]).join('').slice(0, 2).toUpperCase() || 'P';
        doc.fillColor('#7A1F3D').fontSize(24).font('Helvetica-Bold').text(initials, photoX, photoY + 28, { width: 82, align: 'center' });
      }

      // Participant Name & Meta
      const infoX = 154;
      doc.fillColor('#B45309').fontSize(8).font('Helvetica-Bold').text('PARTICIPANT NAME', infoX, 126);
      doc.fillColor('#1F1A1C').fontSize(15).font('Helvetica-Bold').text(participantName, infoX, 138, { width: 250 });

      doc.fillColor('#64748B').fontSize(8.5).font('Helvetica-Bold').text(`ID: ${participantCode}`, infoX, 166);
      doc.fillColor('#7A1F3D').fontSize(9.5).font('Helvetica-Bold').text(String(category), infoX, 180, { width: 250 });
      doc.fillColor('#334155').fontSize(9).font('Helvetica').text(institution, infoX, 194, { width: 250 });

      // QR Box on Right
      const qrX = 418;
      const qrY = 122;
      doc.roundedRect(qrX, qrY, 122, 122, 6).fillAndStroke('#FFFFFF', '#B45309');
      doc.image(qrBuffer, qrX + 7, qrY + 7, { width: 108, height: 108 });
      doc.fillColor('#475569').fontSize(7.5).font('Helvetica-Bold').text(`PASS: ${reg.id}`, qrX, qrY + 128, { width: 122, align: 'center' });

      // Details grid below photo
      doc.fillColor('#64748B').fontSize(8).font('Helvetica-Bold').text('RECEIPT NUMBER:', 56, 224);
      doc.fillColor('#0F172A').fontSize(9).font('Helvetica-Bold').text(reg.receipt_number || 'ISSUED', 165, 224);

      doc.fillColor('#64748B').fontSize(8).font('Helvetica-Bold').text('FEE VERIFIED:', 56, 240);
      doc.fillColor('#065F46').fontSize(9).font('Helvetica-Bold').text(`INR ${Number(reg.amount_paid || 0).toLocaleString('en-IN')} (${reg.payment_mode || 'UPI'})`, 165, 240);

      doc.fillColor('#64748B').fontSize(8).font('Helvetica-Bold').text('EMAIL:', 56, 256);
      doc.fillColor('#0F172A').fontSize(9).font('Helvetica').text(email || 'N/A', 165, 256, { width: 240 });

      // Visual Food Pass Bar
      const foodY = 286;
      doc.roundedRect(56, foodY, 484, 34, 6).fillAndStroke(
        foodIncluded ? '#ECFDF5' : '#FEF2F2',
        foodIncluded ? '#10B981' : '#EF4444'
      );
      doc.fillColor(foodIncluded ? '#065F46' : '#991B1B').fontSize(10.5).font('Helvetica-Bold').text(
        foodIncluded ? `FOOD PASS: YES (${mealPref})` : 'FOOD PASS: NO (OPTED OUT)',
        72,
        foodY + 11
      );
      doc.fillColor(foodIncluded ? '#059669' : '#DC2626').fontSize(9).font('Helvetica-Bold').text(
        foodIncluded ? 'ALLOW' : 'NO MEAL',
        450,
        foodY + 12,
        { width: 75, align: 'right' }
      );

      // Instructions Footer
      doc.moveTo(56, 342).lineTo(540, 342).stroke('#E2E8F0');
      doc.fillColor('#7A1F3D').fontSize(8.5).font('Helvetica-Bold').text('CONFERENCE ENTRY INSTRUCTIONS', 56, 352);
      doc.fillColor('#475569').fontSize(8.2).font('Helvetica').text(
        'Please present this official QR Pass (digital or printed) along with a valid institutional/government photo ID at the NSIT Bihta registration desk on 23–24 July 2027.',
        56,
        366,
        { width: 484 }
      );

      doc.fillColor('#64748B').fontSize(7.5).text(
        'Official Computer-Generated Conference Pass • ETIMS 2027 • NSIT Bihta, Patna • etims2027@nsiterp.in',
        56,
        406,
        { width: 484, align: 'center' }
      );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
