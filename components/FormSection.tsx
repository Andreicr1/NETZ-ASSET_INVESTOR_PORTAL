interface FormSectionProps {
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  children: React.ReactNode;
}

export function FormSection({ icon: Icon, title, subtitle, children }: FormSectionProps) {
  return (
    <div className="flex flex-col gap-6 w-full">
      <div className="flex items-center gap-3">
        <div className="bg-blue-50 rounded-lg p-3 shrink-0">
          <Icon className="w-6 h-6 text-[#154a84]" />
        </div>
        <div>
          <h3>{title}</h3>
          <p>{subtitle}</p>
        </div>
      </div>
      {children}
    </div>
  );
}
