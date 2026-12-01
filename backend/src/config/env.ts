import dotenv from 'dotenv';
import path from 'path';

dotenv.config();

export const ENV = {
  PORT: parseInt(process.env.PORT || '5000', 10),
  NODE_ENV: process.env.NODE_ENV || 'development',
  JWT_SECRET: process.env.JWT_SECRET || 'etims_2027_conference_nsit_bihta_jwt_secret_key_987654321',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:3000',
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb+srv://aditya08raj10_db_user:aditya08raj10_db_user@cluster0.o1xtjrb.mongodb.net/etims2027?retryWrites=true&w=majority',
  DB_NAME: process.env.DB_NAME || 'etims2027',
  UPLOAD_DIR: path.resolve(process.cwd(), process.env.UPLOAD_DIR || './uploads/manuscripts'),
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10),
  BREVO_API_KEY: process.env.BREVO_API_KEY || '',
  ETIMS_SENDER_EMAIL: process.env.ETIMS_SENDER_EMAIL || 'no-reply@etims2027.org',
  ETIMS_SENDER_NAME: process.env.ETIMS_SENDER_NAME || 'ETIMS',
};
