"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Sun,
  Moon,
  User,
  Sliders,
  Bot,
  Check,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { UserSettings } from "@/types/travel";
import { useAuth } from "@/hooks/useAuth";
import {
  ApiError,
  updatePreferencesApi,
  updateProfileApi,
} from "@/services/api";

interface SettingsViewProps {
  settings: UserSettings;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
}

export function SettingsView({
  settings,
  onUpdateSettings,
}: SettingsViewProps) {
  const { user, setUser } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName ?? "");
  const [bio, setBio] = useState(user?.profile?.bio ?? "");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
      setBio(user.profile?.bio ?? "");
    }
  }, [user]);

  const handleSaveToAccount = async () => {
    if (!user) return;
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");

    try {
      await updateProfileApi({
        fullName: fullName.trim() || user.fullName,
        homeCity: settings.homeCity,
        bio: bio.trim(),
      });

      const prefResult = await updatePreferencesApi({
        chatbotName: settings.chatbotName,
        theme: settings.theme,
        currency: "INR",
        defaultBudgetInr: settings.defaultBudgetInr,
        travelStyle: settings.travelStyle,
      });

      setUser(prefResult.user);
      setStatusMessage("Profile and preferences saved to your account.");
    } catch (err) {
      if (err instanceof ApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage("Failed to save settings.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            Workspace & Preferences
          </h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
            {user
              ? "Manage your TravelMate AI profile, theme, and default India travel preferences."
              : "Changes are saved locally. Log in to sync preferences to your MongoDB Atlas account."}
          </p>
        </div>

        {user ? (
          <button
            type="button"
            onClick={handleSaveToAccount}
            disabled={saving}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-900 text-white dark:bg-saffron-500 dark:text-obsidian-950 text-xs font-semibold hover:opacity-90 disabled:opacity-50 transition-opacity"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </button>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-zinc-200 dark:border-white/10 text-xs font-medium text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-obsidian-800"
          >
            Log in to Sync
          </Link>
        )}
      </div>

      {statusMessage && (
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300">
          <Check className="w-4 h-4 shrink-0" />
          <span>{statusMessage}</span>
        </div>
      )}

      {errorMessage && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-center gap-2 text-xs text-rose-600 dark:text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Profile Layout */}
      <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4 text-saffron-500" />
            <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
              Traveller Profile
            </h3>
          </div>
          <span className="text-[11px] font-mono px-2.5 py-1 rounded-lg bg-zinc-100 dark:bg-obsidian-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-white/10">
            Default Currency: INR (₹)
          </span>
        </div>

        {user ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="profile-fullname"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Full Name
              </label>
              <input
                id="profile-fullname"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
              />
            </div>
            <div>
              <label
                htmlFor="profile-email"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                disabled
                value={user.email}
                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-obsidian-800 px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400 cursor-not-allowed"
              />
            </div>
            <div className="sm:col-span-2">
              <label
                htmlFor="profile-bio"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
              >
                Travel Bio
              </label>
              <input
                id="profile-bio"
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Backpacker exploring offbeat hill stations & heritage trains"
                className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
              />
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-full bg-saffron-500/15 border border-saffron-500/30 flex items-center justify-center text-sm font-semibold text-saffron-600 dark:text-saffron-400">
                GT
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                  Guest Traveller
                </div>
                <div className="text-xs text-zinc-500 dark:text-zinc-400">
                  Sign in or create an account to persist your profile and settings
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chatbot & Theme */}
      <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Bot className="w-4 h-4 text-saffron-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Assistant & Appearance
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="chatbot-name"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            >
              Chatbot Display Name
            </label>
            <input
              id="chatbot-name"
              type="text"
              value={settings.chatbotName}
              onChange={(e) =>
                onUpdateSettings({ chatbotName: e.target.value })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
              placeholder="TravelMate AI"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5">
              Interface Theme
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: "dark" })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  settings.theme === "dark"
                    ? "border-saffron-500 bg-saffron-500/15 text-saffron-500"
                    : "border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Moon className="w-3.5 h-3.5" /> Dark
              </button>
              <button
                type="button"
                onClick={() => onUpdateSettings({ theme: "light" })}
                className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                  settings.theme === "light"
                    ? "border-saffron-500 bg-saffron-500/15 text-saffron-600"
                    : "border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400"
                }`}
              >
                <Sun className="w-3.5 h-3.5" /> Light
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Travel Preferences */}
      <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-saffron-500" />
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
            Default Travel Preferences
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="home-city"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            >
              Home City (India)
            </label>
            <input
              id="home-city"
              type="text"
              value={settings.homeCity}
              onChange={(e) => onUpdateSettings({ homeCity: e.target.value })}
              className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
            />
          </div>

          <div>
            <label
              htmlFor="default-budget"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            >
              Default Trip Budget (INR)
            </label>
            <input
              id="default-budget"
              type="number"
              min={500}
              step={500}
              value={settings.defaultBudgetInr}
              onChange={(e) =>
                onUpdateSettings({
                  defaultBudgetInr: Number(e.target.value) || 5000,
                })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
            />
          </div>

          <div>
            <label
              htmlFor="travel-style"
              className="block text-xs font-medium text-zinc-700 dark:text-zinc-300 mb-1.5"
            >
              Travel Style
            </label>
            <select
              id="travel-style"
              value={settings.travelStyle}
              onChange={(e) =>
                onUpdateSettings({
                  travelStyle: e.target.value as UserSettings["travelStyle"],
                })
              }
              className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 px-3 py-2 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-saffron-500/40"
            >
              <option value="budget">Ultra-Budget (Hostels & Trains)</option>
              <option value="balanced">Balanced Value</option>
              <option value="comfort">Comfort First</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
