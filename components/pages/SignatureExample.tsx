import { useState } from "react";
import {
  PencilSquareIcon,
  DocumentTextIcon,
  CheckCircleIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { SignatureModal } from "../SignatureModal";
import { makeServerRequest } from "../../utils/api/client";

export function SignatureExample() {
  const [isSignatureModalOpen, setIsSignatureModalOpen] = useState(false);
  const [signatureId, setSignatureId] = useState<string | null>(null);
  const [signatureRequestId, setSignatureRequestId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "pending" | "completed">("idle");

  // Mock data - em produção, isso viria do formulário de subscrição
  const mockSubscriptionData = {
    subscriptionId: "sub_demo_001",
    signerEmail: "investor@example.com",
    signerName: "João da Silva",
    documentUrl: "https://example.com/subscription-agreement.pdf", // URL do documento gerado
  };

  const handleCreateSignature = async () => {
    try {
      setLoading(true);
      setStatus("pending");

      // Criar signature request embarcada
      const response = await makeServerRequest(
        "/signatures/create-embedded",
        "POST",
        {
          subscriptionId: mockSubscriptionData.subscriptionId,
          signerEmail: mockSubscriptionData.signerEmail,
          signerName: mockSubscriptionData.signerName,
          documentTitle: "Contrato de Subscrição - Netz Private Credit Fund",
          documentUrl: mockSubscriptionData.documentUrl,
          clientId: import.meta.env.VITE_DROPBOX_SIGN_CLIENT_ID, // Opcional
        }
      );

      if (response.success) {
        setSignatureId(response.signatureId);
        setSignatureRequestId(response.signatureRequestId);
        setIsSignatureModalOpen(true);
      } else {
        console.error("Failed to create signature:", response);
        alert("Erro ao criar solicitação de assinatura");
      }
    } catch (error) {
      console.error("Error creating signature:", error);
      alert("Erro ao criar solicitação de assinatura");
    } finally {
      setLoading(false);
    }
  };

  const handleSignatureComplete = async () => {
    setStatus("completed");
    setIsSignatureModalOpen(false);
    
    // Opcional: Verificar status da assinatura
    if (signatureRequestId) {
      try {
        const statusResponse = await makeServerRequest(
          `/signatures/${signatureRequestId}/status`,
          "GET"
        );
        console.log("Signature status:", statusResponse);
      } catch (error) {
        console.error("Error checking signature status:", error);
      }
    }
  };

  const handleDownloadSigned = async () => {
    if (!signatureRequestId) return;

    try {
      setLoading(true);
      const response = await makeServerRequest(
        `/signatures/${signatureRequestId}/download`,
        "GET"
      );

      if (response.success && response.downloadUrl) {
        window.open(response.downloadUrl, "_blank");
      } else {
        alert("Erro ao fazer download do documento assinado");
      }
    } catch (error) {
      console.error("Error downloading signed document:", error);
      alert("Erro ao fazer download do documento assinado");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm px-8 py-6">
        <h1 className="mb-2">Assinatura Eletrônica Digital</h1>
        <p>
          Integração com DropboxSign para assinaturas embarcadas no portal.
        </p>
      </div>

      {/* Status Card */}
      <div className="bg-white border border-[#E5E9EF] rounded-xl shadow-sm p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="p-3 bg-blue-50 rounded-lg">
            <DocumentTextIcon className="w-6 h-6 text-[#154a84]" />
          </div>
          <div>
            <h2>Status da Assinatura</h2>
            <p className="text-sm text-[#64748b]">
              Documento de Subscrição do Netz Private Credit Fund
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#E5E9EF]">
            <div className="flex items-center gap-2 mb-2">
              <DocumentTextIcon className="w-5 h-5 text-[#64748b]" />
              <span className="text-sm text-[#64748b]">Investidor</span>
            </div>
            <p>{mockSubscriptionData.signerName}</p>
            <p className="text-sm text-[#64748b]">{mockSubscriptionData.signerEmail}</p>
          </div>

          <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#E5E9EF]">
            <div className="flex items-center gap-2 mb-2">
              <ClockIcon className="w-5 h-5 text-[#64748b]" />
              <span className="text-sm text-[#64748b]">Status</span>
            </div>
            <div className="flex items-center gap-2">
              {status === "idle" && (
                <span className="inline-flex items-center px-3 py-1 rounded-full border border-[#64748b]/30 bg-gray-50 text-[#64748b] text-xs uppercase tracking-wide">
                  Aguardando
                </span>
              )}
              {status === "pending" && (
                <span className="inline-flex items-center px-3 py-1 rounded-full border border-[#f59e0b]/30 bg-yellow-50 text-[#f59e0b] text-xs uppercase tracking-wide">
                  Pendente
                </span>
              )}
              {status === "completed" && (
                <span className="inline-flex items-center px-3 py-1 rounded-full border border-[#16a34a]/30 bg-green-50 text-[#16a34a] text-xs uppercase tracking-wide">
                  ✓ Assinado
                </span>
              )}
            </div>
          </div>

          <div className="p-4 bg-[#F5F7FA] rounded-lg border border-[#E5E9EF]">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircleIcon className="w-5 h-5 text-[#64748b]" />
              <span className="text-sm text-[#64748b]">Documento</span>
            </div>
            <p className="text-sm">Contrato de Subscrição</p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-wrap gap-4">
          <button
            onClick={handleCreateSignature}
            disabled={loading || status === "completed"}
            className="h-11 px-6 rounded-lg bg-[#154a84] text-white hover:bg-[#0f3c6e] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow flex items-center gap-2"
          >
            <PencilSquareIcon className="w-5 h-5" />
            {loading ? "Preparando..." : "Assinar Documento"}
          </button>

          {status === "completed" && (
            <button
              onClick={handleDownloadSigned}
              disabled={loading}
              className="h-11 px-6 rounded-lg bg-white border border-[#154a84] text-[#154a84] hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow flex items-center gap-2"
            >
              <DocumentTextIcon className="w-5 h-5" />
              {loading ? "Baixando..." : "Download Documento Assinado"}
            </button>
          )}
        </div>
      </div>

      {/* Info Card */}
      <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-[#0f3c6e] mb-3">Como Funciona</h3>
        <ul className="space-y-2 text-sm text-[#0f3c6e]">
          <li className="flex items-start gap-2">
            <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>1. Criar Solicitação:</strong> O sistema envia o documento para a DropboxSign
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>2. Assinar Embarcado:</strong> O investidor assina diretamente no portal, sem sair da página
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>3. Download:</strong> Após assinado, o documento é armazenado e disponibilizado para download
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircleIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <span>
              <strong>4. Validade Legal:</strong> Assinaturas eletrônicas têm total validade jurídica no Brasil
            </span>
          </li>
        </ul>
      </div>

      {/* Signature Modal */}
      <SignatureModal
        isOpen={isSignatureModalOpen}
        onClose={() => setIsSignatureModalOpen(false)}
        signatureId={signatureId}
        onSignatureComplete={handleSignatureComplete}
      />
    </div>
  );
}
