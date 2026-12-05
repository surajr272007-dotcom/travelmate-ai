export type CrowdLevel = "Low" | "Moderate" | "High" | "Peak";

export type SeasonRating = "best" | "good" | "crowded" | "offseason";

export interface MonthRecommendation {
  month: string;
  rating: SeasonRating;
  note: string;
}

export interface Destination {
  id: string;
  name: string;
  state: string;
  region: "North" | "South" | "West" | "East" | "Northeast";
  tagline: string;
  imageUrl: string;
  gallery: { url: string; caption: string }[];
  illustrativeDailyBudgetInr: number;
  illustrativeWeekendBudgetInr: number;
  crowdLevel: CrowdLevel;
  bestMonths: string[];
  monthlyCalendar: MonthRecommendation[];
  highlights: string[];
}

export interface BudgetCategory {
  label: string;
  amountInr: number;
  colorClass: string;
}

export interface TransportOption {
  mode: "Train" | "Bus" | "Flight";
  routeExample: string;
  duration: string;
  illustrativeCostInr: number;
  comfortScore: number; // 1 to 5
  bestFor: string;
}

export interface ItineraryActivity {
  timeOfDay: "Morning" | "Afternoon" | "Evening";
  title: string;
  description: string;
  illustrativeCostInr: number;
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: ItineraryActivity[];
}

export interface SavedTrip {
  id: string;
  title: string;
  destination: string;
  state: string;
  days: number;
  travelers: number;
  illustrativeTotalInr: number;
  bestMonth: string;
  crowdLevel: CrowdLevel;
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
  itinerary?: Array<{
    day: number;
    title: string;
    activities: Array<{
      timeOfDay: string;
      title: string;
      description: string;
      estimatedCostInr: number;
      estimatedDurationHours?: number;
      transitNote?: string;
    }>;
  }>;
  budgetBreakdown?: {
    transportInr: number;
    accommodationInr: number;
    foodInr: number;
    activitiesInr: number;
    miscellaneousInr?: number;
    contingencyInr?: number;
    totalEstimatedInr: number;
    perPersonInr?: number;
    travelers?: number;
    days?: number;
    nights?: number;
    requestedBudgetInr?: number;
    budgetStatus?: "within_budget" | "tight" | "exceeded" | "unrealistic";
    overBudgetByInr?: number;
    budgetAlternatives?: string[];
    dataLabel?: string;
  };
  accommodationAndFood?: {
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
    dataLabel: string;
  };
  transportComparison?: Array<{
    mode: "Train" | "Bus" | "Car" | "Bike" | "Flight" | "Other";
    route: string;
    estimatedDuration: string;
    estimatedCostInr: number;
    convenience?: "Low" | "Moderate" | "High";
    budgetSuitability?: string;
    comfortNotes: string;
    isLive?: boolean;
    dataLabel?: string;
  }>;
  bestMonths?: {
    recommended: string[];
    avoidOrOffseason?: string[];
    reasoning: string;
  };
  seasonalIntelligence?: {
    recommendedMonths: string[];
    peakTouristMonths: string[];
    budgetFriendlyMonths: string[];
    avoidOrOffseason?: string[];
    climateSummary: string;
    temperatureRangeC: string;
    monsoonRisk: "Low" | "Moderate" | "High";
    seasonalActivities: string[];
    reasoning: string;
    disclaimer: string;
  };
  crowdPatterns?: {
    typicalLevel: CrowdLevel;
    notes: string;
    lessCrowdedAlternatives?: string[];
  };
  crowdIntelligence?: {
    typicalLevel: CrowdLevel;
    notes: string;
    weekendVsWeekday: string;
    festivalAndHolidayImpact: string;
    peakMonths: string[];
    offSeasonMonths: string[];
    lessCrowdedAlternatives: string[];
    disclaimer: string;
  };
  practicalTips?: string[];
  assumptionsAndUncertainty: string[];
  dataFreshness?: {
    hasLiveData: boolean;
    label: string;
  };
}

export interface ChatMessage {
  id?: string;
  _id?: string;
  role: "user" | "assistant" | "system";
  content: string;
  structuredData?: StructuredTravelResponse;
  createdAt?: string;
  timestamp?: string;
}

export interface ConversationSummary {
  id: string;
  title: string;
  destination?: string;
  budgetInr?: number;
  messageCount: number;
  updatedAt: string;
  createdAt: string;
}

export interface ConversationDetail {
  id: string;
  title: string;
  destination?: string;
  budgetInr?: number;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface ConversationPreview {
  id: string;
  title: string;
  destination: string;
  updatedAt: string;
  budgetTagInr?: number;
}

export type DashboardSection = "chat" | "explore" | "saved" | "settings";

export interface UserSettings {
  chatbotName: string;
  theme: "dark" | "light";
  homeCity: string;
  defaultBudgetInr: number;
  travelStyle: "budget" | "balanced" | "comfort";
}

export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  profile: {
    bio?: string;
    phone?: string;
    homeCity?: string;
  };
  preferences: {
    chatbotName: string;
    theme: "dark" | "light";
    currency: "INR";
    defaultBudgetInr: number;
    travelStyle: "budget" | "balanced" | "comfort";
  };
  createdAt: string;
  updatedAt: string;
}
