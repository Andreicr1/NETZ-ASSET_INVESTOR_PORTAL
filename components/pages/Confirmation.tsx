import {
  HomeIcon,
  ArrowDownTrayIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import type { AppPage } from "../../hooks/use-app-flow";
import { Button } from "../ui/button";

interface ConfirmationProps {
  onNavigate: (page: AppPage) => void;
}

export function Confirmation({ onNavigate }: ConfirmationProps) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl border border-[#e5eaf2] shadow-lg p-8 md:p-12 text-center">
          <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircleIcon className="w-12 h-12 text-[#16a34a]" />
          </div>

          <h1 className="mb-4">Subscricao enviada com sucesso!</h1>

          <p className="text-[#64748b] mb-8 max-w-md mx-auto">
            Recebemos sua solicitacao e iniciaremos a analise assim que possivel.
          </p>

          <div className="bg-[#f0f4f8] rounded-xl p-6 mb-8 text-left">
            <h3 className="mb-4 text-center">Detalhes da solicitacao</h3>
            <div className="space-y-3 text-sm">
              <InfoRow label="Protocolo" value="#SUB-2025-001234" />
              <InfoRow label="Data" value="17/10/2025 - 14:32" />
              <div className="flex justify-between items-center">
                <span className="text-sm text-[#64748b]">Status</span>
                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs bg-amber-50 text-amber-700">
                  Em analise
                </span>
              </div>
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8 text-left">
            <h4 className="mb-3 text-[#154a84]">Proximos passos</h4>
            <ol className="space-y-2 text-sm text-[#154a84]">
              <StepItem index={1}>
                Aguarde o email de confirmacao com as instrucoes de pagamento.
              </StepItem>
              <StepItem index={2}>
                Realize o pagamento conforme as orientacoes recebidas.
              </StepItem>
              <StepItem index={3}>
                Acompanhe o status da sua solicitacao no dashboard.
              </StepItem>
            </ol>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={() => onNavigate("dashboard")}
              className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
            >
              <HomeIcon className="w-4 h-4" />
              Ver status da subscricao
            </Button>
            <Button variant="outline" className="flex items-center gap-2">
              <ArrowDownTrayIcon className="w-4 h-4" />
              Baixar comprovante
            </Button>
          </div>

          <div className="mt-8 pt-8 border-t border-[#e5eaf2]">
            <p className="text-sm text-[#64748b]">
              Duvidas?{" "}
              <button
                onClick={() => onNavigate("support")}
                className="text-[#154a84] hover:underline"
              >
                Fale com a equipe de suporte
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-sm text-[#64748b]">{label}:</span>
      <span className="text-sm text-[#0f172a]">{value}</span>
    </div>
  );
}

function StepItem({
  index,
  children,
}: {
  index: number;
  children: React.ReactNode;
}) {
  return (
    <li className="flex items-start gap-2">
      <span className="flex-shrink-0 w-5 h-5 bg-[#154a84] text-white rounded-full flex items-center justify-center text-xs">
        {index}
      </span>
      <span>{children}</span>
    </li>
  );
}
