import React from "react";
import {
  Compass,
  Map,
  Calculator,
  Users,
  CalendarRange,
  TrainFront,
} from "lucide-react";

export interface QuickActionItem {
  id: string;
  title: string;
  description: string;
  prompt: string;
  icon: React.ReactNode;
  targetSection?: "explore";
}

interface QuickActionsGridProps {
  onSelectAction: (action: QuickActionItem) => void;
}

const QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: "plan-trip",
    title: "Plan a Trip",
    description: "Day-wise INR itinerary tailored to your budget",
    prompt: "Plan a 3-day budget trip to Munnar from Kochi under ₹5,000.",
    icon: <Compass className="w-4 h-4 text-saffron-500" />,
  },
  {
    id: "explore-destinations",
    title: "Explore Destinations",
    description: "Browse curated Indian hill stations, forts & coasts",
    prompt: "Suggest offbeat destinations in India under ₹6,000.",
    icon: <Map className="w-4 h-4 text-emerald-500" />,
    targetSection: "explore",
  },
  {
    id: "budget-calculator",
    title: "Budget Calculator",
    description: "Break down stay, transit, food & group split",
    prompt: "Estimate a 4-day group trip budget for 4 people to Coorg.",
    icon: <Calculator className="w-4 h-4 text-sky-500" />,
  },
  {
    id: "crowd-analysis",
    title: "Crowd Analysis",
    description: "Avoid peak tourist bottlenecks & long queues",
    prompt: "Find less-crowded hill stations in South India.",
    icon: <Users className="w-4 h-4 text-orange-400" />,
  },
  {
    id: "best-time",
    title: "Best Time to Visit",
    description: "Spot shoulder-season sweet spots for lower fares",
    prompt: "Which is the cheapest month to visit Goa?",
    icon: <CalendarRange className="w-4 h-4 text-violet-400" />,
  },
  {
    id: "transport-compare",
    title: "Transport Comparison",
    description: "Compare sleeper trains, Volvo buses & flights",
    prompt: "Compare train vs flight for a trip to Jaipur.",
    icon: <TrainFront className="w-4 h-4 text-rose-400" />,
  },
];

export function QuickActionsGrid({ onSelectAction }: QuickActionsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {QUICK_ACTIONS.map((action) => (
        <button
          key={action.id}
          type="button"
          onClick={() => onSelectAction(action)}
          className="group text-left rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 p-3.5 hover:border-saffron-500/50 dark:hover:border-saffron-500/40 transition-all duration-150"
        >
          <div className="flex items-center gap-2.5 mb-1.5">
            <div className="w-7 h-7 rounded-lg bg-zinc-100 dark:bg-obsidian-800 border border-zinc-200/80 dark:border-white/5 flex items-center justify-center shrink-0">
              {action.icon}
            </div>
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 group-hover:text-saffron-600 dark:group-hover:text-saffron-400 transition-colors">
              {action.title}
            </span>
          </div>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 leading-relaxed">
            {action.description}
          </p>
        </button>
      ))}
    </div>
  );
}
