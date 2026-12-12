import { Response } from 'express';
import { pool as db } from '../db/databasePg';
import { AuthRequest } from '../middleware/auth.middleware';

/**
 * Helper function to format timestamp unambiguously in IST, e.g. "11 Dec 2026, 01:41 AM IST"
 */
export function formatIstDate(isoString?: string | null): string {
  if (!isoString) return 'N/A';
  const d = new Date(isoString);
  if (isNaN(d.getTime())) return String(isoString);
  try {
    return d.toLocaleString('en-IN', {
      timeZone: 'Asia/Kolkata',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }) + ' IST';
  } catch {
    return d.toUTCString();
  }
}

/**
 * Generate PDF Buffer for Payment Receipt using PDFKit (serverless safe, no native chromium/puppeteer).
 */
export async function generateReceiptPdfBuffer(registrationId: string, preloadedReg?: any): Promise<Buffer> {
  // Lazy load PDFKit inside the function to prevent top-level module load ERR_REQUIRE_ESM on serverless cold starts
  const PDFDocument = (await import('pdfkit')).default;
  let reg = preloadedReg;
  if (!reg) {
    const regRes = await db.query(
      `SELECT r.*, u.email as user_email, u.name as user_name,
              dp.full_name as profile_name, dp.email as profile_email,
              dp.mobile as profile_mobile, dp.institution as profile_institution
       FROM registrations_visible r
       LEFT JOIN users u ON r.delegate_id = u.id
       LEFT JOIN delegate_profiles dp ON r.delegate_id = dp.delegate_id
       WHERE r.id = $1`,
      [registrationId]
    );
    reg = regRes.rows[0];
  }
  if (!reg) {
    throw new Error('Registration record not found or hidden.');
  }

  if (String(reg.payment_status).toUpperCase() !== 'VERIFIED' && String(reg.payment_status).toUpperCase() !== 'PAID' && String(reg.payment_status).toUpperCase() !== 'SUCCESS') {
    throw new Error('Payment not verified yet.');
  }

  const delegateName = reg.profile_name || reg.user_name || 'Participant';
  const delegateEmail = reg.user_email || reg.profile_email || 'N/A';
  const delegateMobile = reg.profile_mobile || 'N/A';
  const institution = reg.profile_institution || 'NSIT Bihta';
  const receiptNumber = reg.receipt_number || `INV-ETIMS-2027-${reg.id.replace(/[^0-9]/g, '')}`;
  const receiptDate = formatIstDate(reg.paid_at || reg.receipt_issued_at || reg.updated_at || reg.created_at);
  const categoryLabel = reg.category_name || 'Participant Registration';
  const slabLabel = reg.is_early_bird ? 'Early Bird Registration' : 'Regular Registration';
  const baseFee = Number(reg.base_fee) || Number(reg.amount_paid) || 0;
  const convenienceFee = 0; // Sponsored / zero processing fee for direct transfer / UPI
  const totalPaid = Number(reg.amount_paid) || baseFee;
  const paymentMode = String(reg.payment_mode || 'Bank Transfer / UPI').toUpperCase();
  const transactionId = reg.bank_ref_no || reg.phonepe_txn_id || 'N/A';
  const verifiedOn = formatIstDate(reg.paid_at || reg.updated_at);
  const verifiedBy = reg.verified_by || 'Finance Committee';

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      // Color palette constants
      const navy = '#0B1F3A';
      const burgundy = '#7A1F3D';
      const muted = '#64748b';
      const border = '#cbd5e1';
      const lightBg = '#f8fafc';

      // --- Header ---
      doc
        .fillColor(burgundy)
        .fontSize(18)
        .font('Helvetica-Bold')
        .text('ETIMS 2027 — Official Payment Receipt', 50, 50, { align: 'left' });

      doc
        .fillColor(navy)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Netaji Subhas Institute of Technology (NSIT), Bihta', 50, 75);

      doc
        .fillColor(muted)
        .fontSize(9)
        .font('Helvetica')
        .text('Amhara, Bihta, Patna, Bihar — 801106 | Email: etims2027@nsiterp.in | Phone: +91 83402 58426', 50, 92);

      doc
        .strokeColor(border)
        .lineWidth(1)
        .moveTo(50, 112)
        .lineTo(545, 112)
        .stroke();

      // --- Receipt Meta Box ---
      doc
        .rect(50, 125, 495, 65)
        .fill(lightBg);

      doc
        .fillColor(navy)
        .fontSize(10)
        .font('Helvetica-Bold')
        .text('Receipt No:', 65, 138)
        .font('Helvetica')
        .text(receiptNumber, 145, 138);

      doc
        .font('Helvetica-Bold')
        .text('Receipt Date:', 65, 158)
        .font('Helvetica')
        .text(receiptDate, 145, 158);

      doc
        .font('Helvetica-Bold')
        .text('Pass / Reg ID:', 330, 138)
        .font('Helvetica')
        .text(reg.id, 410, 138);

      doc
        .font('Helvetica-Bold')
        .text('Payment Status:', 330, 158)
        .fillColor('#16a34a')
        .font('Helvetica-Bold')
        .text('VERIFIED', 410, 158);

      // --- Participant Details ---
      doc
        .fillColor(navy)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Participant & Institutional Details', 50, 210);

      doc.fontSize(10).font('Helvetica');
      const startY = 230;
      const rowH = 18;

      const details = [
        ['Participant Name:', delegateName],
        ['Registered Email:', delegateEmail],
        ['Mobile Number:', delegateMobile],
        ['Institution / Affiliation:', institution],
        ['Fee Category:', `${categoryLabel} (${slabLabel})`],
      ];

      details.forEach(([label, val], idx) => {
        const y = startY + idx * rowH;
        doc.fillColor(muted).font('Helvetica-Bold').text(label, 50, y, { width: 150 });
        doc.fillColor(navy).font('Helvetica').text(val, 205, y, { width: 340 });
      });

      // --- Fee Table ---
      const tableTop = 330;
      doc
        .fillColor(navy)
        .fontSize(12)
        .font('Helvetica-Bold')
        .text('Fee Breakdown & Payment Particulars', 50, tableTop);

      // Table Header
      doc
        .rect(50, tableTop + 20, 495, 24)
        .fill(navy);

      doc
        .fillColor('#ffffff')
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .text('Particulars / Description', 60, tableTop + 27, { width: 320 })
        .text('Amount (INR)', 400, tableTop + 27, { width: 135, align: 'right' });

      // Table Rows
      const rowY = tableTop + 50;
      doc
        .fillColor(navy)
        .fontSize(10)
        .font('Helvetica')
        .text(`Conference Registration Fee — ${categoryLabel}`, 60, rowY, { width: 320 })
        .text(`Rs. ${baseFee.toLocaleString('en-IN')}`, 400, rowY, { width: 135, align: 'right' });

      doc
        .text('Processing / Convenience Fee (Direct Bank / UPI)', 60, rowY + 22, { width: 320 })
        .text(`Rs. ${convenienceFee.toLocaleString('en-IN')}`, 400, rowY + 22, { width: 135, align: 'right' });

      doc
        .strokeColor(border)
        .lineWidth(0.75)
        .moveTo(50, rowY + 44)
        .lineTo(545, rowY + 44)
        .stroke();

      // Total Row
      doc
        .font('Helvetica-Bold')
        .fontSize(11)
        .fillColor(burgundy)
        .text('Total Amount Paid', 60, rowY + 54, { width: 320 })
        .text(`Rs. ${totalPaid.toLocaleString('en-IN')}`, 400, rowY + 54, { width: 135, align: 'right' });

      // --- Payment Meta Section ---
      const metaY = rowY + 95;
      doc
        .rect(50, metaY, 495, 55)
        .fill(lightBg);

      doc
        .fillColor(navy)
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .text('Payment Mode:', 65, metaY + 12)
        .font('Helvetica')
        .text(paymentMode, 155, metaY + 12);

      doc
        .font('Helvetica-Bold')
        .text('Transaction / UTR:', 65, metaY + 32)
        .font('Helvetica')
        .text(transactionId, 155, metaY + 32);

      doc
        .font('Helvetica-Bold')
        .text('Verified On:', 330, metaY + 12)
        .font('Helvetica')
        .text(verifiedOn, 410, metaY + 12);

      doc
        .font('Helvetica-Bold')
        .text('Verified By:', 330, metaY + 32)
        .font('Helvetica')
        .text(verifiedBy, 410, metaY + 32);

      // --- Event & Footer Info ---
      const footerY = metaY + 75;
      doc
        .fillColor(muted)
        .fontSize(8.5)
        .font('Helvetica')
        .text(
          'Event: 1st National Conference on Emerging Technologies, Innovation and Multidisciplinary Studies (ETIMS 2027), 23–24 July 2027 (dates tentative), NSIT Bihta, Patna.',
          50,
          footerY,
          { width: 495, align: 'center' }
        );

      doc
        .text(
          'Contact: etims2027@nsiterp.in | +91 83402 58426',
          50,
          footerY + 20,
          { width: 495, align: 'center' }
        );

      doc
        .font('Helvetica-Bold')
        .fillColor(burgundy)
        .text(
          'This is a computer-generated receipt and does not require a signature.',
          50,
          footerY + 45,
          { width: 495, align: 'center' }
        );

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
