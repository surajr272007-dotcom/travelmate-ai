import React from "react";
import { Calendar } from "lucide-react";
import { MonthRecommendation, SeasonRating } from "@/types/travel";

interface BestMonthRecommendationProps {
  destinationName: string;
  calendar: MonthRecommendation[];
}

const RATING_STYLES: Record<SeasonRating, string> = {
  best: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  good: "bg-zinc-100 dark:bg-obsidian-800 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-white/10",
  crowded: "bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/25",
  offseason: "bg-sky-500/10 text-sky-700 dark:text-sky-300 border-sky-500/25",
};

export function BestMonthRecommendation({
  destinationName,
  calendar,
}: BestMonthRecommendationProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-saffron-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Best Months to Visit — {destinationName}
          </h3>
        </div>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Illustrative seasonality
        </span>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
        {calendar.map((item) => (
          <div
            key={item.month}
            title={item.note}
            className={`rounded-xl border px-2.5 py-2 text-center transition-colors ${RATING_STYLES[item.rating]}`}
          >
            <div className="text-xs font-semibold">{item.month}</div>
            <div className="text-[10px] opacity-80 capitalize mt-0.5">
              {item.rating === "offseason" ? "off-peak" : item.rating}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-4 mt-4 pt-3 border-t border-zinc-100 dark:border-white/5 text-[11px] text-zinc-500 dark:text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-500" /> Best Value & Weather
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500" /> Peak Crowds
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-sky-500" /> Off-Peak
        </span>
      </div>
    </div>
  );
}
