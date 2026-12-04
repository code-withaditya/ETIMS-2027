import multer from 'multer';
import { Request } from 'express';
import path from 'path';
import fs from 'fs';
import { ENV } from '../config/env';

declare global {
  namespace Express {
    interface Request {
      file?: Express.Multer.File;
      files?: Express.Multer.File[] | { [fieldname: string]: Express.Multer.File[] };
    }
  }
}

// Ensure upload directory exists safely
try {
  if (!fs.existsSync(ENV.UPLOAD_DIR)) {
    fs.mkdirSync(ENV.UPLOAD_DIR, { recursive: true });
  }
} catch (e) {
  console.warn('[Upload Warning] Could not create upload directory on serverless filesystem:', e);
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, ENV.UPLOAD_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `manuscript-${uniqueSuffix}${ext}`);
  }
});

const fileFilter = (_req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const isPdf = ext === '.pdf' || file.mimetype === 'application/pdf';

  if (isPdf) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file format. Only PDF (.pdf) research papers are accepted per conference guidelines.'));
  }
};

export const uploadManuscript = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: ENV.MAX_FILE_SIZE_MB * 1024 * 1024 // 10MB
  }
});
