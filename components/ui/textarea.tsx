import * as React from "react";

import { cn } from "./utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full border-2 px-4 py-2 text-base bg-white transition-all outline-none placeholder:text-slate-600 disabled:cursor-not-allowed disabled:opacity-50 rounded-lg",
        "border-[#D1D9E3] focus:border-[#1E3A5F] focus:ring-2 focus:ring-[#154a84]/20",
        "aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/20",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
