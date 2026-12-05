import React from "react";
import { Users, IndianRupee } from "lucide-react";
import { formatInr } from "@/lib/format";

interface EstimatedExpenseCardProps {
  destinationName: string;
  perPersonInr: number;
  groupSize: number;
  days: number;
}

export function EstimatedExpenseCard({
  destinationName,
  perPersonInr,
  groupSize,
  days,
}: EstimatedExpenseCardProps) {
  const totalGroupInr = perPersonInr * groupSize;
  const perDayInr = Math.round(perPersonInr / Math.max(days, 1));

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <IndianRupee className="w-4 h-4 text-saffron-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Estimated Per-Person Expense
          </h3>
        </div>
        <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-zinc-100 dark:bg-obsidian-800 text-zinc-600 dark:text-zinc-300">
          {destinationName}
        </span>
      </div>

      <div className="flex items-baseline gap-2 my-2">
        <span className="text-2xl font-mono font-bold text-zinc-900 dark:text-zinc-100">
          {formatInr(perPersonInr)}
        </span>
        <span className="text-xs text-zinc-500 dark:text-zinc-400">
          / person ({days} days)
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-zinc-100 dark:border-white/5 text-xs">
        <div>
          <span className="text-zinc-500 dark:text-zinc-400 block">Daily Avg</span>
          <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
            {formatInr(perDayInr)} / day
          </span>
        </div>
        <div>
          <span className="text-zinc-500 dark:text-zinc-400 flex items-center gap-1">
            <Users className="w-3 h-3" /> Group ({groupSize}) Total
          </span>
          <span className="font-mono font-semibold text-saffron-600 dark:text-saffron-400">
            {formatInr(totalGroupInr)}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-3">
        *Illustrative estimate for budget stays, public transit, and local food. Not verified current prices.
      </p>
    </div>
  );
}
