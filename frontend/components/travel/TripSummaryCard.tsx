import React from "react";
import { Compass, Users, Clock, Wallet } from "lucide-react";
import { formatInr } from "@/lib/format";
import { CrowdLevel } from "@/types/travel";
import { CrowdIndicator } from "./CrowdIndicator";

interface TripSummaryCardProps {
  title: string;
  destination: string;
  state: string;
  days: number;
  travelers: number;
  illustrativeTotalInr: number;
  crowdLevel: CrowdLevel;
}

export function TripSummaryCard({
  title,
  destination,
  state,
  days,
  travelers,
  illustrativeTotalInr,
  crowdLevel,
}: TripSummaryCardProps) {
  const perPerson = Math.round(illustrativeTotalInr / Math.max(travelers, 1));

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div>
          <span className="text-[11px] font-mono uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
            Illustrative Trip Summary
          </span>
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
            {title}
          </h3>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 mt-0.5">
            <Compass className="w-3.5 h-3.5 text-saffron-500" />
            {destination}, {state}
          </p>
        </div>
        <CrowdIndicator level={crowdLevel} />
      </div>

      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-zinc-100 dark:border-white/5">
        <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 p-3 border border-zinc-100 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Clock className="w-3.5 h-3.5" /> Duration
          </div>
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
            {days} Days
          </div>
        </div>
        <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 p-3 border border-zinc-100 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Users className="w-3.5 h-3.5" /> Group
          </div>
          <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mt-1">
            {travelers} {travelers === 1 ? "Traveller" : "Travellers"}
          </div>
        </div>
        <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 p-3 border border-zinc-100 dark:border-white/5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            <Wallet className="w-3.5 h-3.5" /> Per Person*
          </div>
          <div className="text-sm font-mono font-semibold text-saffron-600 dark:text-saffron-400 mt-1">
            {formatInr(perPerson)}
          </div>
        </div>
      </div>
    </div>
  );
}
