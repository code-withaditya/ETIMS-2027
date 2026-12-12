import { Response } from 'express';
import QRCode from 'qrcode';
import { pool as db } from '../db/databasePg';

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
 * Convert number to words in Indian numbering system (INR)
 */
function numberToWordsInr(num: number): string {
  if (isNaN(num) || num <= 0) return 'Zero Rupees Only';
  const a = ['', 'One ', 'Two ', 'Three ', 'Four ', 'Five ', 'Six ', 'Seven ', 'Eight ', 'Nine ', 'Ten ', 'Eleven ', 'Twelve ', 'Thirteen ', 'Fourteen ', 'Fifteen ', 'Sixteen ', 'Seventeen ', 'Eighteen ', 'Nineteen '];
  const b = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

  function numToWords(n: number): string {
    if (n < 20) return a[n];
    const digit = n % 10;
    const ten = Math.floor(n / 10);
    return b[ten] + (digit ? ' ' + a[digit] : '');
  }

  let str = '';
  const crore = Math.floor(num / 10000000);
  num %= 10000000;
  if (crore) str += numToWords(crore) + 'Crore ';

  const lakh = Math.floor(num / 100000);
  num %= 100000;
  if (lakh) str += numToWords(lakh) + 'Lakh ';

  const thousand = Math.floor(num / 1000);
  num %= 1000;
  if (thousand) str += numToWords(thousand) + 'Thousand ';

  const hundred = Math.floor(num / 100);
  num %= 100;
  if (hundred) str += numToWords(hundred) + 'Hundred ';

  if (num) {
    if (str !== '') str += 'and ';
    str += numToWords(num);
  }

  return (str.trim() || 'Zero') + ' Rupees Only';
}

/**
 * Generate PDF Buffer for Official Formal A4 College Payment Receipt using PDFKit.
 */
