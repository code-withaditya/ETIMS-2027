import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: (() => {
    const s = process.env.JWT_SECRET;
    if (!s) {
      throw new Error('[Security Error] JWT_SECRET environment variable is required. Never use hardcoded secrets in production.');
    }
    return s;
  })(),
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  DATABASE_URL: (() => {
    const url = process.env.DATABASE_URL;
    if (!url) {
      throw new Error('[Database Error] DATABASE_URL environment variable is required to connect to PostgreSQL (Neon). Please check your .env configuration.');
    }
    return url;
  })(),
  UPLOAD_DIR: process.env.VERCEL
    ? path.resolve('/tmp', 'uploads', 'manuscripts')
    : path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads/manuscripts'),
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10),
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || '',
  GEMINI_MODEL: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  SMTP_HOST: process.env.SMTP_HOST || 'smtp.gmail.com',
  SMTP_PORT: parseInt(process.env.SMTP_PORT || '465', 10),
  SMTP_SECURE: process.env.SMTP_SECURE === 'true' || true,
  SMTP_USER: process.env.SMTP_USER || '',
  SMTP_PASS: process.env.SMTP_PASS || '',
  SMTP_FROM_NAME: process.env.SMTP_FROM_NAME || 'ETIMS 2027 - NSIT Bihta',
  // Vercel Blob (server-side only). Required in production for file persistence on serverless.
  BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN || '',
  BLOB_URL: process.env.BLOB_URL || '',
  // QR pass signing secret (HMAC-SHA256). Required in production.
  QR_SECRET: process.env.QR_SECRET || '',
  // First admin bootstrap credentials (read from env, never hardcoded)
  ADMIN_EMAIL: process.env.ADMIN_EMAIL || '',
  ADMIN_PASSWORD: process.env.ADMIN_PASSWORD || '',
};
