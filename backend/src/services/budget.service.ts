import { DestinationIntelligenceProfile, findDestinationProfile } from "../data/indianDestinations";
import { StructuredBudgetBreakdown, StructuredItineraryDay } from "../types/travel";

export interface BudgetCalculationInput {
  destination?: string;
  days: number;
  nights?: number;
  travelers: number;
  travelStyle: "budget" | "balanced" | "comfort";
  requestedBudgetInr?: number;
  transportPerPersonInr?: number;
  accommodationPerNightInr?: number;
  foodPerPersonPerDayInr?: number;
  itinerary?: StructuredItineraryDay[];
  activitiesTotalInr?: number;
}

const MINIMUM_VIABLE_PER_PERSON_PER_DAY_INR = 900;

export class BudgetService {
  /**
   * Deterministic INR budget calculator.
   * Prevents double-counting and never relies on AI-generated arithmetic totals.
   */
  public calculateTripBudget(input: BudgetCalculationInput): StructuredBudgetBreakdown {
    const days = Math.max(1, Math.min(30, Math.round(input.days || 1)));
    const nights =
      input.nights !== undefined
        ? Math.max(0, Math.min(days, Math.round(input.nights)))
        : Math.max(0, days - 1);
    const travelers = Math.max(1, Math.min(50, Math.round(input.travelers || 1)));

    const profile: DestinationIntelligenceProfile = findDestinationProfile(
      input.destination
    );

    const styleKey =
      input.travelStyle === "comfort"
        ? "premium"
        : input.travelStyle === "balanced"
        ? "standard"
        : "budget";

    // 1. Transport (round-trip per person * travelers)
    const transportPerPerson =
      input.transportPerPersonInr !== undefined && input.transportPerPersonInr >= 0
        ? Math.round(input.transportPerPersonInr)
        : profile.typicalTransportPerPersonInr;
    const transportInr = transportPerPerson * travelers;

    // 2. Accommodation (per night * nights * rooms/beds)
    // Budget dorms charge per person; standard/comfort rooms sleep 2 per room
    const baseNightly =
      input.accommodationPerNightInr !== undefined && input.accommodationPerNightInr >= 0
        ? Math.round(input.accommodationPerNightInr)
        : profile.stayPerNightInr[styleKey];
    const units = styleKey === "budget" ? travelers : Math.ceil(travelers / 2);
    const accommodationInr = baseNightly * nights * units;

    // 3. Food (per person per day * days * travelers)
    const dailyFood =
      input.foodPerPersonPerDayInr !== undefined && input.foodPerPersonPerDayInr >= 0
        ? Math.round(input.foodPerPersonPerDayInr)
        : profile.foodPerPersonPerDayInr[styleKey];
    const foodInr = dailyFood * days * travelers;

    // 4. Activities (summed from itinerary if present to prevent double-counting, else baseline)
    let activitiesPerPerson = 0;
    if (input.itinerary && input.itinerary.length > 0) {
      activitiesPerPerson = input.itinerary.reduce(
        (daySum, day) =>
          daySum +
          day.activities.reduce(
            (actSum, act) => actSum + Math.max(0, Math.round(act.estimatedCostInr || 0)),
            0
          ),
        0
      );
    }

    const activitiesInr =
      input.activitiesTotalInr !== undefined && input.activitiesTotalInr >= 0
        ? Math.round(input.activitiesTotalInr)
        : activitiesPerPerson > 0
        ? activitiesPerPerson * travelers
        : 250 * days * travelers;

    // 5. Miscellaneous / contingency buffer (10% of core trip costs, rounded to nearest 50)
    const subtotal = transportInr + accommodationInr + foodInr + activitiesInr;
    const miscellaneousInr = Math.round((subtotal * 0.1) / 50) * 50;

    // Exact deterministic total
    const totalEstimatedInr = subtotal + miscellaneousInr;
    const perPersonInr = Math.round(totalEstimatedInr / travelers);

    // Budget realism & exceeded detection
    let budgetStatus: StructuredBudgetBreakdown["budgetStatus"];
    let overBudgetByInr: number | undefined;
    const budgetAlternatives: string[] = [];

    if (input.requestedBudgetInr !== undefined && input.requestedBudgetInr > 0) {
      const requested = Math.round(input.requestedBudgetInr);
      const minimumFloor =
        MINIMUM_VIABLE_PER_PERSON_PER_DAY_INR * days * travelers;

      if (requested < minimumFloor) {
        budgetStatus = "unrealistic";
        overBudgetByInr = Math.max(0, totalEstimatedInr - requested);
        budgetAlternatives.push(
          `₹${requested.toLocaleString("en-IN")} for ${days} day(s) (${travelers} traveller${travelers > 1 ? "s" : ""}) is below a realistic baseline (~₹${MINIMUM_VIABLE_PER_PERSON_PER_DAY_INR}/person/day).`,
          "Consider shortening the trip by 1 day, travelling by overnight Sleeper train/state bus, or choosing a closer weekend destination."
        );
      } else if (totalEstimatedInr > requested) {
        budgetStatus = "exceeded";
        overBudgetByInr = totalEstimatedInr - requested;
        budgetAlternatives.push(
          `Estimated total exceeds your ₹${requested.toLocaleString("en-IN")} target by ~₹${overBudgetByInr.toLocaleString("en-IN")}.`,
          "Switch to hostel dorms / budget homestays and state-run buses or Sleeper class trains.",
          "Prioritize free nature trails, public ghats/beaches, and local thali meals over paid attractions."
        );
      } else if (totalEstimatedInr > requested * 0.9) {
        budgetStatus = "tight";
        budgetAlternatives.push(
          "Your budget fits, but leaves under 10% headroom — book train/bus tickets early to avoid surge fares."
        );
      } else {
        budgetStatus = "within_budget";
      }
    }

    return {
      transportInr,
      accommodationInr,
      foodInr,
      activitiesInr,
      miscellaneousInr,
      totalEstimatedInr,
      perPersonInr,
      travelers,
      days,
      nights,
      ...(input.requestedBudgetInr !== undefined && {
        requestedBudgetInr: Math.round(input.requestedBudgetInr),
      }),
      ...(budgetStatus && { budgetStatus }),
      ...(overBudgetByInr !== undefined && { overBudgetByInr }),
      ...(budgetAlternatives.length > 0 && { budgetAlternatives }),
      dataLabel: "Estimated INR costs (not verified live prices)",
    };
  }
}

export const budgetService = new BudgetService();
