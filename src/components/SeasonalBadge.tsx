import { Sparkles } from "lucide-react";

type SeasonalBadgeProps = {
  className?: string;
};

export function SeasonalBadge({ className = "" }: SeasonalBadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full bg-[#B5264E] px-2.5 py-1 text-xs font-bold tracking-wide text-white shadow-sm ${className}`}
    >
      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
      De temporada
    </span>
  );
}
