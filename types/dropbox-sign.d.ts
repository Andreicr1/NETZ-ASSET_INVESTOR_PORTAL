// Type definitions for DropboxSign (HelloSign) Embedded

declare global {
  interface Window {
    HelloSign: any;
  }
}

export interface DropboxSignConfig {
  clientId: string;
  skipDomainVerification?: boolean;
  container?: HTMLElement | null;
  onClose?: () => void;
  onSign?: () => void;
  onError?: (error: DropboxSignError) => void;
}

export interface DropboxSignError {
  message: string;
  code?: string;
}

export interface SignatureRequest {
  test_mode: 0 | 1;
  title: string;
  subject: string;
  message: string;
  signers: Signer[];
  file_url?: string[];
  file?: File[];
  signing_options?: SigningOptions;
  client_id?: string;
}

export interface Signer {
  email_address: string;
  name: string;
  order: number;
}

export interface SigningOptions {
  draw?: boolean;
  type?: boolean;
  upload?: boolean;
  phone?: boolean;
  default_type?: "draw" | "type" | "upload";
}

export interface SignatureRequestResponse {
  signature_request: {
    signature_request_id: string;
    test_mode: boolean;
    title: string;
    subject: string;
    message: string;
    is_complete: boolean;
    is_declined: boolean;
    has_error: boolean;
    signatures: SignatureInfo[];
    signing_url?: string;
    details_url: string;
  };
}

export interface SignatureInfo {
  signature_id: string;
  signer_email_address: string;
  signer_name: string;
  order: number;
  status_code: "awaiting_signature" | "signed" | "declined" | "error";
  signed_at?: number;
  last_viewed_at?: number;
  last_reminded_at?: number;
}

export interface EmbeddedSignUrlResponse {
  embedded: {
    sign_url: string;
    expires_at: number;
  };
}

export interface CreateSignatureRequest {
  subscriptionId: string;
  signerEmail: string;
  signerName: string;
  documentTitle?: string;
  documentUrl: string;
  clientId?: string;
  investorType?: 'individual' | 'company';
  // Optional explicit field placement (HelloSign form_fields_per_document for a single document)
  formFields?: Array<{
    api_id?: string;
    name?: string;
    type: 'signature' | 'date_signed' | 'text' | 'checkbox' | 'initials';
    x: number;
    y: number;
    width?: number;
    height?: number;
    required?: boolean;
    signer: number; // signer index (0 for investor)
    page: number;   // 1-based page index
  }>;
}

export interface CreateSignatureResponse {
  success: boolean;
  signatureRequestId: string;
  signatureId: string;
}

export interface SignatureStatus {
  success: boolean;
  status: "pending" | "completed" | "declined" | "error";
  signatureRequest?: any;
}

export interface DownloadSignedDocumentResponse {
  success: boolean;
  downloadUrl: string;
  fileName: string;
}

export {};
