// Legacy Supabase client shim. We now use the AWS API.
import { apiFetch } from "../aws/api-client";
import { projectId, publicAnonKey } from "./info";

// Singleton instance of Supabase client
let supabaseClient: any = null;

export function getSupabaseClient() {
  // No-op: Supabase no longer used. Keep to avoid breaking imports.
  return supabaseClient;
}

// API helper for making requests to the server
export async function makeServerRequest(path: string, method: string = "GET", body?: any) {
  const env: any = (import.meta as any).env || {};
  const base = (env?.VITE_API_BASE_URL as string | undefined) || (env?.VITE_API_URL as string | undefined);
  if (!base) {
    // For safety, still allow legacy Supabase endpoint if base is not configured.
    const url = `https://${projectId}.supabase.co/functions/v1/server/make-server-df2ec3d6${path}`;
    const options: RequestInit = {
      method,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${publicAnonKey}` },
      body: body && method !== "GET" ? JSON.stringify(body) : undefined,
    };
    const res = await fetch(url, options);
    const text = await res.text();
    const isJson = res.headers.get("content-type")?.includes("application/json");
    const data = isJson && text ? JSON.parse(text) : (text as any);
    if (!res.ok) throw Object.assign(new Error(`Request failed ${res.status}`), { status: res.status, data });
    return typeof data === "object" && data !== null ? data : { data };
  }
  // New path: use AWS API client (automatically injects Cognito token)
  const init: RequestInit = { method, headers: { "content-type": "application/json" } } as any;
  if (body && method !== "GET") (init as any).body = JSON.stringify(body);
  return apiFetch<any>(path, init);
}

// Lightweight alias to keep backward compatibility with other modules
export const apiClient = { request: makeServerRequest };
