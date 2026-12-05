import React from "react";
import { Train, Bus, Plane, Star } from "lucide-react";
import { TransportOption } from "@/types/travel";
import { formatInr } from "@/lib/format";

interface TransportComparisonCardProps {
  options: TransportOption[];
}

const MODE_ICON: Record<TransportOption["mode"], React.ReactNode> = {
  Train: <Train className="w-4 h-4 text-emerald-500" />,
  Bus: <Bus className="w-4 h-4 text-saffron-500" />,
  Flight: <Plane className="w-4 h-4 text-sky-500" />,
};

export function TransportComparisonCard({
  options,
}: TransportComparisonCardProps) {
  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
          Transport Cost vs Comfort
        </h3>
        <span className="text-[11px] text-zinc-500 dark:text-zinc-400">
          Illustrative one-way fares
        </span>
      </div>

      <div className="space-y-3">
        {options.map((opt) => (
          <div
            key={opt.mode}
            className="rounded-xl border border-zinc-100 dark:border-white/5 bg-zinc-50 dark:bg-obsidian-850 p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-white/10 flex items-center justify-center">
                  {MODE_ICON[opt.mode]}
                </div>
                <div>
                  <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                    {opt.mode} • {opt.duration}
                  </div>
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {opt.routeExample}
                  </div>
                </div>
              </div>

              <div className="text-right">
                <div className="text-sm font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                  ~{formatInr(opt.illustrativeCostInr)}
                </div>
                <div className="flex items-center justify-end gap-0.5 mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={`w-2.5 h-2.5 ${
                        star <= opt.comfortScore
                          ? "text-saffron-400 fill-saffron-400"
                          : "text-zinc-300 dark:text-zinc-700"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-2">
              {opt.bestFor}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
