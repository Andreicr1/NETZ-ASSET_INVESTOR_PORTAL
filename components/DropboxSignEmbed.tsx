import { useEffect, useRef, useState } from "react";
import { XMarkIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

interface DropboxSignEmbedProps {
  signatureId: string;
  onComplete?: () => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

export function DropboxSignEmbed({
  signatureId,
  onComplete,
  onError,
  onCancel,
}: DropboxSignEmbedProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [signUrl, setSignUrl] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadSignUrl();
  }, [signatureId]);

  useEffect(() => {
    if (!signUrl) return;
    initializeDropboxSign();
  }, [signUrl]);

  const loadSignUrl = async () => {
    try {
      setLoading(true);
      setError(null);

      // Use unified API helper so the auth header is included
      const { makeServerRequest } = await import('../utils/api/client').catch(async () => ({
        // Fallback to legacy location
        makeServerRequest: (await import('../utils/supabase/client')).makeServerRequest,
      })) as any;

      const data = await makeServerRequest(`/signatures/${signatureId}/embedded-url`, 'GET');
      setSignUrl(data.signUrl);
    } catch (err: any) {
      const errorMessage = err.message || "Erro ao carregar assinatura";
      console.error("Error loading sign URL:", err);
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const ensureDropboxScript = () => {
    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[data-dropbox-sign="true"]',
    );

    if ((window as any).HelloSign) {
      return Promise.resolve((window as any).HelloSign);
    }

    if (existingScript) {
      return new Promise((resolve, reject) => {
        existingScript.addEventListener("load", () => resolve((window as any).HelloSign), { once: true });
        existingScript.addEventListener("error", () => reject(new Error("Falha ao carregar biblioteca de assinatura")), { once: true });
      });
    }

    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = "https://cdn.hellosign.com/public/js/hellosign-embedded.LATEST.min.js";
      script.async = true;
      script.dataset.dropboxSign = "true";
      script.onload = () => resolve((window as any).HelloSign);
      script.onerror = () => reject(new Error("Falha ao carregar biblioteca de assinatura"));
      document.body.appendChild(script);
    });
  };

  const initializeDropboxSign = async () => {
    try {
      const clientId = import.meta.env.VITE_DROPBOX_SIGN_CLIENT_ID || "";
      if (!clientId) {
        throw new Error("Dropbox Sign client_id não configurado");
      }
      if (!signUrl) return;

      const HelloSignLib = await ensureDropboxScript();
      const helloSignGlobal: any = HelloSignLib || (window as any).HelloSign;

      if (typeof helloSignGlobal?.open !== "function") {
        throw new Error("Biblioteca do Dropbox Sign indisponível");
      }

      helloSignGlobal.open({
        url: signUrl,
        clientId,
        skipDomainVerification: true,
        allowCancel: true,
        uxVersion: 2,
        container: containerRef.current ?? undefined,
        messageListener: (event: any) => {
          const name = event?.event || event?.eventName;
          if (!name) return;
          const normalized = String(name).toLowerCase();

          if (normalized.includes("signature_request_signed") || normalized.includes("signer_complete")) {
            onComplete?.();
          } else if (normalized.includes("canceled")) {
            onCancel?.();
          } else if (normalized.includes("error")) {
            const errorMessage = event?.error?.message || event?.error_msg || "Erro durante a assinatura";
            setError(errorMessage);
            onError?.(errorMessage);
          }
        },
      });
    } catch (err: any) {
      console.error("Error initializing DropboxSign:", err);
      const message = err?.message || "Erro ao inicializar assinatura";
      setError(message);
      onError?.(message);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white rounded-xl border border-[#E5E9EF] shadow-sm p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mb-4"></div>
        <p className="text-[#475569]">Carregando documento para assinatura...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white rounded-xl border border-[#E5E9EF] shadow-sm p-8">
        <div className="w-16 h-16 rounded-full bg-red-50 flex items-center justify-center mb-4">
          <XMarkIcon className="w-8 h-8 text-red-500" />
        </div>
        <h3 className="text-red-700 mb-2">Erro ao Carregar Assinatura</h3>
        <p className="text-[#475569] text-center mb-6">{error}</p>
        <button
          onClick={loadSignUrl}
          className="h-11 px-6 rounded-lg bg-[#154a84] text-white hover:bg-[#0f3c6e] transition-all duration-200 shadow-sm hover:shadow"
        >
          Tentar Novamente
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E5E9EF] shadow-sm overflow-hidden">
      {/* Info Banner */}
      <div className="bg-blue-50 border-b border-blue-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <CheckCircleIcon className="w-5 h-5 text-[#154a84]" />
          <div>
            <p className="text-sm text-[#0f3c6e]">
              <strong>Assinatura Eletrônica Digital</strong> - Por favor, revise o documento e adicione sua assinatura.
            </p>
          </div>
        </div>
      </div>

      {/* DropboxSign Embedded Container */}
      <div
        ref={containerRef}
        className="w-full min-h-[700px]"
        style={{ height: "calc(100vh - 250px)" }}
      />
    </div>
  );
}
