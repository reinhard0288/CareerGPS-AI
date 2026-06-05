import * as React from "react";
import { cn } from "../../lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "destructive" | "outline" | "success" | "warning" | "info";
  className?: string;
  children?: React.ReactNode;
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-hidden focus:ring-2 focus:ring-slate-950 focus:ring-offset-2",
        {
          "border-transparent bg-slate-900 text-slate-50 hover:bg-slate-900/80": variant === "default",
          "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-100/80": variant === "secondary",
          "border-transparent bg-rose-50 text-rose-700 border-rose-100": variant === "destructive",
          "text-slate-950 border-slate-200": variant === "outline",
          "border-transparent bg-emerald-50 text-emerald-800 border-emerald-100": variant === "success",
          "border-transparent bg-amber-50 text-amber-800 border-amber-100": variant === "warning",
          "border-transparent bg-blue-50 text-blue-800 border-blue-100": variant === "info",
        },
        className
      )}
      {...props}
    />
  );
}

export { Badge };
