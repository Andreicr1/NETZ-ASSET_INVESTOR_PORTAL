import { apiFetch } from "../aws/api-client";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestBody = unknown;

export async function makeServerRequest<T = any>(
  path: string,
  method: HttpMethod = "GET",
  body?: RequestBody,
): Promise<T> {
  const init: RequestInit = {
    method,
    headers: { "content-type": "application/json" },
  };

  if (body !== undefined && method !== "GET") {
    init.body = typeof body === "string" ? body : JSON.stringify(body);
  }

  return apiFetch<T>(path, init);
}

export const apiClient = { request: makeServerRequest };


