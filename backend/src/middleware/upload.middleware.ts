import multer from 'multer';
import { Request } from 'express';

declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
      files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
    }
  }
}

const PDF_MAGIC = Buffer.from('%PDF-');

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = (file.originalname || '').toLowerCase();
  const isPdfExt = ext.endsWith('.pdf');
  const isPdfMime = file.mimetype === 'application/pdf';

  // Magic bytes validation: PDF files must start with %PDF-
  let isPdfMagic = false;
  if (file.buffer && file.buffer.length >= 5) {
    isPdfMagic = file.buffer.subarray(0, 5).equals(PDF_MAGIC);
  }

  if (isPdfExt && isPdfMime && isPdfMagic) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PDF (.pdf) research papers are accepted per conference guidelines.'));
  }
};

export const uploadManuscript = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB (overridden by ENV.MAX_FILE_SIZE_MB where available)
  }
});
