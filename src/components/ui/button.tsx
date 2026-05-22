import * as React from "react";
import { cn } from "@/lib/utils";

const variants = {
  primary:
    "bg-slate-950 text-white shadow-[0_12px_32px_rgba(15,23,42,0.16)] hover:bg-slate-800",
  secondary:
    "bg-white/80 text-slate-900 ring-1 ring-slate-200 hover:bg-white",
  ghost: "bg-transparent text-slate-700 hover:bg-white/70",
  danger:
    "bg-rose-600 text-white shadow-[0_12px_32px_rgba(225,29,72,0.18)] hover:bg-rose-500",
  teal:
    "bg-teal-700 text-white shadow-[0_12px_32px_rgba(15,118,110,0.18)] hover:bg-teal-600"
} as const;

const sizes = {
  sm: "h-9 rounded-xl px-3 text-sm",
  md: "h-11 rounded-2xl px-4 text-sm",
  lg: "h-12 rounded-2xl px-5 text-sm"
} as const;

export type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-medium transition disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    />
  );
}
