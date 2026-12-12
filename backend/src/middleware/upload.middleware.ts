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

const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const name = (file.originalname || '').toLowerCase();
  const isPdf = name.endsWith('.pdf') && file.mimetype === 'application/pdf';
  const isDocx =
    name.endsWith('.docx') &&
    (file.mimetype === DOCX_MIME || file.mimetype === 'application/octet-stream');

  // Magic-bytes validation runs on req.file.buffer inside papers.controller.ts (validateUploadedFile),
  // because Multer does not populate file.buffer until after fileFilter returns true.
  if (isPdf || isDocx) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PDF (.pdf) or DOCX (.docx) research papers are accepted.'));
  }
};

export const uploadManuscript = multer({
  storage: multer.memoryStorage(),
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB (overridden by ENV.MAX_FILE_SIZE_MB where available)
  }
});
