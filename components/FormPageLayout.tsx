import { Header } from "./Header";

interface FormPageLayoutProps {
  children: React.ReactNode;
  onLogout: () => void;
  showHeader?: boolean;
  showFooter?: boolean;
}

export function FormPageLayout({
  children,
  onLogout,
  showHeader = true,
  showFooter = true,
}: FormPageLayoutProps) {
  return (
    <div className="min-h-screen bg-[#FAFBFC] flex flex-col">
      {showHeader && (
        <Header onLogout={onLogout} showMenu={false} />
      )}

      <main className="flex-1 flex items-start justify-center p-8">
        <div className="w-full max-w-[1152px]">
          {children}
        </div>
      </main>

      {showFooter && (
        <footer className="bg-[#154a84] h-[38px] flex items-center justify-center border-t border-[#E5EAF2]">
          <p className="text-sm text-white">
            Netz Asset Offshore - Todos os direitos reservados
          </p>
        </footer>
      )}
    </div>
  );
}
