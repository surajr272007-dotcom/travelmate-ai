import { findDestinationProfile } from "../data/indianDestinations";
import {
  CrowdIntelligence,
  SeasonalIntelligence,
  StructuredTransportOption,
} from "../types/travel";

export class AnalyticsService {
  public getCrowdIntelligence(destination?: string): CrowdIntelligence {
    const profile = findDestinationProfile(destination);
    return {
      typicalLevel: profile.typicalCrowdLevel,
      notes: `${profile.name} typically sees ${profile.typicalCrowdLevel.toLowerCase()} tourist volume overall, peaking in ${profile.peakMonths.join(", ")}.`,
      weekendVsWeekday: profile.weekendVsWeekday,
      festivalAndHolidayImpact: profile.festivalImpact,
      peakMonths: profile.peakMonths,
      offSeasonMonths: profile.offSeasonMonths,
      lessCrowdedAlternatives: profile.lessCrowdedAlternatives,
      disclaimer:
        "Estimated crowd pattern based on typical tourism seasonality.",
    };
  }

  public getSeasonalIntelligence(destination?: string): SeasonalIntelligence {
    const profile = findDestinationProfile(destination);
    return {
      recommendedMonths: profile.recommendedMonths,
      peakTouristMonths: profile.peakMonths,
      budgetFriendlyMonths: profile.budgetFriendlyMonths,
      avoidOrOffseason: profile.offSeasonMonths,
      climateSummary: profile.climateSummary,
      temperatureRangeC: profile.temperatureRangeC,
      monsoonRisk: profile.monsoonRisk,
      seasonalActivities: profile.seasonalActivities,
      reasoning: `Best balance of weather and lower stay tariffs is typically in ${profile.budgetFriendlyMonths.join(", ")}; peak crowds occur in ${profile.peakMonths.join(", ")}.`,
      disclaimer:
        "Typical historical climate pattern (not a live weather forecast).",
    };
  }

  public compareTransport(params: {
    origin?: string;
    destination?: string;
    travelers?: number;
    existingAiOptions?: Array<{
      mode: "Train" | "Bus" | "Car" | "Bike" | "Flight" | "Other";
      route: string;
      estimatedDuration: string;
      estimatedCostInr: number;
      comfortNotes: string;
    }>;
  }): StructuredTransportOption[] {
    const origin = params.origin?.trim() || "Origin City";
    const dest = params.destination?.trim() || "Destination";
    const travelers = Math.max(1, params.travelers || 1);
    const routeLabel = `${origin} → ${dest}`;

    if (params.existingAiOptions && params.existingAiOptions.length > 0) {
      return params.existingAiOptions.map((opt) => ({
        mode: opt.mode,
        route: opt.route || routeLabel,
        estimatedDuration: opt.estimatedDuration || "Varies",
        estimatedCostInr: Math.max(0, Math.round(opt.estimatedCostInr || 0)),
        convenience:
          opt.mode === "Flight" || opt.mode === "Car"
            ? "High"
            : opt.mode === "Train"
            ? "Moderate"
            : "Moderate",
        budgetSuitability:
          opt.mode === "Bus" || opt.mode === "Train"
            ? "Best for Budget"
            : opt.mode === "Flight"
            ? "Time-Saver"
            : travelers >= 3 && opt.mode === "Car"
            ? "Group Value"
            : "Balanced",
        comfortNotes: opt.comfortNotes || "Estimated based on typical Indian route tariffs.",
        isLive: false,
        dataLabel: "Estimated",
      }));
    }

    const profile = findDestinationProfile(dest);
    const base = profile.typicalTransportPerPersonInr;

    const options: StructuredTransportOption[] = [
      {
        mode: "Train",
        route: `${routeLabel} (Sleeper / 3A)`,
        estimatedDuration: "Overnight / 6–12h (route dependent)",
        estimatedCostInr: Math.round(base * 0.75),
        convenience: "Moderate",
        budgetSuitability: "Best for Budget",
        comfortNotes: "Most cost-effective for long Indian routes; book IRCTC early.",
        isLive: false,
        dataLabel: "Estimated",
      },
      {
        mode: "Bus",
        route: `${routeLabel} (State RTC / Semi-Sleeper)`,
        estimatedDuration: "6–10h (traffic dependent)",
        estimatedCostInr: base,
        convenience: "Moderate",
        budgetSuitability: "Best for Budget",
        comfortNotes: "Direct hill/town connectivity where railheads end.",
        isLive: false,
        dataLabel: "Estimated",
      },
      {
        mode: "Car",
        route: `${routeLabel} (Self-drive / Shared Cab)`,
        estimatedDuration: "5–9h",
        estimatedCostInr: Math.round((base * 3.2) / Math.min(travelers, 4)),
        convenience: "High",
        budgetSuitability: travelers >= 3 ? "Group Value" : "Balanced",
        comfortNotes:
          travelers >= 3
            ? "Fuel/cab split across 3–4 travellers brings per-person cost down."
            : "High door-to-door convenience but pricier for solo travellers.",
        isLive: false,
        dataLabel: "Estimated",
      },
      {
        mode: "Bike",
        route: `${routeLabel} (Two-wheeler / Rental)`,
        estimatedDuration: "6–10h",
        estimatedCostInr: Math.round(base * 0.65),
        convenience: "Low",
        budgetSuitability: "Best for Budget",
        comfortNotes: "Low fuel cost & scenic flexibility; avoid during heavy monsoon.",
        isLive: false,
        dataLabel: "Estimated",
      },
      {
        mode: "Flight",
        route: `${origin} → Nearest Airport + Local Transfer`,
        estimatedDuration: "1.5–2.5h flight + transfer",
        estimatedCostInr: Math.round(base * 3.8),
        convenience: "High",
        budgetSuitability: "Time-Saver",
        comfortNotes: "Best when distance exceeds 800 km and booked 3+ weeks ahead.",
        isLive: false,
        dataLabel: "Estimated",
      },
    ];

    return options;
  }
}

export const analyticsService = new AnalyticsService();
