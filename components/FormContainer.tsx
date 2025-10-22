interface FormContainerProps {
  children: React.ReactNode;
}

export function FormContainer({ children }: FormContainerProps) {
  return (
    <div className="bg-[#FAFBFC] border-2 border-[#E5EAF2] rounded-lg p-8 shadow-[0px_1px_4px_0px_inset_rgba(12,12,13,0.05)]">
      {children}
    </div>
  );
}
