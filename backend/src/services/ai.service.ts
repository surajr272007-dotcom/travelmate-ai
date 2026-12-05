import { GoogleGenAI } from "@google/genai";
import { env } from "../config/env";
import { PublicUser } from "../models/User";
import { IMessage } from "../models/Conversation";
import { StructuredTravelResponse } from "../types/travel";
import { AppError } from "../utils/AppError";
import { travelService } from "./travel.service";

const REQUEST_TIMEOUT_MS = 25000;
const MAX_HISTORY_MESSAGES = 12;
const BASE_BACKOFF_MS = 500;

const buildSystemInstruction = (user: PublicUser): string => {
  const botName = user.preferences?.chatbotName || "TravelMate AI";
  const homeCity = user.profile?.homeCity || "India";
  const travelStyle = user.preferences?.travelStyle || "budget";
  const defaultBudget = user.preferences?.defaultBudgetInr || 5000;

  return `You are ${botName}, an intelligent, budget-first Indian travel planning assistant ("Plan Smarter. Travel Better. Spend Less.").

USER CONTEXT:
- Traveller Name: ${user.fullName}
- Home City: ${homeCity}
- Preferred Travel Style: ${travelStyle}
- Default Budget Baseline: ₹${defaultBudget} INR
- Default Currency: INR (Indian Rupees)

PLANNING & ITINERARY RULES:
1. Understand natural-language Indian travel requests and follow-up itinerary modifications.
2. If essential trip details (origin city, duration, group size, or budget) are missing, list concise follow-up questions in "missingDetailsAsked" AND still provide a helpful baseline recommendation.
3. Group attractions by geographic proximity to avoid backtracking; account for realistic transit times and typical opening hours; schedule cleanly into Morning, Afternoon, and Evening blocks.
4. Respect the user's budget and travel style. Do NOT invent mathematical totals — provide unit cost estimates (e.g., transportPerPersonInr, accommodationPerNightInr, foodPerPersonPerDayInr, per-activity estimatedCostInr); the backend intelligence engine will compute exact totals, group splits, and over-budget checks.
5. Compare relevant Indian transport modes (Bus, Train, Car, Bike, Flight) with realistic duration and comfort notes.

ACCURACY & HONESTY RULES (CRITICAL):
- You do NOT have access to live ticket prices, real-time hotel availability, live crowd levels, live traffic, or current weather.
- NEVER present invented live information as verified fact.
- Clearly label all costs as *estimated* in INR and seasonal/crowd insights as *typical historical patterns*.

OUTPUT FORMAT:
Respond ONLY with a valid JSON object matching this structure:
{
  "summary": "Direct, conversational recommendation in plain text.",
  "missingDetailsAsked": ["Optional concise clarifying question if origin/days/group size was omitted"],
  "tripMeta": {
    "days": 3,
    "nights": 2,
    "travelers": 1,
    "requestedBudgetInr": 5000,
    "originCity": "${homeCity}"
  },
  "destinationOverview": {
    "name": "Destination Name",
    "state": "Indian State/UT",
    "highlights": ["Highlight 1", "Highlight 2"],
    "distanceAndDuration": "Approximate distance & travel time from origin"
  },
  "itinerary": [
    {
      "day": 1,
      "title": "Geographic zone / Day theme",
      "activities": [
        {
          "timeOfDay": "Morning | Afternoon | Evening",
          "title": "Activity name",
          "description": "Concise practical detail respecting opening hours & proximity",
          "estimatedCostInr": 250,
          "estimatedDurationHours": 2.5,
          "transitNote": "e.g. 20 min shared auto from town centre"
        }
      ]
    }
  ],
  "budgetBreakdown": {
    "transportPerPersonInr": 900,
    "accommodationPerNightInr": 750,
    "foodPerPersonPerDayInr": 350,
    "travelers": 1
  },
  "transportComparison": [
    {
      "mode": "Train | Bus | Car | Bike | Flight",
      "route": "Origin -> Destination",
      "estimatedDuration": "e.g. 5h 30m",
      "estimatedCostInr": 550,
      "comfortNotes": "Brief cost vs comfort note"
    }
  ],
  "practicalTips": ["Budget or transit tip 1", "Tip 2"],
  "assumptionsAndUncertainty": [
    "All INR amounts are illustrative estimates, not live verified fares.",
    "Actual prices vary by booking window, season, and availability."
  ]
}`;
};

const withTimeout = <T>(promise: Promise<T>, ms: number): Promise<T> =>
  new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => reject(new AppError("AI request timed out.", 504)),
      ms
    );
    promise
      .then((val) => {
        clearTimeout(timer);
        resolve(val);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });

const sleep = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));

