import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[120px] w-full rounded-3xl border border-slate-300 bg-white/85 px-4 py-3 text-sm outline-none placeholder:text-slate-400 focus:border-teal-700",
          className,
        )}
        {...props}
      />
    );
  },
);
Textarea.displayName = "Textarea";
