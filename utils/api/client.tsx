// Legacy Supabase client shim for React code paths
import { apiFetch } from "../aws/api-client";
import { projectId, publicAnonKey } from "./info";

// Singleton instance of Supabase client
let supabaseClient: any = null;

export function getSupabaseClient() {
  // No-op stub to avoid breaking imports
  return supabaseClient;
}

// API helper for making requests to the server
export async function makeServerRequest(path: string, method: string = "GET", body?: any) {
  const env: any = (import.meta as any).env || {};
  const base = (env?.VITE_API_BASE_URL as string | undefined) || (env?.VITE_API_URL as string | undefined);
  
  if (!base) {
    throw new Error('VITE_API_BASE_URL não configurada! Configure no arquivo .env');
  }

  const init: RequestInit = { method, headers: { "content-type": "application/json" } } as any;
  if (body && method !== "GET") (init as any).body = JSON.stringify(body);
  return apiFetch<any>(path, init);
}

// Lightweight alias to keep backward compatibility with other modules
export const apiClient = { request: makeServerRequest };
