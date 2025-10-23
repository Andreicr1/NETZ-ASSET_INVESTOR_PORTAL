import { useCallback, useEffect, useRef, useState } from "react";
import { XMarkIcon, CheckCircleIcon } from "@heroicons/react/24/outline";

interface DropboxSignEmbedProps {
  signatureId: string;
  onComplete?: () => void;
  onError?: (error: string) => void;
  onCancel?: () => void;
}

function loadHelloSignScript(): Promise<any> {
  if ((window as any).HelloSign) {
    return Promise.resolve((window as any).HelloSign);
  }

  const existing = document.querySelector<HTMLScriptElement>(
    'script[data-dropbox-sign="true"]',
  );

  if (existing) {
    return new Promise((resolve, reject) => {
      existing.addEventListener("load", () => resolve((window as any).HelloSign), { once: true });
      existing.addEventListener("error", () => reject(new Error("Falha ao carregar biblioteca de assinatura")), {
        once: true,
      });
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

  const loadSignUrl = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const { makeServerRequest } = await import("../utils/api/client");
      const data = await makeServerRequest(`/signatures/${signatureId}/embedded-url`, "GET");
      setSignUrl(data.signUrl);
    } catch (err: any) {
      const errorMessage = err?.message || "Erro ao carregar assinatura";
      setError(errorMessage);
      onError?.(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [onError, signatureId]);

  const initializeDropboxSign = useCallback(async () => {
    if (!signUrl) return;
    try {
      const clientId = import.meta.env.VITE_DROPBOX_SIGN_CLIENT_ID || "";
      if (!clientId) {
        throw new Error("Dropbox Sign client_id não configurado");
      }

      const helloSignLib = await loadHelloSignScript();
      const helloSign: any = helloSignLib || (window as any).HelloSign;

      if (typeof helloSign?.open !== "function") {
        throw new Error("Biblioteca do Dropbox Sign indisponivel");
      }

      helloSign.open({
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
      const message = err?.message || "Erro ao inicializar assinatura";
      setError(message);
      onError?.(message);
    }
  }, [onCancel, onComplete, onError, signUrl]);

  useEffect(() => {
    loadSignUrl();
  }, [loadSignUrl]);

  useEffect(() => {
    initializeDropboxSign();
  }, [initializeDropboxSign]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[600px] bg-white rounded-xl border border-[#E5E9EF] shadow-sm p-8">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#154a84] mb-4" />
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
        <h3 className="text-red-700 mb-2">Erro ao carregar assinatura</h3>
        <p className="text-[#475569] text-center mb-6">{error}</p>
        <button
          onClick={loadSignUrl}
          className="h-11 px-6 rounded-lg bg-[#154a84] text-white hover:bg-[#0f3c6e] transition-all duration-200 shadow-sm hover:shadow"
        >
          Tentar novamente
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-[#E5E9EF] shadow-sm overflow-hidden">
      <div className="bg-blue-50 border-b border-blue-200 px-6 py-4">
        <div className="flex items-center gap-3">
          <CheckCircleIcon className="w-5 h-5 text-[#154a84]" />
          <p className="text-sm text-[#0f3c6e] font-semibold">
            Assinatura eletrônica digital â€“ revise o documento e adicione sua assinatura.
          </p>
        </div>
      </div>
      <div
        ref={containerRef}
        className="w-full min-h-[700px]"
        style={{ height: "calc(100vh - 250px)" }}
      />
    </div>
  );
}
