import { apiFetch } from './aws/api-client';

export type UploadOptions = {
  userId: string;
  subscriptionId?: string | null;
  category?: string;
};

export async function uploadViaAwsS3(file: File, opts: UploadOptions) {
  const userId = opts.userId;
  const subscriptionId = opts.subscriptionId || 'general';
  const ts = Date.now();
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]+/g, '_');
  const key = `${userId}/${subscriptionId}/${ts}_${safeName}`;

  const presign = await apiFetch<{ url: string; method: 'PUT' | 'GET'; headers?: Record<string, string> }>(
    '/s3/presign',
    {
      method: 'POST',
      body: JSON.stringify({ key, contentType: file.type, operation: 'put', expiresIn: 900 }),
    },
  );

  const putRes = await fetch(presign.url, {
    method: 'PUT',
    headers: { 'content-type': file.type },
    body: file,
  });
  if (!putRes.ok) {
    const t = await putRes.text();
    throw new Error(`Upload failed: ${putRes.status} ${t}`);
  }

  // Optional: presign a GET URL to preview/download
  const get = await apiFetch<{ url: string }>(
    '/s3/presign',
    { method: 'POST', body: JSON.stringify({ key, operation: 'get', expiresIn: 900 }) },
  );

  return { key, downloadUrl: get.url };
}

