/**
 * File upload validation helpers.
 * Validates PDF files by magic bytes (%PDF-...) in addition to extension/size.
 */

const PDF_MAGIC = Buffer.from('%PDF-');

export function isPdfBuffer(buffer: Buffer): boolean {
  if (!buffer || buffer.length < 5) return false;
  return buffer.subarray(0, 5).equals(PDF_MAGIC);
}

export function validateUploadedFile(
  file: Express.Multer.File,
  maxSizeBytes: number,
): { valid: boolean; error?: string } {
  if (!file) {
    return { valid: false, error: 'No file uploaded.' };
  }

  const ext = (file.originalname || '').toLowerCase();
  const isPdfExt = ext.endsWith('.pdf');
  const isPdfMime = file.mimetype === 'application/pdf';
  const isPdfMagic = isPdfBuffer(file.buffer);

  if (!isPdfExt || !isPdfMime || !isPdfMagic) {
    return {
      valid: false,
      error: 'Invalid file format. Only PDF (.pdf) research papers are accepted per conference guidelines.',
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
