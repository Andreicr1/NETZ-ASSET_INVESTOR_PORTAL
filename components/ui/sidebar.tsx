import {
  HomeIcon,
  DocumentTextIcon,
  UserIcon,
  QuestionMarkCircleIcon,
  PlusCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import type { AppPage } from "../../hooks/use-app-flow";

interface SidebarProps {
  activePage: AppPage;
  onNavigate: (page: AppPage) => void;
  isOpen: boolean;
  onClose: () => void;
}

export function Sidebar({
  activePage,
  onNavigate,
  isOpen,
  onClose,
}: SidebarProps) {
  const menuItems: Array<{ id: AppPage; label: string; icon: typeof HomeIcon }> = [
    { id: "dashboard", label: "Dashboard", icon: HomeIcon },
    {
      id: "subscription",
      label: "Nova Subscrição",
      icon: PlusCircleIcon,
    },
    {
      id: "documents",
      label: "Documentos",
      icon: DocumentTextIcon,
    },
    { id: "profile", label: "Perfil", icon: UserIcon },
    {
      id: "support",
      label: "Suporte",
      icon: QuestionMarkCircleIcon,
    },
  ];

  const handleNavigate = (page: AppPage) => {
    onNavigate(page);
    if (window.innerWidth < 768) {
      onClose();
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-full w-[280px] z-50
          bg-gradient-to-b from-[#0f3c6e] to-[#154a84]
          transition-transform duration-300 ease-in-out
          lg:translate-x-0
          ${isOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Close button - Mobile only */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 lg:hidden text-white/80 hover:text-white"
          aria-label="Fechar menu"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        {/* Logo */}
        <div className="p-8 border-b border-white/10">
          <h1 className="text-white text-2xl tracking-tight">
            NETZ ASSET
          </h1>
          <p className="text-white/70 text-sm mt-1">
            Private Credit Fund
          </p>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activePage === item.id;

              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleNavigate(item.id)}
                    className={`
                      w-full flex items-center gap-3 px-4 py-3 rounded-lg
                      transition-all duration-300
                      ${
                        isActive
                          ? "bg-white/10 text-white border-l-4 border-[#154a84] pl-3"
                          : "text-white/80 hover:bg-white/5 hover:text-white border-l-4 border-transparent"
                      }
                    `}
                  >
                    <Icon className="w-5 h-5 flex-shrink-0" />
                    <span>{item.label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Footer */}
        <div className="absolute bottom-0 left-0 right-0 p-6 border-t border-white/10">
          <p className="text-white/50 text-xs text-center">
            © 2025 Netz Asset
          </p>
        </div>
      </aside>
    </>
  );
}

