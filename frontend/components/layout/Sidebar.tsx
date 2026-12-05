"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  MessageSquare,
  Bookmark,
  Compass,
  Settings,
  PanelLeftClose,
  PanelLeftOpen,
  LogIn,
  LogOut,
  Trash2,
  X,
} from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useAuth } from "@/hooks/useAuth";
import { ConversationSummary, DashboardSection } from "@/types/travel";
import { SAMPLE_CONVERSATIONS, SAMPLE_SAVED_TRIPS } from "@/lib/sampleData";
import { formatInr } from "@/lib/format";

interface SidebarProps {
  activeSection: DashboardSection;
  onSelectSection: (section: DashboardSection) => void;
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onNewChat: () => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const getInitials = (name: string): string => {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

export function Sidebar({
  activeSection,
  onSelectSection,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onNewChat,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");

  const filteredRealConversations = conversations.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.destination || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredSampleConversations = SAMPLE_CONVERSATIONS.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.destination.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const navItemClass = (isActive: boolean) =>
    `w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
      isActive
        ? "bg-zinc-900 text-white dark:bg-obsidian-800 dark:text-zinc-100 border border-zinc-800 dark:border-white/10"
        : "text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-obsidian-850 hover:text-zinc-900 dark:hover:text-zinc-100"
    }`;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white dark:bg-obsidian-900 border-r border-zinc-200 dark:border-white/10">
      {/* Top Header */}
      <div className="h-14 px-3.5 flex items-center justify-between border-b border-zinc-100 dark:border-white/5 shrink-0">
        <Logo size="sm" collapsed={collapsed} />
        <button
          type="button"
          onClick={onToggleCollapse}
          className="hidden lg:inline-flex p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-obsidian-800 transition-colors"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? (
            <PanelLeftOpen className="w-4 h-4" />
          ) : (
            <PanelLeftClose className="w-4 h-4" />
          )}
        </button>
        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden p-1.5 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
          aria-label="Close navigation"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* New Trip / New Chat Button */}
      <div className="p-3 shrink-0 space-y-2.5">
        <button
          type="button"
          onClick={() => {
            onNewChat();
            onSelectSection("chat");
            onCloseMobile();
          }}
          className={`w-full flex items-center ${
            collapsed ? "justify-center px-0" : "justify-start px-3"
          } gap-2 py-2.5 rounded-xl bg-zinc-900 text-white dark:bg-saffron-500 dark:text-obsidian-950 text-xs font-semibold hover:opacity-90 transition-opacity`}
          title="New Trip / New Chat"
        >
          <Plus className="w-4 h-4 shrink-0" />
          {!collapsed && <span>New Trip / New Chat</span>}
        </button>

        {!collapsed && (
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="conversation-search"
              name="search"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search conversations..."
              className="w-full rounded-xl border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-obsidian-850 pl-8 pr-3 py-1.5 text-xs text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:ring-1 focus:ring-saffron-500/40"
            />
          </div>
        )}
      </div>

      {/* Primary Navigation & Lists */}
      <div className="flex-1 overflow-y-auto px-3 space-y-5">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => {
              onSelectSection("chat");
              onCloseMobile();
            }}
            className={navItemClass(activeSection === "chat")}
            title="AI Travel Chat"
          >
            <MessageSquare className="w-4 h-4 shrink-0 text-saffron-500" />
            {!collapsed && <span>Travel Assistant</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSection("explore");
              onCloseMobile();
            }}
            className={navItemClass(activeSection === "explore")}
            title="Explore Destinations"
          >
            <Compass className="w-4 h-4 shrink-0 text-emerald-500" />
            {!collapsed && <span>Explore Destinations</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSection("saved");
              onCloseMobile();
            }}
            className={navItemClass(activeSection === "saved")}
            title="Saved Trips"
          >
            <Bookmark className="w-4 h-4 shrink-0 text-sky-500" />
            {!collapsed && <span>Saved Trips</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              onSelectSection("settings");
              onCloseMobile();
            }}
            className={navItemClass(activeSection === "settings")}
            title="Settings"
          >
            <Settings className="w-4 h-4 shrink-0 text-zinc-400" />
            {!collapsed && <span>Settings</span>}
          </button>
        </div>

        {/* Saved / Recent Travel Conversations */}
        {!collapsed && (
          <div className="space-y-1.5">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              {user ? "Your Conversations" : "Sample Conversations"}
            </div>

            {user ? (
              filteredRealConversations.length === 0 ? (
                <p className="px-2 text-[11px] text-zinc-500">
                  {conversations.length === 0
                    ? "No conversations yet. Start a trip chat!"
                    : "No matches found."}
                </p>
              ) : (
                filteredRealConversations.map((conv) => {
                  const isActive =
                    activeSection === "chat" && activeConversationId === conv.id;
                  return (
                    <div
                      key={conv.id}
                      className={`group flex items-center justify-between gap-1 rounded-xl px-2.5 py-2 transition-colors ${
                        isActive
                          ? "bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200 dark:border-white/10"
                          : "hover:bg-zinc-100 dark:hover:bg-obsidian-850"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectConversation(conv.id);
                          onSelectSection("chat");
                          onCloseMobile();
                        }}
                        className="flex-1 text-left min-w-0"
                      >
                        <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate group-hover:text-saffron-600 dark:group-hover:text-saffron-400">
                          {conv.title}
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-0.5">
                          <span className="truncate">
                            {conv.destination || `${conv.messageCount} messages`}
                          </span>
                          {conv.budgetInr ? (
                            <span className="font-mono shrink-0 ml-1">
                              ~{formatInr(conv.budgetInr)}
                            </span>
                          ) : null}
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onDeleteConversation(conv.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 rounded-md text-zinc-400 hover:text-rose-500 transition-opacity shrink-0"
                        title="Delete conversation"
                        aria-label="Delete conversation"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )
            ) : (
              filteredSampleConversations.map((conv) => (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    onSelectSection("chat");
                    onCloseMobile();
                  }}
                  className="w-full text-left px-2.5 py-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-obsidian-850 transition-colors group"
                >
                  <div className="text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate group-hover:text-saffron-600 dark:group-hover:text-saffron-400">
                    {conv.title}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-500 mt-0.5">
                    <span>{conv.destination}</span>
                    {conv.budgetTagInr && (
                      <span className="font-mono">
                        ~{formatInr(conv.budgetTagInr)}
                      </span>
                    )}
                  </div>
                </button>
              ))
            )}
          </div>
        )}

        {/* Saved Trips Quick List */}
        {!collapsed && (
          <div className="space-y-1.5 pb-4">
            <div className="px-2 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
              Saved Trips (Sample)
            </div>
            {SAMPLE_SAVED_TRIPS.map((trip) => (
              <button
                key={trip.id}
                type="button"
                onClick={() => {
                  onSelectSection("saved");
                  onCloseMobile();
                }}
                className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-zinc-100 dark:hover:bg-obsidian-850 transition-colors flex items-center justify-between gap-2"
              >
                <span className="text-xs text-zinc-600 dark:text-zinc-300 truncate">
                  {trip.destination} ({trip.days}d)
                </span>
                <span className="text-[10px] font-mono text-zinc-400 shrink-0">
                  {formatInr(
                    Math.round(trip.illustrativeTotalInr / trip.travelers)
                  )}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Bottom User Profile & Auth Controls */}
      <div className="p-3 border-t border-zinc-100 dark:border-white/5 shrink-0">
        {collapsed ? (
          user ? (
            <button
              type="button"
              onClick={() => void logout()}
              title={`Log out (${user.fullName})`}
              className="w-full flex items-center justify-center p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-obsidian-800 text-zinc-600 dark:text-zinc-300"
            >
              <LogOut className="w-4 h-4" />
            </button>
          ) : (
            <Link
              href="/login"
              title="Log in"
              className="w-full flex items-center justify-center p-2 rounded-xl hover:bg-zinc-100 dark:hover:bg-obsidian-800 text-zinc-600 dark:text-zinc-300"
            >
              <LogIn className="w-4 h-4" />
            </Link>
          )
        ) : user ? (
          <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200/70 dark:border-white/5 p-2.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-saffron-500/15 border border-saffron-500/30 flex items-center justify-center text-xs font-semibold text-saffron-600 dark:text-saffron-400 shrink-0">
                {getInitials(user.fullName)}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  {user.fullName}
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  {user.email}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/account"
                className="text-center text-[11px] font-medium py-1.5 rounded-lg border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-obsidian-800 transition-colors"
              >
                Account
              </Link>
              <button
                type="button"
                onClick={() => void logout()}
                className="inline-flex items-center justify-center gap-1 text-[11px] font-medium py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-obsidian-800 dark:text-zinc-100 border border-zinc-800 dark:border-white/10 hover:opacity-90 transition-opacity"
              >
                <LogOut className="w-3 h-3" /> Log out
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl bg-zinc-50 dark:bg-obsidian-850 border border-zinc-200/70 dark:border-white/5 p-2.5 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-saffron-500/15 border border-saffron-500/30 flex items-center justify-center text-xs font-semibold text-saffron-600 dark:text-saffron-400 shrink-0">
                GT
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                  Guest Traveller
                </div>
                <div className="text-[10px] text-zinc-500 dark:text-zinc-400 truncate">
                  India • INR (₹)
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              <Link
                href="/login"
                className="text-center text-[11px] font-medium py-1.5 rounded-lg border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-obsidian-800 transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="text-center text-[11px] font-medium py-1.5 rounded-lg bg-zinc-900 text-white dark:bg-white dark:text-obsidian-950 hover:opacity-90 transition-opacity"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? "w-[72px]" : "w-72"
        }`}
      >
        {sidebarContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
