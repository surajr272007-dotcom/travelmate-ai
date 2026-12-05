import {
  INDIAN_DESTINATIONS_DATA,
  findDestinationProfile,
} from "../data/indianDestinations";
import { PublicUser } from "../models/User";
import {
  StructuredItineraryDay,
  StructuredTravelResponse,
} from "../types/travel";
import { analyticsService } from "./analytics.service";
import { budgetService } from "./budget.service";
import { stayFoodService } from "./stayFood.service";

export interface RawAiTravelPayload {
  summary?: unknown;
  missingDetailsAsked?: unknown;
  tripMeta?: {
    days?: unknown;
    nights?: unknown;
    travelers?: unknown;
    requestedBudgetInr?: unknown;
    originCity?: unknown;
  };
  destinationOverview?: unknown;
  itinerary?: unknown;
  budgetBreakdown?: {
    transportPerPersonInr?: unknown;
    accommodationPerNightInr?: unknown;
    foodPerPersonPerDayInr?: unknown;
    transportInr?: unknown;
    accommodationInr?: unknown;
    foodInr?: unknown;
    activitiesInr?: unknown;
    travelers?: unknown;
  };
  transportComparison?: unknown;
  bestMonths?: unknown;
  crowdPatterns?: unknown;
  practicalTips?: unknown;
  assumptionsAndUncertainty?: unknown;
}

const toPositiveInt = (val: unknown, fallback: number): number => {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : fallback;
};

const toNonNegativeInt = (val: unknown): number | undefined => {
  if (val === undefined || val === null || val === "") return undefined;
  const n = Number(val);
  return Number.isFinite(n) && n >= 0 ? Math.round(n) : undefined;
};

export class TravelService {
  public listDestinations(regionFilter?: string) {
    return INDIAN_DESTINATIONS_DATA.filter((d) =>
      regionFilter ? d.state.toLowerCase().includes(regionFilter.toLowerCase()) : true
    );
  }

  public planDeterministicTrip(params: {
    origin?: string;
    destination: string;
    days: number;
    nights?: number;
    travelers: number;
    travelStyle: "budget" | "balanced" | "comfort";
    requestedBudgetInr?: number;
  }) {
    const days = Math.max(1, params.days);
    const nights = params.nights ?? Math.max(0, days - 1);
    const travelers = Math.max(1, params.travelers);
    const profile = findDestinationProfile(params.destination);

    const budgetBreakdown = budgetService.calculateTripBudget({
      destination: profile.name,
      days,
      nights,
      travelers,
      travelStyle: params.travelStyle,
      requestedBudgetInr: params.requestedBudgetInr,
    });

    const accommodationAndFood = stayFoodService.getAccommodationAndFood({
      destination: profile.name,
      days,
      nights,
      travelers,
      travelStyle: params.travelStyle,
    });

    const crowdIntelligence = analyticsService.getCrowdIntelligence(profile.name);
    const seasonalIntelligence = analyticsService.getSeasonalIntelligence(profile.name);
    const transportComparison = analyticsService.compareTransport({
      origin: params.origin,
      destination: profile.name,
      travelers,
    });

    return {
      destination: `${profile.name}, ${profile.state}`,
      budgetBreakdown,
      accommodationAndFood,
      crowdIntelligence,
      seasonalIntelligence,
      transportComparison,
      dataFreshness: {
        hasLiveData: false as const,
        label:
          "All costs, crowds, and climate notes are estimates based on typical patterns." as const,
      },
    };
  }

  public validateItinerary(rawItinerary: unknown): StructuredItineraryDay[] | undefined {
    if (!Array.isArray(rawItinerary)) return undefined;

    const validDays = rawItinerary
      .filter((d): d is Record<string, unknown> => Boolean(d && typeof d === "object"))
      .map((d, idx) => ({
        day: toPositiveInt(d.day, idx + 1),
        title:
          typeof d.title === "string" && d.title.trim()
            ? d.title.trim()
            : `Day ${idx + 1}`,
        activities: Array.isArray(d.activities)
          ? d.activities
              .filter((a): a is Record<string, unknown> => Boolean(a && typeof a === "object"))
              .map((a) => ({
                timeOfDay:
                  typeof a.timeOfDay === "string" && a.timeOfDay.trim()
                    ? a.timeOfDay.trim()
                    : "Daytime",
                title:
                  typeof a.title === "string" && a.title.trim()
                    ? a.title.trim()
                    : "Local Exploration",
                description:
                  typeof a.description === "string" ? a.description.trim() : "",
                estimatedCostInr: toNonNegativeInt(a.estimatedCostInr) ?? 0,
                ...(typeof a.estimatedDurationHours === "number" &&
                  a.estimatedDurationHours > 0 && {
                    estimatedDurationHours: a.estimatedDurationHours,
                  }),
                ...(typeof a.transitNote === "string" &&
                  a.transitNote.trim() && { transitNote: a.transitNote.trim() }),
              }))
          : [],
      }))
      .filter((d) => d.activities.length > 0)
      .slice(0, 14);

    return validDays.length > 0 ? validDays : undefined;
  }

