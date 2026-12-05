"use client";

import React, { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2, LogOut, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocalSettings } from "@/hooks/useLocalSettings";
import { SettingsView } from "@/components/dashboard/SettingsView";
import { Logo } from "@/components/ui/Logo";

export default function ProtectedAccountPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { settings, updateSettings } = useLocalSettings();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?redirect=/account");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-obsidian-950 flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-sm text-zinc-500 dark:text-zinc-400">
          <Loader2 className="w-4 h-4 animate-spin text-saffron-500" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-obsidian-950">
      <header className="h-14 border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-obsidian-950/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Logo size="sm" />
          <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <ShieldCheck className="w-3 h-3" /> Authenticated Session
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-obsidian-800"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Dashboard
          </Link>
          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-xl bg-zinc-900 text-white dark:bg-obsidian-800 dark:text-zinc-100 border border-zinc-800 dark:border-white/10 hover:opacity-90"
          >
            <LogOut className="w-3.5 h-3.5" /> Log out
          </button>
        </div>
      </header>

      <main className="py-4">
        <SettingsView settings={settings} onUpdateSettings={updateSettings} />
      </main>
    </div>
  );
}
