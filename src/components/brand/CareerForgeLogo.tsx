import { cn } from "@/lib/utils";
import { BRAND } from "@/lib/constants";

interface CareerForgeLogoProps {
  variant?: "default" | "light";
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_MAP = {
  sm: { icon: "h-8 w-8", wordmark: "text-lg", tagline: "text-[10px]" },
  md: { icon: "h-9 w-9", wordmark: "text-xl", tagline: "text-[10px]" },
  lg: { icon: "h-11 w-11", wordmark: "text-2xl", tagline: "text-[11px]" },
} as const;

export function CareerForgeLogo({
  variant = "default",
  showTagline = false,
  size = "md",
  className,
}: CareerForgeLogoProps) {
  const s = SIZE_MAP[size];
  const isLight = variant === "light";

  return (
    <span className={cn("inline-flex items-center gap-2.5 select-none", className)}>
      <svg
        className={cn(s.icon, "shrink-0")}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="64"
          height="64"
          rx="14"
          fill={isLight ? "#122B52" : "#0B1F3A"}
          stroke={isLight ? "#2563EB" : "none"}
          strokeWidth={isLight ? "2" : "0"}
        />
        {/* Open book symbol */}
        <path
          d="M14 44.5C19 42.5 25.5 42.5 32 45.5C38.5 42.5 45 42.5 50 44.5V35.5C45 33.5 38.5 33.5 32 36.5C25.5 33.5 19 33.5 14 35.5V44.5Z"
          fill="#FFFFFF"
          fillOpacity="0.96"
        />
        <path
          d="M32 36.5V45.5"
          stroke="#0B1F3A"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Graduation cap */}
        <path d="M32 16L13 24.5L32 33L51 24.5L32 16Z" fill="#2563EB" />
        <path
          d="M21 28.5V33.2C21 33.2 25.5 35.5 32 35.5C38.5 35.5 43 33.2 43 33.2V28.5"
          stroke="#60A5FA"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Tassel */}
        <path
          d="M51 24.5V34"
          stroke="#60A5FA"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <circle cx="51" cy="35" r="2.2" fill="#60A5FA" />
        {/* Upward growth concept chevron */}
        <path
          d="M26 51.5L32 47.5L38 51.5"
          stroke="#3B82F6"
          strokeWidth="2.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            s.wordmark,
            "font-display font-extrabold tracking-tight",
            isLight ? "text-white" : "text-navy-900"
          )}
        >
          Career
          <span className={isLight ? "text-electric-400" : "text-electric-600"}>
            Forge
          </span>
        </span>
        {showTagline && (
          <span
            className={cn(
              s.tagline,
              "mt-1 font-medium tracking-wide",
              isLight ? "text-slate-300" : "text-slate-500"
            )}
          >
            {BRAND.tagline}
          </span>
        )}
      </span>
    </span>
  );
}
