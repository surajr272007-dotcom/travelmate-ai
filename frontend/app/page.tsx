"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Menu, Sun, Moon } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { TravelIntelligenceView } from "@/components/travel/TravelIntelligenceView";
import { SettingsView } from "@/components/dashboard/SettingsView";
import { useLocalSettings } from "@/hooks/useLocalSettings";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";
import {
  createConversationApi,
  deleteConversationApi,
  getConversationApi,
  listConversationsApi,
  sendMessageApi,
} from "@/services/api";
import {
  ChatMessage,
  ConversationSummary,
  DashboardSection,
} from "@/types/travel";

const SECTION_TITLES: Record<DashboardSection, string> = {
  chat: "AI Travel Planner",
  explore: "Explore Indian Destinations",
  saved: "Saved Itineraries",
  settings: "Settings & Preferences",
};

export default function DashboardPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { settings, updateSettings } = useLocalSettings();
  const { socket, connected: socketConnected } = useSocket(user);

  const [activeSection, setActiveSection] = useState<DashboardSection>("chat");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<
    string | null
  >(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const lastPromptRef = useRef<string | null>(null);

  // Sync authenticated user preferences into local workspace settings
  useEffect(() => {
    if (user) {
      updateSettings({
        chatbotName: user.preferences.chatbotName,
        theme: user.preferences.theme,
        homeCity: user.profile?.homeCity || "Bengaluru",
        defaultBudgetInr: user.preferences.defaultBudgetInr,
        travelStyle: user.preferences.travelStyle,
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const refreshConversations = useCallback(async () => {
    if (!user) {
      setConversations([]);
      setActiveConversationId(null);
      setMessages([]);
      return;
    }
    try {
      const data = await listConversationsApi();
      setConversations(data.conversations);
    } catch {
      // Handled gracefully
    }
  }, [user]);

  useEffect(() => {
    void refreshConversations();
  }, [refreshConversations]);

  // Listen to real-time Socket.io events for the active conversation
  useEffect(() => {
    if (!socket) return;

    const handleMessage = (payload: {
      conversationId: string;
      message: ChatMessage;
      conversationTitle?: string;
      destination?: string;
      budgetInr?: number;
    }) => {
      if (payload.conversationId === activeConversationId) {
        setMessages((prev) => [...prev, payload.message]);
      }
      if (payload.conversationTitle || payload.destination || payload.budgetInr) {
        void refreshConversations();
      }
    };

    const handleAiStatus = (payload: {
      conversationId: string;
      status: "thinking" | "idle";
    }) => {
      if (payload.conversationId === activeConversationId) {
        setIsLoading(payload.status === "thinking");
      }
    };

    const handleError = (payload: {
      conversationId?: string;
      message: string;
    }) => {
      if (
        !payload.conversationId ||
        payload.conversationId === activeConversationId
      ) {
        setChatError(payload.message);
        setIsLoading(false);
      }
    };

    socket.on("chat:message", handleMessage);
    socket.on("chat:ai_status", handleAiStatus);
    socket.on("chat:error", handleError);

    return () => {
      socket.off("chat:message", handleMessage);
      socket.off("chat:ai_status", handleAiStatus);
      socket.off("chat:error", handleError);
    };
  }, [socket, activeConversationId, refreshConversations]);

  // Join active conversation room whenever it changes
  useEffect(() => {
    if (!socket || !socketConnected || !activeConversationId) return;
    socket.emit("chat:join", { conversationId: activeConversationId });
    return () => {
      socket.emit("chat:leave", { conversationId: activeConversationId });
    };
  }, [socket, socketConnected, activeConversationId]);

  const handleSelectConversation = async (conversationId: string) => {
    setChatError(null);
    setActiveConversationId(conversationId);
    try {
      const data = await getConversationApi(conversationId);
      setMessages(data.conversation.messages);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Unable to load conversation."
      );
    }
  };

  const handleDeleteConversation = async (conversationId: string) => {
    try {
      await deleteConversationApi(conversationId);
      if (activeConversationId === conversationId) {
        setActiveConversationId(null);
        setMessages([]);
      }
      await refreshConversations();
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Unable to delete conversation."
      );
    }
  };

  const handleNewChat = () => {
    setActiveConversationId(null);
    setMessages([]);
    setChatError(null);
    setIsLoading(false);
  };

  const handleSendMessage = async (content: string) => {
    if (!user) {
      router.push("/login");
      return;
    }

    setChatError(null);
    lastPromptRef.current = content;

    try {
      let targetConversationId = activeConversationId;
      if (!targetConversationId) {
        const created = await createConversationApi();
        targetConversationId = created.conversation.id;
        setActiveConversationId(targetConversationId);
        await refreshConversations();
      }

      if (socket && socketConnected) {
        setIsLoading(true);
        socket.emit(
          "chat:send",
          { conversationId: targetConversationId, content },
          (ack?: { ok: boolean; error?: string }) => {
            if (ack && !ack.ok) {
              setChatError(ack.error || "Failed to send message.");
              setIsLoading(false);
            }
          }
        );
      } else {
        // HTTP fallback if socket is temporarily disconnected
        setIsLoading(true);
        const res = await sendMessageApi(targetConversationId, content);
        setMessages((prev) => [
          ...prev,
          res.userMessage,
          res.assistantMessage,
        ]);
        setIsLoading(false);
        await refreshConversations();
      }
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : "Failed to send message."
      );
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen overflow-hidden bg-zinc-50 dark:bg-obsidian-950">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        conversations={conversations}
        activeConversationId={activeConversationId}
        onSelectConversation={(id) => void handleSelectConversation(id)}
        onDeleteConversation={(id) => void handleDeleteConversation(id)}
        onNewChat={handleNewChat}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 h-full">
        {/* Top Bar */}
        <header className="h-14 shrink-0 border-b border-zinc-200 dark:border-white/10 bg-white/80 dark:bg-obsidian-950/80 backdrop-blur-md px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-lg border border-zinc-200 dark:border-white/10 text-zinc-700 dark:text-zinc-200"
              aria-label="Open navigation menu"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                {SECTION_TITLES[activeSection]}
              </h2>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 hidden sm:block truncate">
                Plan Smarter. Travel Better. Spend Less.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden md:inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-mono bg-zinc-100 dark:bg-obsidian-900 border border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-300">
              INR (₹)
            </span>
            <button
              type="button"
              onClick={() =>
                updateSettings({
                  theme: settings.theme === "dark" ? "light" : "dark",
                })
              }
              className="p-2 rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-obsidian-800 transition-colors"
              aria-label="Toggle dark/light theme"
              title="Toggle theme"
            >
              {settings.theme === "dark" ? (
                <Sun className="w-4 h-4 text-saffron-400" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 overflow-y-auto">
          {activeSection === "chat" && (
            <ChatInterface
              user={user}
              chatbotName={settings.chatbotName}
              messages={messages}
              onSendMessage={(msg) => void handleSendMessage(msg)}
              isLoading={isLoading}
              socketConnected={socketConnected}
              error={chatError}
              onRetry={
                lastPromptRef.current
                  ? () => void handleSendMessage(lastPromptRef.current as string)
                  : undefined
              }
              onNavigateExplore={() => setActiveSection("explore")}
            />
          )}

          {activeSection === "explore" && (
            <TravelIntelligenceView key="explore" initialTab="destinations" />
          )}

          {activeSection === "saved" && (
            <TravelIntelligenceView key="saved" initialTab="saved" />
          )}

          {activeSection === "settings" && (
            <SettingsView
              settings={settings}
              onUpdateSettings={updateSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
