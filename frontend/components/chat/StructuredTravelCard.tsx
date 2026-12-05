import React from "react";
import {
  MapPin,
  Wallet,
  Calendar,
  Train,
  Bus,
  Plane,
  Car,
  Bike,
  Lightbulb,
  AlertTriangle,
  Users,
  BedDouble,
  HelpCircle,
  Thermometer,
} from "lucide-react";
import { StructuredTravelResponse } from "@/types/travel";
import { formatInr } from "@/lib/format";
import { CrowdIndicator } from "@/components/travel/CrowdIndicator";

interface StructuredTravelCardProps {
  data: StructuredTravelResponse;
}

const getTransportIcon = (mode: string) => {
  if (mode === "Train") return <Train className="w-3.5 h-3.5 text-emerald-500" />;
  if (mode === "Bus") return <Bus className="w-3.5 h-3.5 text-saffron-500" />;
  if (mode === "Flight") return <Plane className="w-3.5 h-3.5 text-sky-500" />;
  if (mode === "Car") return <Car className="w-3.5 h-3.5 text-violet-400" />;
  if (mode === "Bike") return <Bike className="w-3.5 h-3.5 text-orange-400" />;
  return <Train className="w-3.5 h-3.5 text-zinc-400" />;
};

const BUDGET_STATUS_STYLE: Record<
  string,
  { badge: string; label: string }
> = {
  within_budget: {
    badge: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25",
    label: "Within Target Budget",
  },
  tight: {
    badge: "bg-saffron-500/15 text-saffron-600 dark:text-saffron-400 border-saffron-500/25",
    label: "Tight Budget",
  },
  exceeded: {
    badge: "bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/25",
    label: "Exceeds Target Budget",
  },
  unrealistic: {
    badge: "bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25",
    label: "Budget Unrealistic",
  },
};

