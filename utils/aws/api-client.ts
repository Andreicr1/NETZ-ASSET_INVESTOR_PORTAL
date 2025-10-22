// Minimal API client for the AWS backend (HTTP API + Lambda)
// Non-breaking stub: not imported anywhere yet.

export type TokenProvider = () => Promise<string | null> | string | null;

let apiBase = import.meta?.env?.VITE_API_BASE_URL || '';
let tokenProvider: TokenProvider | null = null;

export function configureApi(opts: { baseUrl?: string; tokenProvider?: TokenProvider }) {
  if (opts.baseUrl) apiBase = opts.baseUrl.replace(/\/$/, '');
  if (opts.tokenProvider) tokenProvider = opts.tokenProvider;
}

export function setTokenProvider(provider: TokenProvider) {
  tokenProvider = provider;
}

export async function apiFetch<T = unknown>(path: string, init: RequestInit = {}): Promise<T> {
  const url = `${apiBase}${path.startsWith('/') ? path : '/' + path}`;
  const headers = new Headers(init.headers || {});
  if (!headers.has('content-type')) headers.set('content-type', 'application/json');
  if (!headers.has('authorization') && tokenProvider) {
    const token = await Promise.resolve(tokenProvider());
    if (token) {
      console.log('[API] Adding auth token to request:', path);
      headers.set('authorization', `Bearer ${token}`);
    } else {
      console.log('[API] No token available for request:', path);
    }
  }
  console.log('[API] Fetching:', url, 'Method:', init.method || 'GET');
  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson && text ? JSON.parse(text) : (text as any);
  if (!res.ok) {
    console.error('[API] Error response:', res.status, data);
    throw Object.assign(new Error(`API ${res.status}`), { status: res.status, data });
  }
  return data as T;
}
