import {
  AuthUser,
  ChatMessage,
  ConversationDetail,
  ConversationSummary,
} from "@/types/travel";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export class ApiError extends Error {
  public readonly status: number;

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
}

async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the TravelMate AI backend server. Ensure the backend is running.",
      0
    );
  }

  let body: ApiEnvelope<T> | null = null;
  try {
    body = (await response.json()) as ApiEnvelope<T>;
  } catch {
    // Non-JSON response
  }

  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message || `Request failed with status ${response.status}.`,
      response.status
    );
  }

  return body.data as T;
}

export async function registerApi(payload: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginApi(payload: {
  email: string;
  password: string;
}): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function logoutApi(): Promise<void> {
  await apiRequest<unknown>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getMeApi(): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>("/api/auth/me", {
    method: "GET",
    cache: "no-store",
  });
}

export async function updateProfileApi(payload: {
  fullName?: string;
  homeCity?: string;
  bio?: string;
  phone?: string;
}): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>("/api/users/profile", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function updatePreferencesApi(payload: {
  chatbotName?: string;
  theme?: "dark" | "light";
  currency?: "INR";
  defaultBudgetInr?: number;
  travelStyle?: "budget" | "balanced" | "comfort";
}): Promise<{ user: AuthUser }> {
  return apiRequest<{ user: AuthUser }>("/api/users/preferences", {
    method: "PUT",
    body: JSON.stringify(payload),
  });
}

export async function listConversationsApi(): Promise<{
  conversations: ConversationSummary[];
}> {
  return apiRequest<{ conversations: ConversationSummary[] }>(
    "/api/conversations",
    { method: "GET", cache: "no-store" }
  );
}

export async function createConversationApi(
  title?: string
): Promise<{ conversation: ConversationDetail }> {
  return apiRequest<{ conversation: ConversationDetail }>(
    "/api/conversations",
    {
      method: "POST",
      body: JSON.stringify({ title }),
    }
  );
}

export async function getConversationApi(
  id: string
): Promise<{ conversation: ConversationDetail }> {
  return apiRequest<{ conversation: ConversationDetail }>(
    `/api/conversations/${id}`,
    { method: "GET", cache: "no-store" }
  );
}

export async function deleteConversationApi(id: string): Promise<void> {
  await apiRequest<unknown>(`/api/conversations/${id}`, {
    method: "DELETE",
  });
}

export async function sendMessageApi(
  conversationId: string,
  content: string
): Promise<{
  userMessage: ChatMessage;
  assistantMessage: ChatMessage;
  conversationTitle: string;
}> {
  return apiRequest(`/api/conversations/${conversationId}/messages`, {
    method: "POST",
    body: JSON.stringify({ content }),
  });
}
