/**
 * File upload validation helpers.
 * Validates PDF (%PDF-) and DOCX (PK\x03\x04 ZIP header) files by magic bytes, extension, and size.
 */

const PDF_MAGIC = Buffer.from('%PDF-');
const DOCX_ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

export function isPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).equals(PDF_MAGIC);
}

export function isDocxBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 4) return false;
  return buffer.subarray(0, 4).equals(DOCX_ZIP_MAGIC);
}

export function validateUploadedFile(
  file: Express.Multer.File,
  maxSizeBytes: number,
): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file uploaded.' };
  }

  const name = (file.originalname || '').toLowerCase();
  const isPdf = name.endsWith('.pdf') && file.mimetype === 'application/pdf' && isPdfBuffer(file.buffer);
  const isDocx =
    name.endsWith('.docx') &&
    (file.mimetype === DOCX_MIME || file.mimetype === 'application/octet-stream') &&
    isDocxBuffer(file.buffer);

  if (!isPdf && !isDocx) {
    return {
      valid: false,
      error: 'Invalid file format. Only PDF (.pdf) or DOCX (.docx) research papers are accepted per conference guidelines.',
    };
  }

  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      error: `File too large. Maximum size is ${Math.round(maxSizeBytes / (1024 * 1024))} MB.`,
    };
  }

  return { valid: true };
}
