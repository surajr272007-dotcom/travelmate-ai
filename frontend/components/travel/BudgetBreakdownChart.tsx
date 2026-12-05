import React from "react";
import { PieChart } from "lucide-react";
import { BudgetCategory } from "@/types/travel";
import { formatInr } from "@/lib/format";

interface BudgetBreakdownChartProps {
  categories: BudgetCategory[];
}

export function BudgetBreakdownChart({ categories }: BudgetBreakdownChartProps) {
  const total = categories.reduce((sum, item) => sum + item.amountInr, 0);

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <PieChart className="w-4 h-4 text-saffron-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Budget Breakdown (Illustrative)
          </h3>
        </div>
        <span className="text-sm font-mono font-semibold text-zinc-900 dark:text-zinc-100">
          {formatInr(total)}
        </span>
      </div>

      {/* Stacked proportion bar */}
      <div className="h-3 w-full rounded-full overflow-hidden flex bg-zinc-100 dark:bg-obsidian-800 mb-5">
        {categories.map((cat) => {
          const pct = total > 0 ? (cat.amountInr / total) * 100 : 0;
          return (
            <div
              key={cat.label}
              className={`${cat.colorClass} h-full transition-all`}
              style={{ width: `${pct}%` }}
              title={`${cat.label}: ${formatInr(cat.amountInr)}`}
            />
          );
        })}
      </div>

      <div className="space-y-2.5">
        {categories.map((cat) => {
          const pct = total > 0 ? Math.round((cat.amountInr / total) * 100) : 0;
          return (
            <div
              key={cat.label}
              className="flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className={`w-2.5 h-2.5 rounded-sm shrink-0 ${cat.colorClass}`} />
                <span className="text-zinc-700 dark:text-zinc-300 truncate">
                  {cat.label}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 font-mono">
                <span className="text-zinc-400 dark:text-zinc-500">{pct}%</span>
                <span className="text-zinc-900 dark:text-zinc-100 font-medium w-16 text-right">
                  {formatInr(cat.amountInr)}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
