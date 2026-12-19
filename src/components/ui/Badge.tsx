import { cn } from "@/lib/utils";

type BadgeVariant = "blue" | "navy" | "neutral" | "success" | "amber";

const VARIANT_CLASSES: Record<BadgeVariant, string> = {
  blue: "bg-electric-50 text-electric-700 border-electric-200",
  navy: "bg-navy-900 text-white border-navy-900",
  neutral: "bg-slate-100 text-slate-700 border-slate-200",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200",
  amber: "bg-amber-50 text-amber-800 border-amber-200",
};

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

export function Badge({ children, variant = "blue", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold tracking-tight",
        VARIANT_CLASSES[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
