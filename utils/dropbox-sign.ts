import { makeServerRequest } from "./supabase/client";
import type {
  CreateSignatureRequest,
  CreateSignatureResponse,
  SignatureStatus,
  DownloadSignedDocumentResponse,
} from "../types/dropbox-sign";

/**
 * Utility functions for DropboxSign (HelloSign) integration
 */

/**
 * Create an embedded signature request
 */
export async function createEmbeddedSignature(
  params: CreateSignatureRequest
): Promise<CreateSignatureResponse> {
  try {
    const response = await makeServerRequest(
      "/signatures/create-embedded",
      "POST",
      params
    );

    if (!response.success) {
      throw new Error(response.error || "Failed to create signature request");
    }

    return response as CreateSignatureResponse;
  } catch (error: any) {
    console.error("Error creating embedded signature:", error);
    throw new Error(
      `Failed to create signature: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Create an embedded signature request using a Dropbox Sign Template
 */
export async function createEmbeddedSignatureWithTemplate(params: {
  templateId: string;
  signerEmail: string;
  signerName: string;
  signerRole?: string; // defaults to 'Signer'
  title?: string;
  subject?: string;
  clientId?: string;
  customFields?: Array<{ name: string; value: string }>;
  mergeFields?: Array<{ name: string; value: string; type?: 'text' | 'checkbox' }>;
  ccs?: Array<{ role?: string; emailAddress: string } | { role?: string; email: string } | string>;
}): Promise<CreateSignatureResponse> {
  try {
    const response = await makeServerRequest(
      "/signatures/create-embedded-with-template",
      "POST",
      params,
    );
    if (!response.success) {
      throw new Error(response.error || "Failed to create signature with template");
    }
    return response as CreateSignatureResponse;
  } catch (error: any) {
    console.error("Error creating embedded signature with template:", error);
    throw new Error(
      `Failed to create signature (template): ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Get signature request status
 */
export async function getSignatureStatus(
  signatureRequestId: string
): Promise<SignatureStatus> {
  try {
    const response = await makeServerRequest(
      `/signatures/${signatureRequestId}/status`,
      "GET"
    );

    if (!response.success) {
      throw new Error(response.error || "Failed to get signature status");
    }

    return response as SignatureStatus;
  } catch (error: any) {
    console.error("Error getting signature status:", error);
    throw new Error(
      `Failed to get status: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Download signed document
 */
export async function downloadSignedDocument(
  signatureRequestId: string
): Promise<DownloadSignedDocumentResponse> {
  try {
    const response = await makeServerRequest(
      `/signatures/${signatureRequestId}/download`,
      "GET"
    );

    if (!response.success) {
      throw new Error(response.error || "Failed to download signed document");
    }

    return response as DownloadSignedDocumentResponse;
  } catch (error: any) {
    console.error("Error downloading signed document:", error);
    throw new Error(
      `Failed to download: ${error.message || "Unknown error"}`
    );
  }
}

/**
 * Open signed document in new tab
 */
export function openSignedDocument(downloadUrl: string): void {
  if (!downloadUrl) {
    throw new Error("Invalid download URL");
  }
  window.open(downloadUrl, "_blank");
}

/**
 * Check if a signature is completed
 */
export function isSignatureCompleted(status: string): boolean {
  return status === "completed";
}

/**
 * Check if a signature is pending
 */
export function isSignaturePending(status: string): boolean {
  return status === "pending" || status === "awaiting_signature";
}

/**
 * Get signature status badge color
 */
export function getSignatureStatusColor(
  status: string
): "gray" | "yellow" | "green" | "red" {
  switch (status) {
    case "completed":
      return "green";
    case "pending":
    case "awaiting_signature":
      return "yellow";
    case "declined":
    case "error":
      return "red";
    default:
      return "gray";
  }
}

/**
 * Get signature status label (in Portuguese)
 */
export function getSignatureStatusLabel(status: string): string {
  switch (status) {
    case "completed":
      return "Assinado";
    case "pending":
    case "awaiting_signature":
      return "Aguardando Assinatura";
    case "declined":
      return "Recusado";
    case "error":
      return "Erro";
    default:
      return "Desconhecido";
  }
}

/**
 * Format timestamp to Brazilian date
 */
export function formatSignatureDate(timestamp?: number): string {
  if (!timestamp) return "N/A";

  const date = new Date(timestamp * 1000);
  return date.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/**
 * Validate email for signature
 */
export function isValidSignerEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

/**
 * Validate signer name
 */
export function isValidSignerName(name: string): boolean {
  return name.trim().length >= 3;
}

/**
 * Create signature request from subscription data
 */
export interface SubscriptionData {
  subscriptionId: string;
  fullName: string;
  email: string;
  documentUrl: string;
}

export async function createSignatureFromSubscription(
  data: SubscriptionData
): Promise<CreateSignatureResponse> {
  // Validate data
  if (!isValidSignerEmail(data.email)) {
    throw new Error("Email inválido");
  }

  if (!isValidSignerName(data.fullName)) {
    throw new Error("Nome deve ter pelo menos 3 caracteres");
  }

  if (!data.documentUrl) {
    throw new Error("URL do documento é obrigatória");
  }

  // Create signature request
  return createEmbeddedSignature({
    subscriptionId: data.subscriptionId,
    signerEmail: data.email,
    signerName: data.fullName,
    documentTitle: `Contrato de Subscrição - ${data.subscriptionId}`,
    documentUrl: data.documentUrl,
  });
}

/**
 * Poll signature status until completed or timeout
 */
export async function pollSignatureStatus(
  signatureRequestId: string,
  intervalMs: number = 5000,
  maxAttempts: number = 60
): Promise<SignatureStatus> {
  let attempts = 0;

  return new Promise((resolve, reject) => {
    const interval = setInterval(async () => {
      attempts++;

      try {
        const status = await getSignatureStatus(signatureRequestId);

        if (isSignatureCompleted(status.status)) {
          clearInterval(interval);
          resolve(status);
        } else if (attempts >= maxAttempts) {
          clearInterval(interval);
          reject(new Error("Timeout: Assinatura não concluída"));
        }
      } catch (error) {
        clearInterval(interval);
        reject(error);
      }
    }, intervalMs);
  });
}

/**
 * Load HelloSign SDK script
 */
export function loadHelloSignSDK(): Promise<void> {
  return new Promise((resolve, reject) => {
    // Check if already loaded
    if (window.HelloSign) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src =
      "https://cdn.hellosign.com/public/js/hellosign-embedded.LATEST.min.js";
    script.async = true;

    script.onload = () => {
      if (window.HelloSign) {
        resolve();
      } else {
        reject(new Error("HelloSign SDK failed to load"));
      }
    };

    script.onerror = () => {
      reject(new Error("Failed to load HelloSign SDK script"));
    };

    document.body.appendChild(script);
  });
}

/**
 * Clean up HelloSign SDK
 */
export function cleanupHelloSignSDK(): void {
  const scripts = document.querySelectorAll(
    'script[src*="hellosign-embedded"]'
  );
  scripts.forEach((script) => {
    if (script.parentNode) {
      script.parentNode.removeChild(script);
    }
  });

  // @ts-ignore
  delete window.HelloSign;
}

/**
 * Retrieve embedded sign URL for a signature ID
 */
export async function getEmbeddedSignUrl(signatureId: string): Promise<string> {
  const res = await makeServerRequest(
    `/signatures/${signatureId}/embedded-url`,
    "GET"
  );
  if (!res?.signUrl) {
    throw new Error(res?.error || "Falha ao obter URL de assinatura");
  }
  return res.signUrl as string;
}

export interface OpenOverlayOptions {
  clientId?: string;
  skipDomainVerification?: boolean;
  onComplete?: () => void;
  onCancel?: () => void;
  onError?: (message: string) => void;
}

/**
 * Open Dropbox Sign in overlay (no custom modal)
 */
export async function openDropboxSignOverlay(
  signatureId: string,
  opts: OpenOverlayOptions = {}
): Promise<void> {
  const clientId = opts.clientId || (import.meta as any).env?.VITE_DROPBOX_SIGN_CLIENT_ID || "";
  if (!clientId) throw new Error("Dropbox Sign client_id não configurado");

  // Warn when running on localhost: Dropbox Sign embed typically requires a public, allowed domain
  try {
    const host = window.location.hostname;
    if (host === "localhost" || host === "127.0.0.1") {
      console.warn(
        "[DropboxSign] Aviso: Executando em localhost. O Dropbox Sign pode recusar o client_id se o domínio não estiver na allowlist. Abra via o domínio público (túnel) configurado nas Allowed domains."
      );
    }
  } catch {}

  // Load sign URL and SDK
  const [signUrl] = await Promise.all([
    getEmbeddedSignUrl(signatureId),
    loadHelloSignSDK(),
  ]);

  const HelloSign: any = (window as any).HelloSign;
  if (!HelloSign || typeof HelloSign.open !== "function") {
    throw new Error("Biblioteca do Dropbox Sign indisponível");
  }

  // Log client_id used for validation
  try {
    console.info("[DropboxSign] Opening overlay with client_id:", clientId);
  } catch {}

  // Initialize clientId for CDN variant of the SDK
  try {
    if (typeof HelloSign.init === "function") {
      HelloSign.init(clientId);
    }
  } catch {}

  HelloSign.open({
    url: signUrl,
    skipDomainVerification: opts.skipDomainVerification ?? true,
    allowCancel: true,
    uxVersion: 2,
    messageListener: (event: any) => {
      const name = event?.event || event?.eventName;
      if (!name) return;
      const normalized = String(name).toLowerCase();

      if (normalized.includes("signature_request_signed") || normalized.includes("signer_complete")) {
        opts.onComplete?.();
      } else if (normalized.includes("canceled")) {
        opts.onCancel?.();
      } else if (normalized.includes("error")) {
        const errorMessage = event?.error?.message || event?.error_msg || "Erro durante a assinatura";
        opts.onError?.(errorMessage);
      }
    },
  });
}

// =============================
// Embedded Templates Utilities
// =============================

export async function createEmbeddedTemplateDraft(params: {
  documentUrl: string;
  title?: string;
  subject?: string;
  message?: string;
  signerRoles?: Array<{ name: string; order?: number }>;
  ccRoles?: string[];
  mergeFields?: Array<{ name: string; type: "text" | "checkbox" }>;
  clientId?: string;
}): Promise<{ success: boolean; editUrl?: string; templateId?: string; raw?: any }> {
  const res = await makeServerRequest(
    "/templates/create-embedded-draft",
    "POST",
    params,
  );
  if (!res?.success) throw new Error(res?.error || "Falha ao criar template draft");
  return res;
}

export async function getTemplateEditUrl(templateId: string, opts?: {
  ccRoles?: string[];
  mergeFields?: Array<{ name: string; type: "text" | "checkbox" }>;
}): Promise<string> {
  const res = await makeServerRequest(
    `/templates/${templateId}/edit-url`,
    "POST",
    opts || {},
  );
  if (!res?.success || !res?.editUrl) throw new Error(res?.error || "Falha ao obter edit_url");
  return res.editUrl as string;
}

export async function createEmbeddedDraftWithTemplate(params: {
  templateId: string;
  requesterEmailAddress: string;
  signers?: Array<{ role: string; name?: string; email_address?: string }>;
  ccs?: Array<{ role: string; email_address: string }>;
  customFields?: any;
  clientId?: string;
}): Promise<{ success: boolean; claimUrl?: string; raw?: any }> {
  const res = await makeServerRequest(
    "/templates/preview-with-template",
    "POST",
    params,
  );
  if (!res?.success) throw new Error(res?.error || "Falha ao criar draft com template");
  return res;
}

export async function openHelloSignUrl(url: string, options: {
  clientId?: string;
  skipDomainVerification?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
  onError?: (message: string) => void;
} = {}): Promise<void> {
  const clientId = options.clientId || (import.meta as any).env?.VITE_DROPBOX_SIGN_CLIENT_ID || "";
  if (!clientId) throw new Error("Dropbox Sign client_id não configurado");

  await loadHelloSignSDK();
  const HelloSign: any = (window as any).HelloSign;
  if (!HelloSign || typeof HelloSign.open !== "function") {
    throw new Error("Biblioteca do Dropbox Sign indisponível");
  }

  try { console.info("[DropboxSign] Opening URL with client_id:", clientId); } catch {}

  // Initialize for CDN usage
  try { if (typeof HelloSign.init === "function") HelloSign.init(clientId); } catch {}

  HelloSign.open({
    url,
    skipDomainVerification: options.skipDomainVerification ?? true,
    allowCancel: true,
    uxVersion: 2,
    messageListener: (event: any) => {
      const name = event?.event || event?.eventName;
      if (name && String(name).toLowerCase().includes("open")) options.onOpen?.();
      if (name && String(name).toLowerCase().includes("close")) options.onClose?.();
      if (name && String(name).toLowerCase().includes("error")) {
        const msg = event?.error?.message || event?.error_msg || "Erro durante o fluxo embed";
        options.onError?.(msg);
      }
    },
  });
}
