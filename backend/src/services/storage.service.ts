import { put, del, head, get } from '@vercel/blob';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { ENV } from '../config/env';

export interface BlobUploadResult {
  path: string;
  url: string;
}

function assertBlobToken(): string {
  if (!ENV.BLOB_READ_WRITE_TOKEN) {
    throw new Error(
      '[Storage Error] BLOB_READ_WRITE_TOKEN environment variable is required for Vercel Blob. Configure it in Vercel.',
    );
  }
  return ENV.BLOB_READ_WRITE_TOKEN;
}

/**
 * Upload a file buffer to a private Vercel Blob store.
 */
export async function uploadFile(
  buffer: Buffer,
  filename: string,
  contentType: string,
): Promise<BlobUploadResult> {
  assertBlobToken();

  const safeFilename = String(filename).replace(/[^a-zA-Z0-9._-]/g, '_');
  const pathname = `etims2027/${Date.now()}-${Math.round(Math.random() * 1e9)}/${safeFilename}`;

  const blob = await put(pathname, buffer, {
    access: 'private',
    contentType,
    addRandomSuffix: false,
  });

  return { path: blob.pathname, url: blob.url };
}

/**
 * Generate a short-lived client upload token scoped to a single participant pathname.
 */
export async function createScopedBlobUploadToken(params: {
  pathname: string;
  allowedContentTypes: string[];
  maximumSizeInBytes: number;
}): Promise<string> {
  const token = assertBlobToken();
  return generateClientTokenFromReadWriteToken({
    token,
    pathname: params.pathname,
    allowedContentTypes: params.allowedContentTypes,
    maximumSizeInBytes: params.maximumSizeInBytes,
    addRandomSuffix: false,
    validUntil: Date.now() + 5 * 60 * 1000,
  });
}

export async function getBlobMetadata(urlOrPathname: string) {
  assertBlobToken();
  return head(urlOrPathname);
}

export async function getPrivateBlobStream(urlOrPathname: string) {
  assertBlobToken();
  return get(urlOrPathname, { access: 'private' });
}

export async function deleteBlob(pathnameOrUrl: string): Promise<void> {
  assertBlobToken();
  await del([pathnameOrUrl]);
}

export const removeFile = deleteBlob;
