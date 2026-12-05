import { findDestinationProfile } from "../data/indianDestinations";
import { AccommodationFoodIntelligence } from "../types/travel";

export class StayFoodService {
  public getAccommodationAndFood(params: {
    destination?: string;
    days: number;
    nights: number;
    travelers: number;
    travelStyle: "budget" | "balanced" | "comfort";
  }): AccommodationFoodIntelligence {
    const profile = findDestinationProfile(params.destination);
    const days = Math.max(1, params.days);
    const nights = Math.max(0, params.nights);
    const travelers = Math.max(1, params.travelers);

    const budgetUnits = travelers; // dorm bed / person
    const roomUnits = Math.ceil(travelers / 2); // 2 guests per room

    const styleKey =
      params.travelStyle === "comfort"
        ? "premium"
        : params.travelStyle === "balanced"
        ? "standard"
        : "budget";

    return {
      nights,
      days,
      travelers,
      accommodationTiers: [
        {
          tier: "Budget",
          categoryLabel: "Hostel dorm / basic homestay",
          estimatedNightlyInr: profile.stayPerNightInr.budget,
          totalStayInr: profile.stayPerNightInr.budget * nights * budgetUnits,
        },
        {
          tier: "Standard",
          categoryLabel: "Private budget hotel / guesthouse (2 per room)",
          estimatedNightlyInr: profile.stayPerNightInr.standard,
          totalStayInr: profile.stayPerNightInr.standard * nights * roomUnits,
        },
        {
          tier: "Premium",
          categoryLabel: "Boutique resort / 3-star+ stay (2 per room)",
          estimatedNightlyInr: profile.stayPerNightInr.premium,
          totalStayInr: profile.stayPerNightInr.premium * nights * roomUnits,
        },
      ],
      foodPerPersonPerDayInr: { ...profile.foodPerPersonPerDayInr },
      totalEstimatedFoodInr:
        profile.foodPerPersonPerDayInr[styleKey] * days * travelers,
      dataLabel: "Estimated (live hotel availability & rates not connected)",
    };
  }
}

export const stayFoodService = new StayFoodService();
