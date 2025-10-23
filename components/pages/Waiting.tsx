import {
  ClockIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import { CheckCircleIcon } from "@heroicons/react/24/solid";
import { Button } from "../ui/button";
import type { AppPage } from "../../hooks/use-app-flow";

interface WaitingProps {
  onNavigate: (page: AppPage) => void;
}

export function Waiting({ onNavigate }: WaitingProps) {
  const steps = [
    { label: "SubscriÃ§Ã£o recebida", completed: true },
    { label: "Documentos em anÃ¡lise", completed: true },
    {
      label: "VerificaÃ§Ã£o de compliance",
      completed: false,
      current: true,
    },
    { label: "AprovaÃ§Ã£o final", completed: false },
    { label: "ConfirmaÃ§Ã£o de pagamento", completed: false },
  ];

  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl border border-[#e5eaf2] shadow-lg p-8 md:p-12">
          {/* Icon */}
          <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <ClockIcon className="w-10 h-10 text-[#154a84]" />
          </div>

          {/* Title */}
          <h1 className="mb-4 text-center">
            SubscriÃ§Ã£o em AnÃ¡lise
          </h1>

          {/* Message */}
          <p className="text-[#64748b] mb-8 text-center max-w-md mx-auto">
            Sua solicitaÃ§Ã£o de subscriÃ§Ã£o estÃ¡ sendo processada.
            Estamos analisando seus documentos e informaÃ§Ãµes.
          </p>

          {/* Progress Steps */}
          <div className="mb-8">
            <div className="space-y-4">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                    step.current
                      ? "bg-blue-50 border border-blue-200"
                      : "bg-[#f0f4f8]"
                  }`}
                >
                  <div className="flex-shrink-0">
                    {step.completed ? (
                      <div className="w-8 h-8 bg-[#16a34a] rounded-full flex items-center justify-center">
                        <CheckCircleIcon className="w-5 h-5 text-white" />
                      </div>
                    ) : step.current ? (
                      <div className="w-8 h-8 bg-[#154a84] rounded-full flex items-center justify-center">
                        <ArrowPathIcon className="w-5 h-5 text-white animate-spin" />
                      </div>
                    ) : (
                      <div className="w-8 h-8 bg-white border-2 border-[#e5eaf2] rounded-full flex items-center justify-center">
                        <span className="text-[#64748b] text-sm">
                          {index + 1}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1">
                    <p
                      className={`text-sm ${step.current ? "text-[#154a84]" : step.completed ? "text-[#0f172a]" : "text-[#64748b]"}`}
                    >
                      {step.label}
                    </p>
                  </div>
                  {step.completed && (
                    <span className="text-xs text-[#16a34a]">
                      ConcluÃ­do
                    </span>
                  )}
                  {step.current && (
                    <span className="text-xs text-[#154a84]">
                      Em andamento...
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Estimated Time */}
          <div className="bg-[#f0f4f8] rounded-xl p-6 mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-[#64748b]">
                Tempo estimado:
              </span>
              <span className="text-sm text-[#0f172a]">
                24-48 horas
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-[#64748b]">
                Protocolo:
              </span>
              <span className="text-sm text-[#0f172a] font-mono">
                #SUB-2025-001234
              </span>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-8">
            <h3 className="mb-3 text-[#154a84]">
              Enquanto aguarda:
            </h3>
            <ul className="space-y-2 text-sm text-[#154a84]">
              <li className="flex items-start gap-2">
                <span>â€¢</span>
                <span>
                  Verifique se todos os documentos foram
                  enviados corretamente
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span>â€¢</span>
                <span>
                  Fique atento ao seu email para atualizaÃ§Ãµes
                </span>
              </li>
              <li className="flex items-start gap-2">
                <span>â€¢</span>
                <span>
                  Entre em contato conosco se tiver dÃºvidas
                </span>
              </li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-4">
            <Button
              onClick={() => onNavigate("dashboard")}
              className="flex-1 bg-[#154a84] hover:bg-[#0f3c6e]"
            >
              Voltar ao Dashboard
            </Button>
            <Button
              onClick={() => onNavigate("support")}
              variant="outline"
              className="flex-1"
            >
              Falar com Suporte
            </Button>
          </div>

          {/* Notification */}
          <div className="mt-6 pt-6 border-t border-[#e5eaf2] text-center">
            <p className="text-sm text-[#64748b]">
              VocÃª receberÃ¡ um email assim que sua subscriÃ§Ã£o
              for processada
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

