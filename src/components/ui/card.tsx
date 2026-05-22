import { cn } from "@/lib/utils";

export function Card({
  className,
  children
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-[28px] border border-white/70 bg-white/75 backdrop-blur-xl shadow-[0_18px_70px_rgba(15,23,42,0.08)]",
        className
      )}
    >
      {children}
    </div>
  );
}
