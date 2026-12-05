import React from "react";
import { Bookmark, Calendar, Users } from "lucide-react";
import { SavedTrip } from "@/types/travel";
import { formatInr } from "@/lib/format";
import { CrowdIndicator } from "./CrowdIndicator";

interface SavedItineraryCardProps {
  trip: SavedTrip;
  onInspect?: (trip: SavedTrip) => void;
}

export function SavedItineraryCard({ trip, onInspect }: SavedItineraryCardProps) {
  const perPerson = Math.round(trip.illustrativeTotalInr / Math.max(trip.travelers, 1));

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-4 flex flex-col justify-between gap-4 hover:border-zinc-300 dark:hover:border-white/20 transition-colors">
      <div>
        <div className="flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-saffron-600 dark:text-saffron-400">
            <Bookmark className="w-3 h-3" /> Sample Saved Trip
          </span>
          <CrowdIndicator level={trip.crowdLevel} compact />
        </div>
        <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-2">
          {trip.title}
        </h4>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
          {trip.destination}, {trip.state} • {trip.days} Days
        </p>
      </div>

      <div className="pt-3 border-t border-zinc-100 dark:border-white/5 flex items-center justify-between">
        <div>
          <div className="text-xs font-mono font-semibold text-zinc-900 dark:text-zinc-100">
            {formatInr(perPerson)}
            <span className="text-[10px] font-sans font-normal text-zinc-500"> /person*</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            <span className="flex items-center gap-1">
              <Users className="w-3 h-3" /> {trip.travelers}
            </span>
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" /> {trip.bestMonth}
            </span>
          </div>
        </div>
        {onInspect && (
          <button
            type="button"
            onClick={() => onInspect(trip)}
            className="text-xs font-medium px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 dark:hover:bg-obsidian-800 text-zinc-700 dark:text-zinc-200 transition-colors"
          >
            Preview
          </button>
        )}
      </div>
    </div>
  );
}
