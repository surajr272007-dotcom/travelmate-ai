import React from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  collapsed?: boolean;
}

export function Logo({
  size = "md",
  showTagline = false,
  collapsed = false,
}: LogoProps) {
  const iconDimensions =
    size === "sm" ? "w-7 h-7" : size === "lg" ? "w-10 h-10" : "w-8 h-8";

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconDimensions} shrink-0 rounded-xl bg-zinc-900 dark:bg-obsidian-800 border border-zinc-200 dark:border-white/10 flex items-center justify-center shadow-sm`}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className="w-4/6 h-4/6"
          aria-hidden="true"
        >
          <path
            d="M12 2.5C7.86 2.5 4.5 5.86 4.5 10c0 5.25 7.5 11.5 7.5 11.5s7.5-6.25 7.5-11.5c0-4.14-3.36-7.5-7.5-7.5Z"
            stroke="#E09A3E"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 6.8l1.35 2.75 2.75 1.35-2.75 1.35L12 15l-1.35-2.75L7.9 10.9l2.75-1.35L12 6.8Z"
            fill="#F0B45B"
          />
        </svg>
      </div>
      {!collapsed && (
        <div className="flex flex-col min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 text-sm sm:text-base truncate">
              TravelMate
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-saffron-500/15 text-saffron-600 dark:text-saffron-400 border border-saffron-500/20">
              AI
            </span>
          </div>
          {showTagline && (
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 truncate">
              Plan Smarter. Travel Better. Spend Less.
            </span>
          )}
        </div>
      )}
    </div>
  );
}
