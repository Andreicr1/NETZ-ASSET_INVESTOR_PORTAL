interface ActionCardProps {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  onClick: () => void;
  variant?: "primary" | "secondary";
}

export function ActionCard({
  title,
  description,
  icon: Icon,
  onClick,
  variant = "secondary",
}: ActionCardProps) {
  return (
    <button
      onClick={onClick}
      className={`
        w-full text-left transition-all duration-200 rounded-xl shadow-sm hover:shadow-md
        ${
          variant === "primary"
            ? "bg-gradient-to-br from-[#0f3c6e] to-[#154a84] border border-[#1E3A5F] hover:border-[#0f3c6e]"
            : "bg-white border border-[#E5E9EF] hover:border-[#D1D9E3]"
        }
      `}
    >
      <div className="p-6 flex flex-col items-center text-center gap-4">
        {/* Icon Container */}
        <div
          className={`
            w-12 h-12 rounded-lg flex items-center justify-center
            ${
              variant === "primary"
                ? "bg-white/10"
                : "bg-[#EDF1F5]"
            }
          `}
        >
          <Icon
            className={`w-6 h-6 ${variant === "primary" ? "text-white" : "text-[#1E3A5F]"}`}
          />
        </div>

        {/* Title */}
        <h2
          className={
            variant === "primary"
              ? "text-white"
              : ""
          }
        >
          {title}
        </h2>

        {/* Description */}
        <p
          className={variant === "primary" ? "text-white/90" : ""}
        >
          {description}
        </p>
      </div>
    </button>
  );
}