  /**
   * Validates raw Gemini JSON output and enriches it with deterministic backend
   * budget arithmetic, accommodation/food tiers, crowd, seasonal, and transport intelligence.
   */
  public enrichAndValidateResponse(params: {
    rawText: string;
    user: PublicUser;
    prompt: string;
  }): StructuredTravelResponse {
    let cleaned = params.rawText.trim();
    if (cleaned.startsWith("```")) {
      cleaned = cleaned.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
    }

    let parsed: RawAiTravelPayload;
    try {
      parsed = JSON.parse(cleaned) as RawAiTravelPayload;
    } catch {
      return {
        summary:
          params.rawText.trim() ||
          "I could not structure the response cleanly. Please share your origin city, destination, days, and budget in INR.",
        assumptionsAndUncertainty: [
          "All cost estimates are illustrative and subject to change based on booking time and availability.",
          "Live ticket prices, hotel availability, and real-time weather are not connected.",
        ],
        dataFreshness: {
          hasLiveData: false,
          label:
            "All costs, crowds, and climate notes are estimates based on typical patterns.",
        },
      };
    }

    const summary =
      typeof parsed.summary === "string" && parsed.summary.trim()
        ? parsed.summary.trim()
        : "Here is your budget-first Indian travel intelligence breakdown.";

    const missingDetailsAsked = Array.isArray(parsed.missingDetailsAsked)
      ? parsed.missingDetailsAsked
          .filter((q): q is string => typeof q === "string" && q.trim().length > 0)
          .slice(0, 4)
      : undefined;

    let destinationOverview: StructuredTravelResponse["destinationOverview"];
    if (parsed.destinationOverview && typeof parsed.destinationOverview === "object") {
      const ov = parsed.destinationOverview as Record<string, unknown>;
      if (typeof ov.name === "string" && ov.name.trim()) {
        destinationOverview = {
          name: ov.name.trim(),
          state: typeof ov.state === "string" && ov.state.trim() ? ov.state.trim() : "India",
          highlights: Array.isArray(ov.highlights)
            ? ov.highlights.filter((h): h is string => typeof h === "string").slice(0, 6)
            : [],
          ...(typeof ov.distanceAndDuration === "string" && {
            distanceAndDuration: ov.distanceAndDuration,
          }),
        };
      }
    }

    const itinerary = this.validateItinerary(parsed.itinerary);

    // Infer days, nights, travelers, budget from AI meta or prompt/user defaults
    const meta = parsed.tripMeta ?? {};
    const days = toPositiveInt(meta.days, itinerary?.length || 3);
    const nights =
      toNonNegativeInt(meta.nights) !== undefined
        ? Math.min(days, toNonNegativeInt(meta.nights) as number)
        : Math.max(0, days - 1);
    const travelers = toPositiveInt(
      meta.travelers ?? parsed.budgetBreakdown?.travelers,
      1
    );

    // Extract INR budget from prompt if user specified one (e.g. "under 5000" or "₹5,000")
    const budgetMatch = params.prompt.match(/(?:under|budget|within|rs\.?|inr|₹)\s*([\d,]+)/i);
    const promptBudget = budgetMatch
      ? Number(budgetMatch[1].replace(/,/g, ""))
      : undefined;
    const requestedBudgetInr =
      toNonNegativeInt(meta.requestedBudgetInr) ??
      (promptBudget && promptBudget > 0 ? promptBudget : params.user.preferences.defaultBudgetInr);

    const destName = destinationOverview?.name;
    const travelStyle = params.user.preferences?.travelStyle || "budget";

    // Deterministic backend budget arithmetic (never trust AI totals!)
    const rawBudget = parsed.budgetBreakdown;
    const hasTripContext = Boolean(destinationOverview || itinerary || rawBudget);

    let budgetBreakdown: StructuredTravelResponse["budgetBreakdown"];
    let accommodationAndFood: StructuredTravelResponse["accommodationAndFood"];
    let seasonalIntelligence: StructuredTravelResponse["seasonalIntelligence"];
    let crowdIntelligence: StructuredTravelResponse["crowdIntelligence"];

    if (hasTripContext) {
      const transportPerPersonFromAi =
        toNonNegativeInt(rawBudget?.transportPerPersonInr) ??
        (toNonNegativeInt(rawBudget?.transportInr) !== undefined
          ? Math.round((toNonNegativeInt(rawBudget?.transportInr) as number) / travelers)
          : undefined);

      const accommodationPerNightFromAi =
        toNonNegativeInt(rawBudget?.accommodationPerNightInr) ??
        (toNonNegativeInt(rawBudget?.accommodationInr) !== undefined && nights > 0
          ? Math.round((toNonNegativeInt(rawBudget?.accommodationInr) as number) / nights)
          : undefined);

      const foodPerPersonPerDayFromAi =
        toNonNegativeInt(rawBudget?.foodPerPersonPerDayInr) ??
        (toNonNegativeInt(rawBudget?.foodInr) !== undefined
          ? Math.round((toNonNegativeInt(rawBudget?.foodInr) as number) / (days * travelers))
          : undefined);

      budgetBreakdown = budgetService.calculateTripBudget({
        destination: destName,
        days,
        nights,
        travelers,
        travelStyle,
        requestedBudgetInr,
        transportPerPersonInr: transportPerPersonFromAi,
        accommodationPerNightInr: accommodationPerNightFromAi,
        foodPerPersonPerDayInr: foodPerPersonPerDayFromAi,
        itinerary,
      });

      accommodationAndFood = stayFoodService.getAccommodationAndFood({
        destination: destName,
        days,
        nights,
        travelers,
        travelStyle,
      });

      seasonalIntelligence = analyticsService.getSeasonalIntelligence(destName);
      crowdIntelligence = analyticsService.getCrowdIntelligence(destName);
    }

    // Transport Comparison
    let transportComparison: StructuredTravelResponse["transportComparison"];
    if (Array.isArray(parsed.transportComparison) && parsed.transportComparison.length > 0) {
      const aiOpts = parsed.transportComparison
        .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === "object"))
        .map((t) => {
          const modeRaw = typeof t.mode === "string" ? t.mode : "Other";
          const mode: "Train" | "Bus" | "Car" | "Bike" | "Flight" | "Other" =
            modeRaw === "Train" ||
            modeRaw === "Bus" ||
            modeRaw === "Car" ||
            modeRaw === "Bike" ||
            modeRaw === "Flight"
              ? modeRaw
              : "Other";
          return {
            mode,
            route: typeof t.route === "string" ? t.route : "",
            estimatedDuration:
              typeof t.estimatedDuration === "string" ? t.estimatedDuration : "Varies",
            estimatedCostInr: toNonNegativeInt(t.estimatedCostInr) ?? 0,
            comfortNotes: typeof t.comfortNotes === "string" ? t.comfortNotes : "",
          };
        });
      if (aiOpts.length > 0) {
        transportComparison = analyticsService.compareTransport({
          origin:
            typeof meta.originCity === "string"
              ? meta.originCity
              : params.user.profile?.homeCity,
          destination: destName,
          travelers,
          existingAiOptions: aiOpts,
        });
      }
    } else if (destinationOverview) {
      transportComparison = analyticsService.compareTransport({
        origin:
          typeof meta.originCity === "string"
            ? meta.originCity
            : params.user.profile?.homeCity,
        destination: destName,
        travelers,
      });
    }

    const practicalTips = Array.isArray(parsed.practicalTips)
      ? parsed.practicalTips
          .filter((t): t is string => typeof t === "string" && t.trim().length > 0)
          .slice(0, 6)
      : undefined;

    const assumptions = Array.isArray(parsed.assumptionsAndUncertainty)
      ? parsed.assumptionsAndUncertainty
          .filter((x): x is string => typeof x === "string" && x.trim().length > 0)
          .slice(0, 6)
      : [];

    if (assumptions.length === 0) {
      assumptions.push(
        "All INR costs are backend-computed estimates based on typical Indian travel tiers, not live verified fares.",
        "Crowd and climate insights reflect typical historical seasonality, not live conditions."
      );
    }

    return {
      summary,
      ...(missingDetailsAsked && missingDetailsAsked.length > 0 && { missingDetailsAsked }),
      ...(destinationOverview && { destinationOverview }),
      ...(itinerary && { itinerary }),
      ...(budgetBreakdown && { budgetBreakdown }),
      ...(accommodationAndFood && { accommodationAndFood }),
      ...(transportComparison && { transportComparison }),
      ...(seasonalIntelligence && {
        seasonalIntelligence,
        bestMonths: {
          recommended: seasonalIntelligence.recommendedMonths,
          avoidOrOffseason: seasonalIntelligence.avoidOrOffseason,
          reasoning: seasonalIntelligence.reasoning,
        },
      }),
      ...(crowdIntelligence && {
        crowdIntelligence,
        crowdPatterns: {
          typicalLevel: crowdIntelligence.typicalLevel,
          notes: crowdIntelligence.notes,
          lessCrowdedAlternatives: crowdIntelligence.lessCrowdedAlternatives,
        },
      }),
      ...(practicalTips && practicalTips.length > 0 && { practicalTips }),
      assumptionsAndUncertainty: assumptions,
      dataFreshness: {
        hasLiveData: false,
        label:
          "All costs, crowds, and climate notes are estimates based on typical patterns.",
      },
    };
  }
}

export const travelService = new TravelService();
