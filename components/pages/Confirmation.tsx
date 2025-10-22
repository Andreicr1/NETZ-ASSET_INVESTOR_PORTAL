import {
  HomeIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { Button } from "../ui/button";

interface ConfirmationProps {
  onNavigate: (page: string) => void;
}

export function Confirmation({
  onNavigate,
}: ConfirmationProps) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl border border-[#e5eaf2] shadow-lg p-8 md:p-12 text-center">
          {/* Success Icon */}
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-12 h-12 text-[#16a34a]" />
          </div>

          {/* Title */}
          <h1 className="mb-4">
            Subscrição Enviada com Sucesso!
          </h1>

          {/* Message */}
          <p className="text-[#64748b] mb-8 max-w-md mx-auto">
            Sua solicitação de subscrição foi recebida com sucesso.
          </p>

          {/* Details Card */}
          <div className="bg-[#f0f4f8] rounded-xl p-6 mb-8 text-left">
            <h3 className="mb-4 text-center">
              Detalhes da Solicitação
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#64748b]">
                  Protocolo:
                </span>
                <span className="text-sm text-[#0f172a]">
                  #SUB-2025-001234
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#64748b]">
                  Data:
                </span>
                <span className="text-sm text-[#0f172a]">
                  17/10/2025 - 14:32
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#64748b]">
                  Status:
                </span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-amber-50 text-amber-700">
                  Em Análise
                </span>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 text-left">
            <h4 className="mb-3 text-[#154a84]">
              Próximos Passos
            </h4>
            <ol className="space-y-2 text-sm text-[#154a84]">
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-[#154a84] text-white rounded-full flex items-center justify-center text-xs">
                  1
                </span>
                <span>
                  Aguarde o email de confirmação com as
                  instruções de pagamento
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-[#154a84] text-white rounded-full flex items-center justify-center text-xs">
                  2
                </span>
                <span>
                  Realize o pagamento conforme as instruções
                  recebidas
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span className="flex-shrink-0 w-5 h-5 bg-[#154a84] text-white rounded-full flex items-center justify-center text-xs">
                  3
                </span>
                <span>
                  Acompanhe o status da sua subscrição no
                  dashboard
                </span>
              </li>
            </ol>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => onNavigate("dashboard")}
              className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
            >
              <HomeIcon className="w-4 h-4" />
              Ver Status da Subscrição
            </Button>
            <Button
              variant="outline"
              className="flex items-center gap-2"
            >
              <ArrowDownTrayIcon className="w-4 h-4" />
              Baixar Comprovante
            </Button>
          </div>

          {/* Support */}
          <div className="mt-8 pt-8 border-t border-[#e5eaf2]">
            <p className="text-sm text-[#64748b]">
              Dúvidas?{" "}
              <button
                onClick={() => onNavigate("support")}
                className="text-[#154a84] hover:underline"
              >
                Entre em contato com o suporte
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}