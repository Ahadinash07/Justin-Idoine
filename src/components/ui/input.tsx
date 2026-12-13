import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-sm border border-[#111827]/15 bg-white px-3.5 py-2 text-sm text-[#242424] placeholder:text-[#242424]/45 transition-colors focus-visible:outline-none focus-visible:border-[#111827] focus-visible:ring-1 focus-visible:ring-[#D6B77A] disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
