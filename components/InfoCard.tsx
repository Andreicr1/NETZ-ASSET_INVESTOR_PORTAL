interface InfoCardProps {
  title: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  subtitle?: string;
  variant?: "default" | "success" | "warning" | "danger";
}

export function InfoCard({
  title,
  value,
  icon: Icon,
  subtitle,
  variant = "default",
}: InfoCardProps) {
  const variantStyles = {
    default:
      "border-[#E5E9EF] bg-white",
    success:
      "border-[#16a34a]/20 bg-white",
    warning:
      "border-orange-500/20 bg-white",
    danger:
      "border-[#dc2626]/20 bg-white",
  };

  const iconStyles = {
    default: "text-[#1E3A5F] bg-[#EDF1F5]",
    success: "text-[#16a34a] bg-green-50",
    warning: "text-orange-600 bg-orange-50",
    danger: "text-[#dc2626] bg-red-50",
  };

  return (
    <div
      className={`border rounded-xl shadow-sm hover:shadow-md transition-all duration-200 ${variantStyles[variant]}`}
    >
      <div className="p-6">
        <div className="flex items-start justify-between mb-4">
          <p className="uppercase tracking-wide">
            {title}
          </p>
          <div
            className={`p-2.5 rounded-lg ${iconStyles[variant]}`}
          >
            <Icon className="w-5 h-5" />
          </div>
        </div>
        <p className="text-3xl mb-1">{value}</p>
        {subtitle && (
          <p className="text-xs text-[#64748b]">{subtitle}</p>
        )}
      </div>
    </div>
  );
}