export function StructuredTravelCard({ data }: StructuredTravelCardProps) {
  const budget = data.budgetBreakdown;
  const miscAmount = budget
    ? (budget.miscellaneousInr ?? budget.contingencyInr ?? 0)
    : 0;
  const totalForBar = budget ? Math.max(1, budget.totalEstimatedInr) : 1;

  return (
    <div className="space-y-4">
      {/* Data Freshness Badge */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-zinc-100 dark:bg-obsidian-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-white/10">
          Estimated Travel Intelligence • Not Live Verified Data
        </span>
      </div>

      {/* Direct Conversational Summary */}
      <p className="text-sm text-zinc-800 dark:text-zinc-200 leading-relaxed whitespace-pre-line">
        {data.summary}
      </p>

      {/* Missing Details Clarifying Questions */}
      {data.missingDetailsAsked && data.missingDetailsAsked.length > 0 && (
        <div className="rounded-xl border border-sky-500/25 bg-sky-500/5 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-sky-700 dark:text-sky-300">
            <HelpCircle className="w-3.5 h-3.5" />
            <span>To refine this further, let me know:</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-zinc-700 dark:text-zinc-300">
            {data.missingDetailsAsked.map((q, idx) => (
              <li key={idx}>{q}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Destination Overview */}
      {data.destinationOverview && (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3.5 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              <MapPin className="w-3.5 h-3.5 text-saffron-500" />
              <span>
                {data.destinationOverview.name}, {data.destinationOverview.state}
              </span>
            </div>
            {data.destinationOverview.distanceAndDuration && (
              <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                {data.destinationOverview.distanceAndDuration}
              </span>
            )}
          </div>
          {data.destinationOverview.highlights.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {data.destinationOverview.highlights.map((h) => (
                <span
                  key={h}
                  className="text-[11px] px-2 py-0.5 rounded-md bg-white dark:bg-obsidian-900 border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300"
                >
                  {h}
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Estimated Budget Breakdown */}
      {budget && (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3.5 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                <Wallet className="w-3.5 h-3.5 text-saffron-500" />
                <span>Estimated Budget Breakdown</span>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-zinc-500 dark:text-zinc-400">
                {budget.days && (
                  <span>
                    {budget.days}D / {budget.nights ?? Math.max(0, budget.days - 1)}N
                  </span>
                )}
                {budget.travelers && (
                  <span>
                    • {budget.travelers}{" "}
                    {budget.travelers === 1 ? "traveller" : "travellers"}
                  </span>
                )}
                {budget.budgetStatus && BUDGET_STATUS_STYLE[budget.budgetStatus] && (
                  <span
                    className={`px-1.5 py-0.5 rounded border font-medium ${
                      BUDGET_STATUS_STYLE[budget.budgetStatus].badge
                    }`}
                  >
                    {BUDGET_STATUS_STYLE[budget.budgetStatus].label}
                  </span>
                )}
              </div>
            </div>

            <div className="text-right">
              <span className="text-sm font-mono font-bold text-saffron-600 dark:text-saffron-400">
                ~{formatInr(budget.totalEstimatedInr)}
              </span>
              <span className="block text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
                ~{formatInr(budget.perPersonInr ?? budget.totalEstimatedInr)} / person
              </span>
            </div>
          </div>

          {/* Proportional visual bar */}
          <div className="h-2 w-full rounded-full overflow-hidden flex bg-zinc-200 dark:bg-obsidian-800">
            <div
              className="bg-emerald-500 h-full"
              style={{ width: `${(budget.transportInr / totalForBar) * 100}%` }}
              title="Transport"
            />
            <div
              className="bg-saffron-500 h-full"
              style={{ width: `${(budget.accommodationInr / totalForBar) * 100}%` }}
              title="Accommodation"
            />
            <div
              className="bg-sky-500 h-full"
              style={{ width: `${(budget.foodInr / totalForBar) * 100}%` }}
              title="Food"
            />
            <div
              className="bg-amber-300 h-full"
              style={{ width: `${(budget.activitiesInr / totalForBar) * 100}%` }}
              title="Activities"
            />
            <div
              className="bg-zinc-500 h-full"
              style={{ width: `${(miscAmount / totalForBar) * 100}%` }}
              title="Misc / Buffer"
            />
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-[11px]">
            {[
              { label: "Transport", val: budget.transportInr, dot: "bg-emerald-500" },
              { label: "Stay", val: budget.accommodationInr, dot: "bg-saffron-500" },
              { label: "Food", val: budget.foodInr, dot: "bg-sky-500" },
              { label: "Activities", val: budget.activitiesInr, dot: "bg-amber-300" },
              { label: "Misc/Buffer", val: miscAmount, dot: "bg-zinc-500" },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-white dark:bg-obsidian-900 border border-zinc-200/80 dark:border-white/5 p-2"
              >
                <div className="flex items-center gap-1 text-zinc-500 dark:text-zinc-400">
                  <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                  <span>{item.label}</span>
                </div>
                <div className="font-mono font-semibold text-zinc-900 dark:text-zinc-100 mt-0.5">
                  {formatInr(item.val)}
                </div>
              </div>
            ))}
          </div>

          {budget.budgetAlternatives && budget.budgetAlternatives.length > 0 && (
            <div className="rounded-lg border border-orange-500/20 bg-orange-500/5 p-2.5 text-[11px] text-zinc-700 dark:text-zinc-300 space-y-1">
              <div className="font-semibold text-orange-600 dark:text-orange-400">
                Budget Adjustment Notes
              </div>
              <ul className="list-disc list-inside space-y-0.5">
                {budget.budgetAlternatives.map((alt, i) => (
                  <li key={i}>{alt}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Accommodation & Food Tiers */}
      {data.accommodationAndFood && (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              <BedDouble className="w-3.5 h-3.5 text-saffron-500" />
              <span>Accommodation & Food Estimates</span>
            </div>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
              Estimated • Not live rates
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
            {data.accommodationAndFood.accommodationTiers.map((t) => (
              <div
                key={t.tier}
                className="rounded-lg bg-white dark:bg-obsidian-900 border border-zinc-200/80 dark:border-white/5 p-2.5 space-y-0.5"
              >
                <div className="font-semibold text-zinc-900 dark:text-zinc-100">
                  {t.tier} Stay
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400">
                  {t.categoryLabel}
                </div>
                <div className="font-mono font-semibold text-saffron-600 dark:text-saffron-400 pt-1">
                  ~{formatInr(t.estimatedNightlyInr)}/night
                </div>
              </div>
            ))}
          </div>
          <div className="text-[11px] text-zinc-600 dark:text-zinc-400">
            Estimated Food / person / day: Budget ~
            {formatInr(data.accommodationAndFood.foodPerPersonPerDayInr.budget)} •
            Standard ~
            {formatInr(data.accommodationAndFood.foodPerPersonPerDayInr.standard)} •
            Premium ~
            {formatInr(data.accommodationAndFood.foodPerPersonPerDayInr.premium)}
          </div>
        </div>
      )}

      {/* Day-Wise Itinerary */}
      {data.itinerary && data.itinerary.length > 0 && (
        <div className="space-y-2.5">
          <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            Day-Wise Itinerary
          </div>
          <div className="space-y-2.5">
            {data.itinerary.map((day) => (
              <div
                key={day.day}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3.5 space-y-2"
              >
                <div className="text-xs font-semibold text-saffron-600 dark:text-saffron-400">
                  Day {day.day}: {day.title}
                </div>
                <div className="space-y-2">
                  {day.activities.map((act, idx) => (
                    <div
                      key={`${day.day}-${idx}`}
                      className="flex items-start justify-between gap-3 text-xs border-t border-zinc-200/60 dark:border-white/5 pt-2 first:border-t-0 first:pt-0"
                    >
                      <div className="min-w-0">
                        <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                          {act.timeOfDay}
                          {act.estimatedDurationHours
                            ? ` • ~${act.estimatedDurationHours}h`
                            : ""}
                        </span>
                        <div className="font-medium text-zinc-900 dark:text-zinc-100">
                          {act.title}
                        </div>
                        {act.description && (
                          <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-0.5 leading-relaxed">
                            {act.description}
                          </p>
                        )}
                        {act.transitNote && (
                          <p className="text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5 italic">
                            Transit: {act.transitNote}
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-zinc-700 dark:text-zinc-300 bg-white dark:bg-obsidian-900 px-2 py-0.5 rounded border border-zinc-200 dark:border-white/10">
                        ~{formatInr(act.estimatedCostInr)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transport Comparison */}
      {data.transportComparison && data.transportComparison.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Transport Comparison
            </span>
            <span className="text-[10px] font-mono text-zinc-500 dark:text-zinc-400">
              Estimated fares & times
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {data.transportComparison.map((opt, idx) => (
              <div
                key={`${opt.mode}-${idx}`}
                className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                    {getTransportIcon(opt.mode)}
                    <span>
                      {opt.mode} • {opt.estimatedDuration}
                    </span>
                  </div>
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-100">
                    ~{formatInr(opt.estimatedCostInr)}
                  </span>
                </div>
                {opt.route && (
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    {opt.route}
                  </div>
                )}
                {opt.budgetSuitability && (
                  <span className="inline-block text-[10px] px-1.5 py-0.5 rounded bg-saffron-500/10 text-saffron-600 dark:text-saffron-400 border border-saffron-500/20">
                    {opt.budgetSuitability}
                  </span>
                )}
                {opt.comfortNotes && (
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-300">
                    {opt.comfortNotes}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Seasonal & Crowd Intelligence */}
      {(data.seasonalIntelligence || data.bestMonths || data.crowdIntelligence || data.crowdPatterns) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {(data.seasonalIntelligence || data.bestMonths) && (
            <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                <Calendar className="w-3.5 h-3.5 text-saffron-500" />
                <span>Seasonal Intelligence</span>
              </div>
              <div className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                Best:{" "}
                {(
                  data.seasonalIntelligence?.recommendedMonths ||
                  data.bestMonths?.recommended ||
                  []
                ).join(", ")}
              </div>
              {data.seasonalIntelligence && (
                <>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-600 dark:text-zinc-300">
                    <Thermometer className="w-3 h-3 text-saffron-500 shrink-0" />
                    <span>
                      {data.seasonalIntelligence.temperatureRangeC} • Monsoon risk:{" "}
                      {data.seasonalIntelligence.monsoonRisk}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {data.seasonalIntelligence.climateSummary}
                  </p>
                  <p className="text-[10px] text-zinc-500 italic">
                    {data.seasonalIntelligence.disclaimer}
                  </p>
                </>
              )}
            </div>
          )}

          {(data.crowdIntelligence || data.crowdPatterns) && (
            <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3 text-xs space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 font-semibold text-zinc-900 dark:text-zinc-100">
                  <Users className="w-3.5 h-3.5 text-saffron-500" />
                  <span>Crowd Intelligence</span>
                </div>
                <CrowdIndicator
                  level={
                    data.crowdIntelligence?.typicalLevel ||
                    data.crowdPatterns?.typicalLevel ||
                    "Moderate"
                  }
                />
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {data.crowdIntelligence?.notes || data.crowdPatterns?.notes}
              </p>
              {data.crowdIntelligence?.weekendVsWeekday && (
                <p className="text-[11px] text-zinc-600 dark:text-zinc-400">
                  <strong>Weekend vs Weekday:</strong>{" "}
                  {data.crowdIntelligence.weekendVsWeekday}
                </p>
              )}
              {(data.crowdIntelligence?.lessCrowdedAlternatives ||
                data.crowdPatterns?.lessCrowdedAlternatives) && (
                <div className="text-[11px] text-saffron-600 dark:text-saffron-400">
                  Quieter alternatives:{" "}
                  {(
                    data.crowdIntelligence?.lessCrowdedAlternatives ||
                    data.crowdPatterns?.lessCrowdedAlternatives ||
                    []
                  ).join(", ")}
                </div>
              )}
              <p className="text-[10px] text-zinc-500 italic">
                {data.crowdIntelligence?.disclaimer ||
                  "Estimated crowd pattern based on typical tourism seasonality."}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Practical Tips */}
      {data.practicalTips && data.practicalTips.length > 0 && (
        <div className="rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-900 dark:text-zinc-100">
            <Lightbulb className="w-3.5 h-3.5 text-saffron-500" />
            <span>Practical Budget Tips</span>
          </div>
          <ul className="list-disc list-inside space-y-1 text-[11px] text-zinc-600 dark:text-zinc-300">
            {data.practicalTips.map((tip, i) => (
              <li key={i}>{tip}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Assumptions & Uncertainty Disclaimer */}
      {data.assumptionsAndUncertainty &&
        data.assumptionsAndUncertainty.length > 0 && (
          <div className="rounded-xl border border-saffron-500/20 bg-saffron-500/5 px-3 py-2 flex items-start gap-2 text-[11px] text-zinc-600 dark:text-zinc-400">
            <AlertTriangle className="w-3.5 h-3.5 text-saffron-500 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              {data.assumptionsAndUncertainty.map((note, idx) => (
                <p key={idx}>{note}</p>
              ))}
            </div>
          </div>
        )}
    </div>
  );
}
