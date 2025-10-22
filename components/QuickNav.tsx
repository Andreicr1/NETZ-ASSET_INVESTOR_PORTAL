import { useState } from "react";
import {
  Bars3Icon,
  XMarkIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";
import { Button } from "./ui/button";

interface QuickNavProps {
  onNavigate: (page: string) => void;
  currentPage?: string;
}

export function QuickNav({
  onNavigate,
  currentPage,
}: QuickNavProps) {
  const [isOpen, setIsOpen] = useState(false);

  const pages = [
    { id: "dashboard", label: "Dashboard" },
    { id: "subscription", label: "Nova Subscrição (8 steps)" },
    { id: "documents", label: "Documentos" },
    { id: "profile", label: "Perfil" },
    { id: "support", label: "Suporte" },
    { id: "confirmation", label: "Confirmação" },
    { id: "waiting", label: "Página de Espera" },
    { id: "404", label: "Erro 404" },
    { id: "500", label: "Erro 500" },
  ];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {/* Toggle Button */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full w-14 h-14 shadow-lg bg-[#154a84] hover:bg-[#0f3c6e]"
      >
        {isOpen ? (
          <XMarkIcon className="w-6 h-6" />
        ) : (
          <Bars3Icon className="w-6 h-6" />
        )}
      </Button>

      {/* Menu */}
      {isOpen && (
        <div className="absolute bottom-16 right-0 bg-white rounded-xl shadow-2xl border border-[#e5eaf2] p-4 w-64">
          <p className="text-xs text-[#64748b] mb-3 pb-2 border-b border-[#e5eaf2]">
            Navegação Rápida (Demo)
          </p>
          <div className="space-y-1 max-h-96 overflow-y-auto">
            {pages.map((page) => {
              const isActive = currentPage === page.id;
              return (
                <button
                  key={page.id}
                  onClick={() => {
                    onNavigate(page.id);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full text-left px-3 py-2 text-sm rounded-lg transition-colors
                    flex items-center justify-between
                    ${
                      isActive
                        ? "bg-blue-50 text-[#154a84]"
                        : "text-[#0f172a] hover:bg-[#f0f4f8]"
                    }
                  `}
                >
                  <span>{page.label}</span>
                  {isActive && (
                    <CheckIcon className="w-4 h-4 text-[#154a84]" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}