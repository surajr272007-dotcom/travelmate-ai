export type DataFreshnessLabel = "estimated" | "typical_seasonality" | "user_provided";

export interface StructuredItineraryActivity {
  timeOfDay: string;
  title: string;
  description: string;
  estimatedCostInr: number;
  estimatedDurationHours?: number;
  transitNote?: string;
}

export interface StructuredItineraryDay {
  day: number;
  title: string;
  activities: StructuredItineraryActivity[];
}

export interface StructuredBudgetBreakdown {
  transportInr: number;
  accommodationInr: number;
  foodInr: number;
  activitiesInr: number;
  miscellaneousInr: number;
  /** @deprecated kept for Stage 3 backward compatibility */
  contingencyInr?: number;
  totalEstimatedInr: number;
  perPersonInr: number;
  travelers: number;
  days: number;
  nights: number;
  requestedBudgetInr?: number;
  budgetStatus?: "within_budget" | "tight" | "exceeded" | "unrealistic";
  overBudgetByInr?: number;
  budgetAlternatives?: string[];
  dataLabel: "Estimated INR costs (not verified live prices)";
}

export interface StructuredTransportOption {
  mode: "Train" | "Bus" | "Car" | "Bike" | "Flight" | "Other";
  route: string;
  estimatedDuration: string;
  estimatedCostInr: number;
  convenience: "Low" | "Moderate" | "High";
  budgetSuitability: "Best for Budget" | "Balanced" | "Time-Saver" | "Group Value";
  comfortNotes: string;
  isLive: false;
  dataLabel: "Estimated";
}

export interface AccommodationFoodIntelligence {
  nights: number;
  days: number;
  travelers: number;
  accommodationTiers: Array<{
    tier: "Budget" | "Standard" | "Premium";
    categoryLabel: string;
    estimatedNightlyInr: number;
    totalStayInr: number;
  }>;
  foodPerPersonPerDayInr: {
    budget: number;
    standard: number;
    premium: number;
  };
  totalEstimatedFoodInr: number;
  dataLabel: "Estimated (live hotel availability & rates not connected)";
}

export interface CrowdIntelligence {
  typicalLevel: "Low" | "Moderate" | "High" | "Peak";
  notes: string;
  weekendVsWeekday: string;
  festivalAndHolidayImpact: string;
  peakMonths: string[];
  offSeasonMonths: string[];
  lessCrowdedAlternatives: string[];
  disclaimer: "Estimated crowd pattern based on typical tourism seasonality.";
}

export interface SeasonalIntelligence {
  recommendedMonths: string[];
  peakTouristMonths: string[];
  budgetFriendlyMonths: string[];
  avoidOrOffseason?: string[];
  climateSummary: string;
  temperatureRangeC: string;
  monsoonRisk: "Low" | "Moderate" | "High";
  seasonalActivities: string[];
  reasoning: string;
  disclaimer: "Typical historical climate pattern (not a live weather forecast).";
}

export interface StructuredTravelResponse {
  summary: string;
  missingDetailsAsked?: string[];
  destinationOverview?: {
    name: string;
    state: string;
    highlights: string[];
    distanceAndDuration?: string;
  };
  itinerary?: StructuredItineraryDay[];
  budgetBreakdown?: StructuredBudgetBreakdown;
  accommodationAndFood?: AccommodationFoodIntelligence;
  transportComparison?: StructuredTransportOption[];
  bestMonths?: {
    recommended: string[];
    avoidOrOffseason?: string[];
    reasoning: string;
  };
  seasonalIntelligence?: SeasonalIntelligence;
  crowdPatterns?: {
    typicalLevel: "Low" | "Moderate" | "High" | "Peak";
    notes: string;
    lessCrowdedAlternatives?: string[];
  };
  crowdIntelligence?: CrowdIntelligence;
  practicalTips?: string[];
  assumptionsAndUncertainty: string[];
  dataFreshness: {
    hasLiveData: false;
    label: "All costs, crowds, and climate notes are estimates based on typical patterns.";
  };
}
