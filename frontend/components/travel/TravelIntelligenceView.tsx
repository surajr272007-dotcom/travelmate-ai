"use client";

import React, { useState } from "react";
import { Info } from "lucide-react";
import {
  SAMPLE_BUDGET_BREAKDOWN,
  SAMPLE_DESTINATIONS,
  SAMPLE_ITINERARY,
  SAMPLE_SAVED_TRIPS,
  SAMPLE_TRANSPORT_OPTIONS,
} from "@/lib/sampleData";
import { Destination } from "@/types/travel";
import { DestinationCard } from "./DestinationCard";
import { DestinationGallery } from "./DestinationGallery";
import { TripSummaryCard } from "./TripSummaryCard";
import { ItineraryTimeline } from "./ItineraryTimeline";
import { BudgetBreakdownChart } from "./BudgetBreakdownChart";
import { TransportComparisonCard } from "./TransportComparisonCard";
import { BestMonthRecommendation } from "./BestMonthRecommendation";
import { EstimatedExpenseCard } from "./EstimatedExpenseCard";
import { SavedItineraryCard } from "./SavedItineraryCard";

interface TravelIntelligenceViewProps {
  initialTab?: "destinations" | "saved";
}

export function TravelIntelligenceView({
  initialTab = "destinations",
}: TravelIntelligenceViewProps) {
  const [selectedDestination, setSelectedDestination] = useState<Destination>(
    SAMPLE_DESTINATIONS[0]
  );
  const [regionFilter, setRegionFilter] = useState<string>("All");
  const [activeTab, setActiveTab] = useState<"destinations" | "saved">(
    initialTab
  );

  const regions = ["All", "South", "North", "West", "Northeast"];
  const filteredDestinations =
    regionFilter === "All"
      ? SAMPLE_DESTINATIONS
      : SAMPLE_DESTINATIONS.filter((d) => d.region === regionFilter);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Honest illustrative data disclaimer */}
      <div className="rounded-xl border border-saffron-500/25 bg-saffron-500/10 px-4 py-3 flex items-start gap-3">
        <Info className="w-4 h-4 text-saffron-500 shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
          <strong className="font-semibold text-zinc-900 dark:text-zinc-100">
            Illustrative Preview Data:
          </strong>{" "}
          All INR budgets, transport fares, crowd levels, and itineraries shown
          here are sample UI previews for demonstration only — not verified
          current prices or live bookings.
        </p>
      </div>

      {/* Sub-navigation tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-1">
          <button
            type="button"
            onClick={() => setActiveTab("destinations")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "destinations"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-obsidian-950"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            Explore India ({SAMPLE_DESTINATIONS.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("saved")}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeTab === "saved"
                ? "bg-zinc-900 text-white dark:bg-white dark:text-obsidian-950"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"
            }`}
          >
            Saved Itineraries ({SAMPLE_SAVED_TRIPS.length})
          </button>
        </div>

        {activeTab === "destinations" && (
          <div className="flex flex-wrap items-center gap-1.5">
            {regions.map((region) => (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                className={`px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                  regionFilter === region
                    ? "border-saffron-500 bg-saffron-500/15 text-saffron-600 dark:text-saffron-400"
                    : "border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-white/20"
                }`}
              >
                {region}
              </button>
            ))}
          </div>
        )}
      </div>

      {activeTab === "saved" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {SAMPLE_SAVED_TRIPS.map((trip) => (
              <SavedItineraryCard
                key={trip.id}
                trip={trip}
                onInspect={(t) => {
                  const found = SAMPLE_DESTINATIONS.find(
                    (d) => d.name.toLowerCase() === t.destination.toLowerCase()
                  );
                  if (found) {
                    setSelectedDestination(found);
                    setActiveTab("destinations");
                  }
                }}
              />
            ))}
          </div>
          <ItineraryTimeline days={SAMPLE_ITINERARY} />
        </div>
      ) : (
        <>
          {/* Destination Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {filteredDestinations.map((dest) => (
              <DestinationCard
                key={dest.id}
                destination={dest}
                selected={selectedDestination.id === dest.id}
                onSelect={setSelectedDestination}
              />
            ))}
          </div>

          {/* Selected Destination Deep-Dive */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-2">
            <div className="lg:col-span-7 space-y-5">
              <DestinationGallery destination={selectedDestination} />
              <TripSummaryCard
                title={`${selectedDestination.name} Budget Escape`}
                destination={selectedDestination.name}
                state={selectedDestination.state}
                days={3}
                travelers={2}
                illustrativeTotalInr={
                  selectedDestination.illustrativeWeekendBudgetInr * 2
                }
                crowdLevel={selectedDestination.crowdLevel}
              />
              <ItineraryTimeline days={SAMPLE_ITINERARY} />
            </div>

            <div className="lg:col-span-5 space-y-5">
              <EstimatedExpenseCard
                destinationName={selectedDestination.name}
                perPersonInr={selectedDestination.illustrativeWeekendBudgetInr}
                groupSize={2}
                days={3}
              />
              <BudgetBreakdownChart categories={SAMPLE_BUDGET_BREAKDOWN} />
              <BestMonthRecommendation
                destinationName={selectedDestination.name}
                calendar={selectedDestination.monthlyCalendar}
              />
              <TransportComparisonCard options={SAMPLE_TRANSPORT_OPTIONS} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
