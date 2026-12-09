import { put, del } from '@vercel/blob';
import { ENV } from '../config/env';

export interface BlobUploadResult {
  path: string;
  url: string;
}

/**
 * Upload a file buffer to Vercel Blob and return the public URL.
 * Only URLs are stored in PostgreSQL; the blob itself lives in Vercel Blob storage.
 */
export async function uploadFile(
  buffer: Buffer,
  filename: string,
  contentType: string,
): Promise<BlobUploadResult> {
  if (!ENV.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      '[Storage Error] BLOB_READ_WRITE_TOKEN environment variable is required for Vercel Blob. Configure it in Vercel.',
    );
  }

  const safeFilename = String(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `etims2027/${Date.now()}-${Math.round(Math.random() * 1e9)}/${safeFilename}`;

  const blob = await put(pathname, buffer, {
    access: 'public',
    contentType,
    addRandomSuffix: false,
  });

  return { path: blob.pathname, url: blob.url };
}

/**
 * Remove a blob by pathname.
 */
export async function removeFile(pathname: string): Promise<void> {
  await del([pathname]);
}
