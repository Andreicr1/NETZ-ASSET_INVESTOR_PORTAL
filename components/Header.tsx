import { Bars3Icon } from "@heroicons/react/24/outline";
import svgPaths from "../imports/svg-edypb64ipw";
// Use the logo from the public folder so it works in dev/build
const imgLogoNetzOffshoreBranco1 = "/Media/Logo%20Netz%20Offshore%20Branco.png";

interface HeaderProps {
  userEmail?: string;
  onLogout: () => void;
  onMenuToggle?: () => void;
  showMenu?: boolean;
}

export function Header({
  userEmail,
  onLogout,
  onMenuToggle,
  showMenu = true,
}: HeaderProps) {
  return (
    <header className="relative bg-[#154a84] h-[60px] w-full">
      <div
        aria-hidden="true"
        className="absolute border-[#e5eaf2] border-[0px_0px_0.667px] border-solid inset-0 pointer-events-none"
      />

      {/* Mobile Menu Button - Only visible on mobile */}
      {showMenu && onMenuToggle && (
        <button
          onClick={onMenuToggle}
          className="lg:hidden absolute left-4 top-1/2 -translate-y-1/2 p-2 hover:bg-white/10 rounded-lg transition-colors z-10"
          aria-label="Abrir menu"
        >
          <Bars3Icon className="w-6 h-6 text-white" />
        </button>
      )}

      {/* Logo - Left side */}
      <div className="absolute h-[50px] left-[32px] top-[calc(50%+0.5px)] translate-y-[-50%] w-[163.283px]">
        <img
          alt="Netz Asset Offshore"
          className="absolute inset-0 max-w-none object-50%-50% object-contain pointer-events-none size-full"
          src={imgLogoNetzOffshoreBranco1}
        />
      </div>

      {/* User Info and Logout - Right side */}
      <div className="absolute right-[32px] top-1/2 -translate-y-1/2 flex gap-[16px] items-center h-[36px]">
        {/* Welcome text */}
        <div className="h-[20px] relative">
          <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[20px]">
            <p className="text-nowrap text-right text-white whitespace-pre">
              {userEmail ? `Bem-vindo, ${userEmail}` : "Bem-vindo"}
            </p>
          </div>
        </div>

        {/* Logout button */}
        <button
          onClick={onLogout}
          className="h-[36px] rounded-[8px] flex gap-[8px] items-center pl-[16px] pr-0 py-0 hover:bg-white/10 transition-colors"
        >
          {/* Icon */}
          <div className="relative shrink-0 size-[16px]">
            <svg
              className="block size-full"
              fill="none"
              preserveAspectRatio="none"
              viewBox="0 0 16 16"
            >
              <path
                d={svgPaths.p335fc800}
                stroke="white"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeOpacity="0.89"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Text */}
          <div className="h-[20px] relative">
            <div className="bg-clip-padding border-0 border-[transparent] border-solid box-border h-[20px]">
              <p className="text-neutral-100 text-nowrap whitespace-pre">
                Sair
              </p>
            </div>
          </div>
        </button>
      </div>
    </header>
  );
}