export async function generateReceiptPdfBuffer(registrationId: string, preloadedReg?: any): Promise<Buffer> {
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
    throw new Error('Official fee receipt is available only for verified payments.');
  }

  // Ensure persistent receipt number exists
  let receiptNumber = reg.receipt_number;
  if (!receiptNumber || String(receiptNumber).startsWith('INV-')) {
    // Generate serial number if missing
    const seqRes = await db.query(
      `SELECT COUNT(*) as cnt FROM registrations WHERE receipt_number LIKE 'ETIMS27/REC/%'`
    );
    const nextSeq = Number(seqRes.rows[0]?.cnt || 0) + 1;
    receiptNumber = `ETIMS27/REC/${String(nextSeq).padStart(4, '0')}`;
    const issuedAt = reg.paid_at || reg.updated_at || new Date().toISOString();
    await db.query(
      `UPDATE registrations SET receipt_number = $1, receipt_issued_at = COALESCE(receipt_issued_at, $2) WHERE id = $3`,
      [receiptNumber, issuedAt, registrationId]
    );
  }

  const delegateName = reg.profile_name || reg.user_name || 'Participant';
  const delegateEmail = reg.user_email || reg.profile_email || 'N/A';
  const delegateMobile = reg.profile_mobile || reg.user_mobile || 'N/A';
  const institution = reg.profile_institution || 'NSIT Bihta';
  const receiptDate = formatIstDate(reg.receipt_issued_at || reg.paid_at || reg.updated_at || reg.created_at);
  const categoryLabel = reg.category_name || 'Participant Registration';
  const slabLabel = reg.is_early_bird ? 'Early Bird Registration' : 'Regular Registration';
  const baseFee = Number(reg.amount_paid) || Number(reg.base_fee) || 0;
  const convenienceFee = 0;
  const totalPaid = baseFee + convenienceFee;
  const amountInWords = numberToWordsInr(totalPaid);
  const paymentMode = String(reg.payment_mode || 'Bank Transfer / UPI').toUpperCase();
  const transactionId = reg.bank_ref_no || reg.phonepe_txn_id || 'N/A';
  const verifiedOn = formatIstDate(reg.paid_at || reg.updated_at);
  const verifiedBy = reg.verified_by || 'Finance Committee';

  // Generate QR code data URL for receipt verification
  const verifyUrl = `https://etims2027.nsiterp.in/verify-certificate/?id=${encodeURIComponent(registrationId)}`;
  const qrDataUrl = await QRCode.toDataURL(verifyUrl, {
    errorCorrectionLevel: 'M',
    margin: 1,
    width: 120,
    color: { dark: '#0B1F3A', light: '#FFFFFF' }
  });
  const qrBuffer = Buffer.from(qrDataUrl.split(',')[1], 'base64');

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 40 });
      const chunks: Buffer[] = [];

      doc.on('data', (chunk) => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      doc.on('error', (err) => reject(err));

      const navy = '#0B1F3A';
      const burgundy = '#7A1F3D';
      const muted = '#64748b';
      const border = '#cbd5e1';
      const lightBg = '#f8fafc';

      // --- College & Conference Header ---
      doc
        .fillColor(burgundy)
        .fontSize(16)
        .font('Helvetica-Bold')
        .text('Netaji Subhas Institute of Technology (NSIT), Bihta', 40, 40, { align: 'center' });

      doc
        .fillColor(navy)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('1st National Conference on Emerging Technologies, Innovation & Multidisciplinary Studies (ETIMS 2027)', 40, 62, { align: 'center' });

      doc
        .fillColor(muted)
        .fontSize(8.5)
        .font('Helvetica')
        .text('Amhara, Bihta, Patna, Bihar — 801106 | Email: etims2027@nsiterp.in | Phone: +91 83402 58426', 40, 78, { align: 'center' });

      doc
        .strokeColor(burgundy)
        .lineWidth(1.5)
        .moveTo(40, 96)
        .lineTo(555, 96)
        .stroke();

      // --- Receipt Title Badge ---
      doc
        .rect(215, 106, 165, 24)
        .fill(navy);

      doc
        .fillColor('#ffffff')
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('OFFICIAL FEE RECEIPT', 215, 112, { width: 165, align: 'center' });

      // --- Receipt Meta Box ---
      doc
        .rect(40, 140, 515, 65)
        .fill(lightBg);

      doc
        .fillColor(navy)
        .fontSize(9.5)
        .font('Helvetica-Bold')
        .text('Receipt Serial No:', 55, 152)
        .font('Helvetica')
        .text(receiptNumber, 165, 152);

      doc
        .font('Helvetica-Bold')
        .text('Date & Time:', 55, 175)
        .font('Helvetica')
        .text(receiptDate, 165, 175);

      doc
        .font('Helvetica-Bold')
        .text('Participant ID (Reg ID):', 320, 152)
        .font('Helvetica')
        .text(reg.id, 430, 152);

      doc
        .font('Helvetica-Bold')
        .text('Payment Status:', 320, 175)
        .fillColor('#16a34a')
        .font('Helvetica-Bold')
        .text('VERIFIED & PAID', 430, 175);

      // --- Participant Details Section ---
      doc
        .fillColor(navy)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Participant & Institutional Details', 40, 222);

      doc.fontSize(9.5).font('Helvetica');
      const startY = 240;
      const rowH = 17;

      const details = [
        ['Participant Name:', delegateName],
        ['Registered Email:', delegateEmail],
        ['Mobile Number:', delegateMobile],
        ['Institution / Affiliation:', institution],
        ['Registration Category:', `${categoryLabel} (${slabLabel})`],
      ];

      details.forEach(([label, val], idx) => {
        const y = startY + idx * rowH;
        doc.fillColor(muted).font('Helvetica-Bold').text(label, 40, y, { width: 160 });
        doc.fillColor(navy).font('Helvetica').text(val, 205, y, { width: 350 });
      });

      // --- Fee Breakdown Table ---
      const tableTop = 336;
      doc
        .fillColor(navy)
        .fontSize(11)
        .font('Helvetica-Bold')
        .text('Fee Breakdown & Payment Particulars', 40, tableTop);

      // Table Header
      doc
        .rect(40, tableTop + 18, 515, 22)
        .fill(navy);

      doc
        .fillColor('#ffffff')
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('Particulars / Description', 50, tableTop + 23, { width: 340 })
        .text('Amount (INR)', 410, tableTop + 23, { width: 135, align: 'right' });

      // Table Row
      const rowY = tableTop + 48;
      doc
        .fillColor(navy)
        .fontSize(9.5)
        .font('Helvetica')
        .text(`Conference Registration Fee — ${categoryLabel}`, 50, rowY, { width: 340 })
        .text(`Rs. ${baseFee.toLocaleString('en-IN')}.00`, 410, rowY, { width: 135, align: 'right' });

      doc
        .strokeColor(border)
        .lineWidth(0.75)
        .moveTo(40, rowY + 20)
        .lineTo(555, rowY + 20)
        .stroke();

      // Total Row
      doc
        .font('Helvetica-Bold')
        .fontSize(10.5)
        .fillColor(burgundy)
        .text('Total Amount Paid', 50, rowY + 30, { width: 340 })
        .text(`Rs. ${totalPaid.toLocaleString('en-IN')}.00`, 410, rowY + 30, { width: 135, align: 'right' });

      // Amount in Words
      doc
        .fillColor(navy)
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('Amount in Words:', 40, rowY + 62)
        .font('Helvetica-Oblique')
        .text(amountInWords, 140, rowY + 62, { width: 415 });

      // --- Payment Meta Section ---
      const metaY = rowY + 86;
      doc
        .rect(40, metaY, 515, 52)
        .fill(lightBg);

      doc
        .fillColor(navy)
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('Payment Mode:', 55, metaY + 10)
        .font('Helvetica')
        .text(paymentMode, 155, metaY + 10);

      doc
        .font('Helvetica-Bold')
        .text('Transaction / UTR:', 55, metaY + 30)
        .font('Helvetica')
        .text(transactionId, 155, metaY + 30);

      doc
        .font('Helvetica-Bold')
        .text('Verified On:', 320, metaY + 10)
        .font('Helvetica')
        .text(verifiedOn, 410, metaY + 10);

      doc
        .font('Helvetica-Bold')
        .text('Verified By:', 320, metaY + 30)
        .font('Helvetica')
        .text(verifiedBy, 410, metaY + 30);

      // --- Verification QR Code & Authorised Signatory Space ---
      const sigY = metaY + 64;

      doc.image(qrBuffer, 40, sigY, { width: 75, height: 75 });

      doc
        .fillColor(muted)
        .fontSize(7.5)
        .font('Helvetica')
        .text('Scan to verify receipt', 30, sigY + 80, { width: 95, align: 'center' });

      // Signatory Box on Right
      doc
        .fillColor(navy)
        .fontSize(9)
        .font('Helvetica-Bold')
        .text('For ETIMS 2027 Organizing Committee', 350, sigY + 15, { width: 205, align: 'right' });

      doc
        .strokeColor(border)
        .lineWidth(1)
        .moveTo(380, sigY + 55)
        .lineTo(545, sigY + 55)
        .stroke();

      doc
        .fontSize(8.5)
        .font('Helvetica')
        .text('Authorised Signatory / Finance Desk', 350, sigY + 62, { width: 205, align: 'right' });

      // --- Footer ---
      const footerY = 760;
      doc
        .strokeColor(border)
        .lineWidth(0.5)
        .moveTo(40, footerY - 8)
        .lineTo(555, footerY - 8)
        .stroke();

      doc
        .fillColor(burgundy)
        .fontSize(8.5)
        .font('Helvetica-Bold')
        .text('This is a computer-generated official college fee receipt and does not require a physical signature.', 40, footerY, { width: 515, align: 'center' });

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
}
