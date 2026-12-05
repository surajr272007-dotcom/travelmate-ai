import React from "react";
import { CrowdLevel } from "@/types/travel";

interface CrowdIndicatorProps {
  level: CrowdLevel;
  compact?: boolean;
}

const CROWD_CONFIG: Record<
  CrowdLevel,
  { bars: number; color: string; bg: string; label: string }
> = {
  Low: {
    bars: 1,
    color: "text-emerald-600 dark:text-emerald-400",
    bg: "bg-emerald-500/10 border-emerald-500/20",
    label: "Low Crowd",
  },
  Moderate: {
    bars: 2,
    color: "text-saffron-600 dark:text-saffron-400",
    bg: "bg-saffron-500/10 border-saffron-500/20",
    label: "Moderate",
  },
  High: {
    bars: 3,
    color: "text-orange-600 dark:text-orange-400",
    bg: "bg-orange-500/10 border-orange-500/20",
    label: "High Crowd",
  },
  Peak: {
    bars: 4,
    color: "text-rose-600 dark:text-rose-400",
    bg: "bg-rose-500/10 border-rose-500/20",
    label: "Peak Rush",
  },
};

export function CrowdIndicator({ level, compact = false }: CrowdIndicatorProps) {
  const cfg = CROWD_CONFIG[level];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border ${cfg.bg} ${cfg.color}`}
      title={`Illustrative crowd pattern: ${cfg.label}`}
    >
      <span className="flex items-end gap-0.5 h-3" aria-hidden="true">
        {[1, 2, 3, 4].map((bar) => (
          <span
            key={bar}
            className={`w-0.5 rounded-sm transition-colors ${
              bar <= cfg.bars
                ? "bg-current"
                : "bg-zinc-300 dark:bg-zinc-700"
            }`}
            style={{ height: `${bar * 25}%` }}
          />
        ))}
      </span>
      {!compact && <span>{cfg.label}</span>}
    </span>
  );
}
