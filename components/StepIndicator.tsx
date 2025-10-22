import { CheckCircleIcon } from "@heroicons/react/24/solid";

interface Step {
  number: number;
  title: string;
  description: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
}

export function StepIndicator({
  steps,
  currentStep,
}: StepIndicatorProps) {
  return (
    <div className="bg-white border-2 border-[#E5EAF2] rounded-lg p-6 shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)] mb-8">
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute top-6 left-0 right-0 h-1 bg-[#E5EAF2]">
          <div
            className="h-full bg-green-600 transition-all duration-500"
            style={{
              width: `${((currentStep - 1) / (steps.length - 1)) * 100}%`,
            }}
          />
        </div>

        {/* Steps */}
        <div className="relative flex justify-between">
          {steps.map((step) => {
            const isActive = currentStep === step.number;
            const isCompleted = currentStep > step.number;

            return (
              <div
                key={step.number}
                className="flex flex-col items-center"
                style={{ width: `${100 / steps.length}%` }}
              >
                {/* Circle */}
                <div
                  className={`
                    w-12 h-12 rounded-full flex items-center justify-center mb-2 z-10 border-2
                    transition-all duration-300
                    ${isActive ? "bg-[#154a84] border-[#154a84] text-white shadow-[0px_0px_0px_4px_#DBEAFE]" : ""}
                    ${isCompleted ? "bg-green-600 border-green-600 text-white" : ""}
                    ${!isActive && !isCompleted ? "bg-white border-[#E5EAF2] text-slate-500" : ""}
                  `}
                >
                  {isCompleted ? (
                    <CheckCircleIcon className="w-6 h-6" />
                  ) : (
                    <span className="text-base">
                      {step.number}
                    </span>
                  )}
                </div>
                
                {/* Labels */}
                <div className="text-center max-w-[120px]">
                  <p
                    className={`text-sm mb-1 ${isActive ? "text-slate-900" : "text-slate-500"}`}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-slate-500 hidden md:block">
                    {step.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
