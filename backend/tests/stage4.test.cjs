const { describe, it } = require("node:test");
const assert = require("node:assert/strict");

const { budgetService } = require("../dist/services/budget.service");
const { travelService } = require("../dist/services/travel.service");
const { analyticsService } = require("../dist/services/analytics.service");
const { aiService } = require("../dist/services/ai.service");

const mockUser = {
  id: "user-1",
  fullName: "Aarav Sharma",
  email: "aarav@example.com",
  profile: { homeCity: "Bengaluru" },
  preferences: {
    chatbotName: "TravelMate AI",
    theme: "dark",
    currency: "INR",
    defaultBudgetInr: 5000,
    travelStyle: "budget",
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("Stage 4 — Travel Intelligence Engine", () => {
  it("1. computes exact budget arithmetic across separate categories without double-counting", () => {
    const itinerary = [
      {
        day: 1,
        title: "Day 1",
        activities: [
          { timeOfDay: "Morning", title: "Tea Museum", description: "Visit", estimatedCostInr: 200 },
          { timeOfDay: "Afternoon", title: "Park", description: "Walk", estimatedCostInr: 300 },
        ],
      },
    ];

    const result = budgetService.calculateTripBudget({
      destination: "Munnar",
      days: 2,
      nights: 1,
      travelers: 1,
      travelStyle: "budget",
      transportPerPersonInr: 900,
      accommodationPerNightInr: 750,
      foodPerPersonPerDayInr: 350,
      itinerary,
    });

    assert.equal(result.transportInr, 900);
    assert.equal(result.accommodationInr, 750);
    assert.equal(result.foodInr, 700); // 350 * 2 days * 1 traveler
    assert.equal(result.activitiesInr, 500); // summed from itinerary (200 + 300)
    const sum =
      result.transportInr +
      result.accommodationInr +
      result.foodInr +
      result.activitiesInr +
      result.miscellaneousInr;
    assert.equal(result.totalEstimatedInr, sum);
    assert.equal(result.perPersonInr, sum);
  });

  it("2. scales group total and per-person split accurately for multiple travellers", () => {
    const solo = budgetService.calculateTripBudget({
      destination: "Coorg",
      days: 3,
      nights: 2,
      travelers: 1,
      travelStyle: "budget",
    });

    const group = budgetService.calculateTripBudget({
      destination: "Coorg",
      days: 3,
      nights: 2,
      travelers: 4,
      travelStyle: "budget",
    });

    assert.equal(group.travelers, 4);
    assert.equal(group.transportInr, solo.transportInr * 4);
    assert.equal(group.foodInr, solo.foodInr * 4);
    assert.equal(group.perPersonInr, Math.round(group.totalEstimatedInr / 4));
  });

  it("3. scales accommodation & food costs across different trip durations", () => {
    const twoDays = budgetService.calculateTripBudget({
      destination: "Jaipur",
      days: 2,
      nights: 1,
      travelers: 1,
      travelStyle: "budget",
    });
    const fourDays = budgetService.calculateTripBudget({
      destination: "Jaipur",
      days: 4,
      nights: 3,
      travelers: 1,
      travelStyle: "budget",
    });

    assert.equal(fourDays.nights, 3);
    assert.equal(fourDays.accommodationInr, twoDays.accommodationInr * 3);
    assert.equal(fourDays.foodInr, twoDays.foodInr * 2);
  });

  it("4. detects exceeded and unrealistic budgets and suggests alternatives", () => {
    const exceeded = budgetService.calculateTripBudget({
      destination: "Manali",
      days: 4,
      nights: 3,
      travelers: 1,
      travelStyle: "budget",
      requestedBudgetInr: 4000,
    });
    assert.equal(exceeded.budgetStatus, "exceeded");
    assert.ok(exceeded.overBudgetByInr > 0);
    assert.ok(exceeded.budgetAlternatives && exceeded.budgetAlternatives.length > 0);

    const unrealistic = budgetService.calculateTripBudget({
      destination: "Goa",
      days: 5,
      nights: 4,
      travelers: 2,
      travelStyle: "budget",
      requestedBudgetInr: 1500,
    });
    assert.equal(unrealistic.budgetStatus, "unrealistic");
    assert.ok(unrealistic.budgetAlternatives && unrealistic.budgetAlternatives.length > 0);
  });

  it("5. preserves missingDetailsAsked when Gemini requests missing user info", () => {
    const raw = JSON.stringify({
      summary: "I can help plan your trip!",
      missingDetailsAsked: ["Which city are you travelling from?", "How many days do you have?"],
      assumptionsAndUncertainty: ["Estimated baseline only."],
    });
    const enriched = travelService.enrichAndValidateResponse({
      rawText: raw,
      user: mockUser,
      prompt: "Plan a trip",
    });
    assert.deepEqual(enriched.missingDetailsAsked, [
      "Which city are you travelling from?",
      "How many days do you have?",
    ]);
  });

  it("6. validates itineraries and filters empty/malformed days", () => {
    const validated = travelService.validateItinerary([
      {
        day: 1,
        title: "Old Town",
        activities: [
          { timeOfDay: "Morning", title: "Fort Visit", description: "Early entry", estimatedCostInr: 200 },
        ],
      },
      { day: 2, title: "Empty Day", activities: [] },
    ]);
    assert.equal(validated.length, 1);
    assert.equal(validated[0].day, 1);
    assert.equal(validated[0].activities[0].estimatedCostInr, 200);
  });

  it("7. enforces estimated vs live data labels across crowd, seasonal, and transport engines", () => {
    const crowd = analyticsService.getCrowdIntelligence("Munnar");
    assert.equal(
      crowd.disclaimer,
      "Estimated crowd pattern based on typical tourism seasonality."
    );

    const seasonal = analyticsService.getSeasonalIntelligence("Munnar");
    assert.ok(seasonal.disclaimer.toLowerCase().includes("not a live weather forecast"));

    const transport = analyticsService.compareTransport({
      origin: "Bengaluru",
      destination: "Ooty",
      travelers: 2,
    });
    assert.ok(transport.some((t) => t.mode === "Bus"));
    assert.ok(transport.some((t) => t.mode === "Train"));
    assert.ok(transport.some((t) => t.mode === "Car"));
    assert.ok(transport.some((t) => t.mode === "Bike"));
    assert.ok(transport.some((t) => t.mode === "Flight"));
    assert.ok(transport.every((t) => t.isLive === false && t.dataLabel === "Estimated"));
  });

  it("8. handles invalid/non-JSON AI responses gracefully without throwing", () => {
    const enriched = travelService.enrichAndValidateResponse({
      rawText: "Not valid JSON at all {{{",
      user: mockUser,
      prompt: "Plan a trip to Varanasi",
    });
    assert.equal(enriched.summary, "Not valid JSON at all {{{");
    assert.equal(enriched.dataFreshness.hasLiveData, false);
    assert.ok(enriched.assumptionsAndUncertainty.length > 0);
  });

  it("9. automatically falls back to secondary model when primary returns 503", async () => {
    const calls = [];
    const result = await aiService.generateWithFallback({
      models: ["gemini-3.1-flash-lite", "gemini-3-flash-preview"],
      invokeModel: async (modelName) => {
        calls.push(modelName);
        if (modelName === "gemini-3.1-flash-lite") {
          const err = new Error("got status: 503 UNAVAILABLE");
          err.status = 503;
          throw err;
        }
        return JSON.stringify({ summary: "Fallback succeeded" });
      },
    });

    assert.equal(result.modelUsed, "gemini-3-flash-preview");
    assert.deepEqual(calls, [
      "gemini-3.1-flash-lite",
      "gemini-3.1-flash-lite",
      "gemini-3-flash-preview",
    ]);
  });

  it("10. returns a clear user-friendly 503 error when all models fail", async () => {
    await assert.rejects(
      () =>
        aiService.generateWithFallback({
          models: ["gemini-3.1-flash-lite", "gemini-3-flash-preview"],
          invokeModel: async () => {
            const err = new Error("got status: 503 UNAVAILABLE");
            err.status = 503;
            throw err;
          },
        }),
      (err) =>
        err.statusCode === 503 &&
        err.message.includes("high demand (503)")
    );
  });
});
