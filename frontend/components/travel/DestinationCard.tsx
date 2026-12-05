import React from "react";
import { MapPin, CalendarDays } from "lucide-react";
import { Destination } from "@/types/travel";
import { formatInr } from "@/lib/format";
import { CrowdIndicator } from "./CrowdIndicator";

interface DestinationCardProps {
  destination: Destination;
  selected?: boolean;
  onSelect?: (destination: Destination) => void;
}

export function DestinationCard({
  destination,
  selected = false,
  onSelect,
}: DestinationCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(destination)}
      className={`group text-left rounded-2xl border overflow-hidden transition-all duration-200 bg-white dark:bg-obsidian-900 ${
        selected
          ? "border-saffron-500 ring-1 ring-saffron-500/40"
          : "border-zinc-200 dark:border-white/10 hover:border-zinc-300 dark:hover:border-white/20"
      }`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-zinc-200 dark:bg-obsidian-800">
        <img
          src={destination.imageUrl}
          alt={`${destination.name}, ${destination.state}`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <div className="absolute top-3 right-3">
          <CrowdIndicator level={destination.crowdLevel} />
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold text-white leading-tight">
              {destination.name}
            </h3>
            <p className="text-xs text-zinc-300 flex items-center gap-1 mt-0.5">
              <MapPin className="w-3 h-3 text-saffron-400" />
              {destination.state}
            </p>
          </div>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded-md bg-black/50 text-zinc-100 border border-white/15 backdrop-blur-sm">
            {destination.region}
          </span>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
          {destination.tagline}
        </p>

        <div className="flex items-center justify-between pt-2 border-t border-zinc-100 dark:border-white/5">
          <div>
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Est. 3-day budget*
            </div>
            <div className="text-sm font-mono font-semibold text-zinc-900 dark:text-zinc-100">
              {formatInr(destination.illustrativeWeekendBudgetInr)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 flex items-center justify-end gap-1">
              <CalendarDays className="w-3 h-3" /> Best
            </div>
            <div className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
              {destination.bestMonths.slice(0, 3).join(", ")}
            </div>
          </div>
        </div>
      </div>
    </button>
  );
}
