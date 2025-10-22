interface FormHeaderProps {
  title: string;
  subtitle: string;
}

export function FormHeader({ title, subtitle }: FormHeaderProps) {
  return (
    <div className="flex flex-col gap-2 items-center w-full mb-8">
      <h1 className="text-center">{title}</h1>
      <p className="text-center">{subtitle}</p>
    </div>
  );
}