import { ChevronLeftIcon, ChevronRightIcon, DocumentTextIcon } from "@heroicons/react/24/outline";

interface FormFooterProps {
  onBack?: () => void;
  onNext?: () => void;
  onSave?: () => void;
  backLabel?: string;
  nextLabel?: string;
  showSave?: boolean;
  disableNext?: boolean;
  disableBack?: boolean;
}

export function FormFooter({
  onBack,
  onNext,
  onSave,
  backLabel = "Anterior",
  nextLabel = "Próximo",
  showSave = false,
  disableNext = false,
  disableBack = false,
}: FormFooterProps) {
  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Navigation Buttons */}
      <div className="flex items-center justify-between w-full">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            disabled={disableBack}
            className="h-11 rounded-lg px-6 flex items-center gap-3 bg-white border border-[#D1D9E3] hover:bg-[#F5F7FA] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow"
          >
            <ChevronLeftIcon className="w-4 h-4 text-[#1A2332]" />
            <span className="text-[#1A2332]">{backLabel}</span>
          </button>
        ) : (
          <div />
        )}

        {onNext && (
          <button
            type="button"
            onClick={onNext}
            disabled={disableNext}
            className="h-11 rounded-lg px-6 flex items-center gap-3 bg-[#154a84] hover:bg-[#0f3c6e] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 shadow-sm hover:shadow"
          >
            <span className="text-white">{nextLabel}</span>
            <ChevronRightIcon className="w-4 h-4 text-white" />
          </button>
        )}
      </div>

      {/* Save Progress Button */}
      {showSave && onSave && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={onSave}
            className="h-11 rounded-lg px-6 flex items-center gap-3 bg-white border border-[#154a84] hover:bg-blue-50 transition-all duration-200 shadow-sm hover:shadow"
          >
            <DocumentTextIcon className="w-4 h-4 text-[#154a84]" />
            <span className="text-[#154a84]">Salvar Progresso</span>
          </button>
        </div>
      )}
    </div>
  );
}