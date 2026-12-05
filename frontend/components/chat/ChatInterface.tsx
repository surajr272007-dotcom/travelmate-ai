"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  Send,
  Paperclip,
  Sparkles,
  Loader2,
  Compass,
  AlertCircle,
  RotateCcw,
  Wifi,
  WifiOff,
} from "lucide-react";
import { AuthUser, ChatMessage } from "@/types/travel";
import { SUGGESTED_PROMPTS } from "@/lib/sampleData";
import {
  QuickActionItem,
  QuickActionsGrid,
} from "@/components/dashboard/QuickActionsGrid";
import { StructuredTravelCard } from "./StructuredTravelCard";

interface ChatInterfaceProps {
  user: AuthUser | null;
  chatbotName: string;
  messages: ChatMessage[];
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  socketConnected: boolean;
  error: string | null;
  onRetry?: () => void;
  onNavigateExplore: () => void;
}

export function ChatInterface({
  user,
  chatbotName,
  messages,
  onSendMessage,
  isLoading,
  socketConnected,
  error,
  onRetry,
  onNavigateExplore,
}: ChatInterfaceProps) {
  const [input, setInput] = useState("");
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading, error]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    onSendMessage(trimmed);
    setInput("");
  };

  const handleQuickAction = (action: QuickActionItem) => {
    if (action.targetSection === "explore") {
      onNavigateExplore();
      return;
    }
    if (user) {
      onSendMessage(action.prompt);
    } else {
      setInput(action.prompt);
    }
  };

  const isEmpty = messages.length === 0;

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable conversation area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-6">
        <div className="max-w-4xl mx-auto">
          {isEmpty ? (
            <div className="space-y-8 py-4 sm:py-8">
              {/* Welcome Greeting */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-saffron-500/10 border border-saffron-500/20 text-xs font-medium text-saffron-600 dark:text-saffron-400">
                    <Compass className="w-3.5 h-3.5" />
                    <span>India Budget Travel Intelligence • INR (₹)</span>
                  </div>

                  {user && (
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border ${
                        socketConnected
                          ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20"
                          : "bg-zinc-100 dark:bg-obsidian-800 text-zinc-500 dark:text-zinc-400 border-zinc-200 dark:border-white/10"
                      }`}
                    >
                      {socketConnected ? (
                        <>
                          <Wifi className="w-3 h-3" /> Live Socket Connected
                        </>
                      ) : (
                        <>
                          <WifiOff className="w-3 h-3" /> Connecting...
                        </>
                      )}
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                  Namaste, {user ? user.fullName.split(" ")[0] : "Traveller"}. Where in India are we heading?
                </h1>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
                  I am{" "}
                  <span className="font-medium text-zinc-900 dark:text-zinc-200">
                    {chatbotName}
                  </span>{" "}
                  — your budget-first travel companion for discovering affordable
                  Indian destinations, day-wise itineraries, crowd patterns, and
                  train vs. bus vs. flight trade-offs.
                </p>

                {!user && (
                  <div className="rounded-xl border border-saffron-500/25 bg-saffron-500/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-zinc-700 dark:text-zinc-300">
                      Sign in to chat with Gemini AI in real time and save your
                      trip conversations to MongoDB Atlas.
                    </p>
                    <Link
                      href="/login"
                      className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-saffron-500 dark:text-obsidian-950 hover:opacity-90"
                    >
                      Log in to Start
                    </Link>
                  </div>
                )}
              </div>

              {/* Suggested Prompts */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  <Sparkles className="w-3.5 h-3.5 text-saffron-500" />
                  <span>Suggested Prompts</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => onSendMessage(prompt)}
                      className="text-left rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 px-4 py-3 text-xs sm:text-sm text-zinc-800 dark:text-zinc-200 hover:border-saffron-500/50 dark:hover:border-saffron-500/40 hover:bg-zinc-50 dark:hover:bg-obsidian-850 transition-all"
                    >
                      “{prompt}”
                    </button>
                  ))}
                </div>
              </div>

              {/* Travel Quick Actions */}
              <div className="space-y-2.5">
                <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  Travel Quick Actions
                </div>
                <QuickActionsGrid onSelectAction={handleQuickAction} />
              </div>
            </div>
          ) : (
            <div className="space-y-5 pb-4">
              {messages.map((msg, index) => {
                const key = msg._id || msg.id || `msg-${index}`;
                return (
                  <div
                    key={key}
                    className={`flex ${
                      msg.role === "user" ? "justify-end" : "justify-start"
                    }`}
                  >
                    {msg.role === "user" ? (
                      <div className="max-w-[85%] sm:max-w-[75%] rounded-2xl rounded-br-md bg-zinc-900 text-white dark:bg-saffron-500 dark:text-obsidian-950 px-4 py-3 text-sm leading-relaxed shadow-sm">
                        {msg.content}
                      </div>
                    ) : (
                      <div className="max-w-[95%] sm:max-w-[88%] flex items-start gap-3">
                        <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                          <Compass className="w-3.5 h-3.5 text-saffron-500" />
                        </div>
                        <div className="flex-1 rounded-2xl rounded-tl-md border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 px-4 py-3.5 space-y-2">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-saffron-600 dark:text-saffron-400">
                            {chatbotName}
                          </div>
                          {msg.structuredData ? (
                            <StructuredTravelCard data={msg.structuredData} />
                          ) : (
                            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed whitespace-pre-line">
                              {msg.content}
                            </p>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-white/10 flex items-center justify-center shrink-0">
                    <Loader2 className="w-3.5 h-3.5 text-saffron-500 animate-spin" />
                  </div>
                  <div className="rounded-2xl rounded-tl-md border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 px-4 py-3 text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-2">
                    <span>{chatbotName} is planning your itinerary & INR budget...</span>
                  </div>
                </div>
              )}

              {error && (
                <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-600 dark:text-rose-300">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                  {onRetry && (
                    <button
                      type="button"
                      onClick={onRetry}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-500/30 hover:bg-rose-500/15 font-medium"
                    >
                      <RotateCcw className="w-3 h-3" /> Retry
                    </button>
                  )}
                </div>
              )}

              <div ref={endRef} />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Message Composer */}
      <div className="border-t border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-obsidian-950/80 backdrop-blur-md px-4 sm:px-6 py-3.5">
        <form
          onSubmit={handleSubmit}
          className="max-w-4xl mx-auto flex items-end gap-2 rounded-2xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-900 p-2 focus-within:ring-2 focus-within:ring-saffron-500/35 focus-within:border-saffron-500/50 transition-all"
        >
          <button
            type="button"
            disabled
            title="Attachments will be supported in a future stage"
            className="p-2 rounded-xl text-zinc-400 dark:text-zinc-600 cursor-not-allowed shrink-0"
            aria-label="Attachments coming soon"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <textarea
            id="chat-message-input"
            name="message"
            rows={1}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
            placeholder={
              user
                ? "Ask about destinations, INR budgets, crowd patterns, or modify your itinerary..."
                : "Sign in to chat with TravelMate AI..."
            }
            className="flex-1 bg-transparent resize-none py-2 px-1 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none max-h-32"
          />

          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="p-2.5 rounded-xl bg-zinc-900 text-white dark:bg-saffron-500 dark:text-obsidian-950 disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition-opacity shrink-0"
            aria-label="Send message"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
        <p className="max-w-4xl mx-auto text-center text-[11px] text-zinc-400 dark:text-zinc-500 mt-2">
          Estimates are generated by AI in INR and may vary by booking date, season, and availability.
        </p>
      </div>
    </div>
  );
}
