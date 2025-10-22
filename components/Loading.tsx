import { ArrowPathIcon } from "@heroicons/react/24/outline";

interface LoadingProps {
  fullScreen?: boolean;
  message?: string;
}

export function Loading({
  fullScreen = false,
  message = "Carregando...",
}: LoadingProps) {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
        <div className="text-center">
          <ArrowPathIcon className="w-12 h-12 text-[#154a84] animate-spin mx-auto mb-4" />
          <p className="text-[#64748b]">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <ArrowPathIcon className="w-8 h-8 text-[#154a84] animate-spin mx-auto mb-3" />
        <p className="text-sm text-[#64748b]">{message}</p>
      </div>
    </div>
  );
}