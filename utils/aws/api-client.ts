export type TokenProvider = () => Promise<string | null> | string | null;

let apiBase = (import.meta as any)?.env?.VITE_API_BASE_URL || (import.meta as any)?.env?.VITE_API_URL || '';
let tokenProvider: TokenProvider | null = null;

function normalizeBaseUrl(baseUrl: string): string {
  return baseUrl.replace(/\/+$/, '');
}

function ensureApiBase(): string {
  if (!apiBase) {
    throw new Error(
      'API base URL not configured. Call configureApi() on startup or define VITE_API_BASE_URL in your environment.',
    );
  }
  return apiBase;
}

export function configureApi(opts: { baseUrl?: string; tokenProvider?: TokenProvider }) {
  if (opts.baseUrl) apiBase = normalizeBaseUrl(opts.baseUrl);
  if (opts.tokenProvider) tokenProvider = opts.tokenProvider;
}

export function setTokenProvider(provider: TokenProvider) {
  tokenProvider = provider;
}

export async function apiFetch<T = any>(path: string, init: RequestInit = {}): Promise<T> {
  const base = normalizeBaseUrl(ensureApiBase());
  const url = `${base}${path.startsWith('/') ? path : '/' + path}`;
  const headers = new Headers(init.headers || {});
  if (!headers.has('content-type')) headers.set('content-type', 'application/json');
  if (!headers.has('authorization') && tokenProvider) {
    const token = await Promise.resolve(tokenProvider());
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
  }
  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  const isJson = res.headers.get('content-type')?.includes('application/json');
  const data = isJson && text ? JSON.parse(text) : (text as any);
  if (!res.ok) {
    throw Object.assign(new Error(`API ${res.status}`), { status: res.status, data });
  }
  return data as T;
}

export function getApiBase(): string {
  return normalizeBaseUrl(ensureApiBase());
}

