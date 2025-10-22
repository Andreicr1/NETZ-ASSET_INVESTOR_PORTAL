import {
  HomeIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
} from "@heroicons/react/24/outline";
import { Button } from "../ui/button";
import type { AppPage } from "../../hooks/use-app-flow";

interface Error500Props {
  onNavigate: (page: AppPage) => void;
}

export function Error500({ onNavigate }: Error500Props) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Error Icon */}
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-8">
          <ExclamationTriangleIcon className="w-12 h-12 text-[#dc2626]" />
        </div>

        {/* Error Number */}
        <div className="mb-6">
          <h1 className="text-6xl md:text-8xl bg-gradient-to-r from-[#dc2626] to-[#ef4444] bg-clip-text text-transparent">
            500
          </h1>
        </div>

        {/* Message */}
        <h2 className="mb-4">Erro Interno do Servidor</h2>
        <p className="text-[#64748b] mb-8 max-w-md mx-auto">
          Ops! Algo deu errado do nosso lado. Nossa equipe já
          foi notificada e está trabalhando para resolver o
          problema.
        </p>

        {/* Details */}
        <div className="bg-white rounded-xl border border-[#e5eaf2] p-6 mb-8 max-w-md mx-auto">
          <div className="space-y-3 text-left">
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#64748b]">
                Código do Erro:
              </span>
              <span className="text-[#0f172a] font-mono">
                ERR_INTERNAL_500
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#64748b]">Horário:</span>
              <span className="text-[#0f172a]">
                17/10/2025 - 14:32:15
              </span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-[#64748b]">
                ID de Rastreamento:
              </span>
              <span className="text-[#0f172a] font-mono">
                #a1b2c3d4e5
              </span>
            </div>
          </div>
        </div>

        {/* What to do */}
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 text-left max-w-md mx-auto">
          <h3 className="mb-3 text-[#154a84]">
            O que você pode fazer:
          </h3>
          <ul className="space-y-2 text-sm text-[#154a84]">
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                Aguarde alguns minutos e tente novamente
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Atualize a página (F5)</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>Limpe o cache do navegador</span>
            </li>
            <li className="flex items-start gap-2">
              <span>•</span>
              <span>
                Entre em contato com o suporte se o problema
                persistir
              </span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Recarregar Página
          </Button>
          <Button
            onClick={() => onNavigate("dashboard")}
            variant="outline"
            className="flex items-center gap-2"
          >
            <HomeIcon className="w-4 h-4" />
            Ir para Dashboard
          </Button>
        </div>

        {/* Support */}
        <div className="mt-8">
          <p className="text-sm text-[#64748b]">
            Problema persistindo?{" "}
            <button
              onClick={() => onNavigate("support")}
              className="text-[#154a84] hover:underline"
            >
              Contate o suporte técnico
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}