const redactSecrets = (text: string): string =>
  text
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_API_KEY]")
    .replace(/key=[^&\s"']+/gi, "key=[REDACTED]");

const extractErrorDetails = (err: unknown): {
  name: string;
  httpStatus?: number;
  safeMessage: string;
} => {
  if (err instanceof AppError) {
    return {
      name: "AppError",
      httpStatus: err.statusCode,
      safeMessage: redactSecrets(err.message),
    };
  }

  const name =
    typeof err === "object" && err !== null && "name" in err
      ? String((err as { name?: unknown }).name)
      : "UnknownError";
  const rawMessage = err instanceof Error ? err.message : String(err);
  const safeMessage = redactSecrets(rawMessage);

  const statusMatch = safeMessage.match(/got status:\s*(\d{3})/i);
  const explicitStatus =
    typeof err === "object" && err !== null && "status" in err
      ? Number((err as { status?: unknown }).status)
      : undefined;
  const httpStatus =
    explicitStatus || (statusMatch ? Number(statusMatch[1]) : undefined);

  return { name, httpStatus, safeMessage };
};

export class AiService {
  public getModelChain(primaryOverride?: string): string[] {
    const primary = (primaryOverride || env.geminiModel).trim();
    const chain = [primary, ...env.geminiFallbackModels];
    return Array.from(new Set(chain.filter(Boolean)));
  }

  private getClient(): GoogleGenAI {
    const key = env.geminiApiKey;
    if (
      !key ||
      key.includes("your_google_gemini") ||
      key.length < 20 ||
      /\s/.test(key)
    ) {
      console.error(
        `[AI Service] Configuration error: GEMINI_API_KEY in backend/.env is missing or malformed (length=${key.length}, hasWhitespace=${/\s/.test(key)}).`
      );
      throw new AppError(
        "GEMINI_API_KEY in backend/.env is missing or malformed. Paste only the raw API key and restart the backend.",
        503
      );
    }
    return new GoogleGenAI({ apiKey: key });
  }

  public isConfigured(): boolean {
    const key = env.geminiApiKey;
    return Boolean(
      key &&
        !key.includes("your_google_gemini") &&
        key.length >= 20 &&
        !/\s/.test(key)
    );
  }

  /**
   * Executes a Gemini request across the configured primary + fallback model chain
   * with exponential backoff on transient 503/429/504 errors.
   */
  public async generateWithFallback(params: {
    invokeModel: (modelName: string) => Promise<string>;
    models?: string[];
  }): Promise<{ text: string; modelUsed: string }> {
    const models = params.models?.length ? params.models : this.getModelChain();
    let lastDetails: { name: string; httpStatus?: number; safeMessage: string } | null = null;

    for (let mIdx = 0; mIdx < models.length; mIdx++) {
      const modelName = models[mIdx];
      // Primary model gets 1 backoff retry on transient 503/429/504; fallbacks get 1 clean attempt
      const maxAttempts = mIdx === 0 ? 2 : 1;

      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        try {
          const text = await params.invokeModel(modelName);
          if (!text || !text.trim()) {
            throw new AppError("Empty response received from Gemini AI.", 502);
          }
          console.info(
            `[AI Service] Response generated | model=${modelName} | attempt=${attempt}`
          );
          return { text, modelUsed: modelName };
        } catch (err) {
          const details = extractErrorDetails(err);
          lastDetails = details;

          console.error(
            `[AI Service] Model failure | model=${modelName} | attempt=${attempt} | category=${details.name} | httpStatus=${details.httpStatus ?? "none"} | message=${details.safeMessage}`
          );

          // Non-retryable auth/API-key errors: fail immediately without hammering fallback models
          if (
            details.httpStatus === 400 ||
            details.httpStatus === 403 ||
            details.safeMessage.includes("API_KEY_INVALID")
          ) {
            throw new AppError(
              `Gemini API rejected the request (${details.httpStatus ?? 400}). Please verify GEMINI_API_KEY in backend/.env.`,
              502
            );
          }

          if (details.httpStatus === 503 && details.safeMessage.includes("GEMINI_API_KEY")) {
            throw new AppError(details.safeMessage, 503);
          }

          // 404 model not found -> immediately try next fallback model
          if (details.httpStatus === 404) {
            break;
          }

          // Transient 503 (high demand), 429, or 504 timeout -> backoff before retry/fallback
          const isTransient =
            details.httpStatus === 503 ||
            details.httpStatus === 429 ||
            details.httpStatus === 504 ||
            details.safeMessage.includes("UNAVAILABLE");

          if (isTransient && attempt < maxAttempts) {
            const jitter = Math.floor(Math.random() * 150);
            const delayMs = BASE_BACKOFF_MS * Math.pow(2, attempt - 1) + jitter;
            await sleep(delayMs);
            continue;
          }

          if (mIdx < models.length - 1) {
            console.warn(
              `[AI Service] Falling back from ${modelName} to ${models[mIdx + 1]}...`
            );
            await sleep(250);
          }
        }
      }
    }

    if (lastDetails?.httpStatus === 429) {
      throw new AppError(
        "Gemini AI rate limit or quota is temporarily exceeded across available models. Please try again in a minute.",
        429
      );
    }

    throw new AppError(
      "TravelMate AI's Gemini models are currently experiencing high demand (503). Please try again in a few moments.",
      503
    );
  }

  public async generateTravelResponse(params: {
    user: PublicUser;
    history: IMessage[];
    prompt: string;
    primaryModelOverride?: string;
  }): Promise<StructuredTravelResponse> {
    const client = this.getClient();
    const systemInstruction = buildSystemInstruction(params.user);

    const recentHistory = params.history
      .slice(-MAX_HISTORY_MESSAGES)
      .filter((m) => m.role === "user" || m.role === "assistant")
      .map((m) => ({
        role: m.role === "assistant" ? ("model" as const) : ("user" as const),
        parts: [{ text: m.structuredData ? JSON.stringify(m.structuredData) : m.content }],
      }));

    const contents = [
      ...recentHistory,
      { role: "user" as const, parts: [{ text: params.prompt }] },
    ];

    const models = this.getModelChain(params.primaryModelOverride);

    const { text } = await this.generateWithFallback({
      models,
      invokeModel: async (modelName) => {
        const response = await withTimeout(
          client.models.generateContent({
            model: modelName,
            contents,
            config: {
              systemInstruction,
              responseMimeType: "application/json",
              temperature: 0.4,
            },
          }),
          REQUEST_TIMEOUT_MS
        );
        return response.text || "";
      },
    });

    return travelService.enrichAndValidateResponse({
      rawText: text,
      user: params.user,
      prompt: params.prompt,
    });
  }
}

export const aiService = new AiService();
