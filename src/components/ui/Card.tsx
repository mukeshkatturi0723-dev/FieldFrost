import { cn } from "@/lib/utils";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className, hover = false }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-slate-200/90 bg-white shadow-card",
        hover &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:border-electric-200 hover:shadow-card-hover",
        className
      )}
    >
      {children}
    </div>
  );
}
