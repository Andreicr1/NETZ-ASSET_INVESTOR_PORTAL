import {
  HomeIcon,
  ArrowLeftIcon,
} from "@heroicons/react/24/outline";
import { Button } from "../ui/button";
import type { AppPage } from "../../hooks/use-app-flow";

interface Error404Props {
  onNavigate: (page: AppPage) => void;
}

export function Error404({ onNavigate }: Error404Props) {
  return (
    <div className="min-h-[calc(100vh-200px)] flex items-center justify-center p-4">
      <div className="max-w-2xl w-full text-center">
        {/* Error Number */}
        <div className="mb-8">
          <h1 className="text-[120px] md:text-[180px] leading-none bg-gradient-to-r from-[#0f3c6e] to-[#154a84] bg-clip-text text-transparent">
            404
          </h1>
        </div>

        {/* Message */}
        <h2 className="mb-4">Página Não Encontrada</h2>
        <p className="text-[#64748b] mb-8 max-w-md mx-auto">
          Desculpe, a página que você está procurando não existe
          ou foi movida para outro endereço.
        </p>

        {/* Suggestions */}
        <div className="bg-white rounded-xl border border-[#e5eaf2] p-6 mb-8 text-left max-w-md mx-auto">
          <h3 className="mb-4 text-center">Sugestões:</h3>
          <ul className="space-y-2 text-sm text-[#64748b]">
            <li className="flex items-start gap-2">
              <span className="text-[#154a84]">•</span>
              <span>
                Verifique se o endereço foi digitado
                corretamente
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#154a84]">•</span>
              <span>
                Volte à página anterior e tente novamente
              </span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-[#154a84]">•</span>
              <span>
                Acesse o dashboard para navegar pelo portal
              </span>
            </li>
          </ul>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={() => onNavigate("dashboard")}
            className="flex items-center gap-2 bg-[#154a84] hover:bg-[#0f3c6e]"
          >
            <HomeIcon className="w-4 h-4" />
            Ir para Dashboard
          </Button>
          <Button
            onClick={() => window.history.back()}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Voltar
          </Button>
        </div>

        {/* Help */}
        <div className="mt-8">
          <p className="text-sm text-[#64748b]">
            Precisa de ajuda?{" "}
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
  );
}
