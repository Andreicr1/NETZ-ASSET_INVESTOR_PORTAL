import { apiFetch } from "../aws/api-client";

export type TemplatesManifest = {
  version?: string;
  templates?: Array<{
    key: string;
    kind?: "individual" | "company" | string;
    name?: string;
    fieldsKey?: string;
    displayName?: string;
    updatedAt?: string;
    downloadFileName?: string;
    dropboxTemplateId?: string;
    dropboxSignerRole?: string;
  }>;
};

export async function fetchTemplatesManifest(): Promise<TemplatesManifest> {
  return apiFetch<TemplatesManifest>("/templates/manifest", { method: "GET" });
}

export async function fetchTemplateFields<T = unknown>(fieldsKey: string): Promise<T> {
  const qs = new URLSearchParams({ key: fieldsKey }).toString();
  return apiFetch<T>(`/templates/fields?${qs}`, { method: "GET" });
}

export async function requestFill(params: {
  subscriptionId: string;
  templateKey: string;
  fileName?: string;
  fieldsKey?: string;
  payload?: Record<string, unknown>;
}): Promise<{ success: boolean; s3Key: string; signedUrl: string }> {
  const { subscriptionId, templateKey, fileName, fieldsKey, payload } = params;
  return apiFetch(`/subscriptions/${encodeURIComponent(subscriptionId)}/fill`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ templateKey, fileName, fieldsKey, payload }),
  });
}
