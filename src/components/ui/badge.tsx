import { cn } from "@/lib/utils";

const styles = {
  neutral: "bg-slate-900/6 text-slate-700 ring-slate-300/70",
  success: "bg-emerald-500/10 text-emerald-800 ring-emerald-200",
  warning: "bg-amber-500/12 text-amber-800 ring-amber-200",
  danger: "bg-rose-500/12 text-rose-800 ring-rose-200",
  info: "bg-teal-500/10 text-teal-800 ring-teal-200"
} as const;

export function Badge({
  tone = "neutral",
  children
}: {
  tone?: keyof typeof styles;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-medium ring-1 ring-inset",
        styles[tone]
      )}
    >
      {children}
    </span>
  );
}
