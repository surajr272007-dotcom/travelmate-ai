import React from "react";
import { ItineraryDay } from "@/types/travel";
import { formatInr } from "@/lib/format";

interface ItineraryTimelineProps {
  days: ItineraryDay[];
}

export function ItineraryTimeline({ days }: ItineraryTimelineProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Day-Wise Itinerary Preview
        </h3>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Illustrative plan & INR estimates
        </span>
      </div>

      <div className="space-y-6">
        {days.map((day) => (
          <div key={day.day} className="relative pl-6 border-l border-zinc-200 dark:border-white/10">
            <div className="absolute -left-2.5 top-0 w-5 h-5 rounded-full bg-saffron-500 text-obsidian-950 text-[11px] font-bold flex items-center justify-center">
              {day.day}
            </div>
            <h4 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-3">
              Day {day.day}: {day.title}
            </h4>

            <div className="space-y-2.5">
              {day.activities.map((activity, idx) => (
                <div
                  key={`${day.day}-${idx}`}
                  className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-100 dark:border-white/5 p-3 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-[10px] font-mono uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
                      {activity.timeOfDay}
                    </span>
                    <div className="text-xs font-medium text-zinc-900 dark:text-zinc-100 mt-0.5">
                      {activity.title}
                    </div>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 leading-relaxed">
                      {activity.description}
                    </p>
                  </div>
                  <div className="shrink-0 text-xs font-mono text-zinc-700 dark:text-zinc-300 bg-white dark:bg-obsidian-900 px-2 py-1 rounded-lg border border-zinc-200 dark:border-white/10">
                    ~{formatInr(activity.illustrativeCostInr)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
