"use client";

import React, { useState } from "react";
import { Destination } from "@/types/travel";

interface DestinationGalleryProps {
  destination: Destination;
}

export function DestinationGallery({ destination }: DestinationGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const images = destination.gallery.length
    ? destination.gallery
    : [{ url: destination.imageUrl, caption: destination.name }];
  const current = images[Math.min(activeIndex, images.length - 1)];

  return (
    <div className="rounded-2xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-obsidian-900 overflow-hidden">
      <div className="relative h-56 sm:h-64 w-full bg-zinc-200 dark:bg-obsidian-800">
        <img
          src={current.url}
          alt={current.caption}
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-4">
          <p className="text-xs text-zinc-200">{current.caption}</p>
        </div>
      </div>

      {images.length > 1 && (
        <div className="flex items-center gap-2 p-3 overflow-x-auto border-t border-zinc-100 dark:border-white/5">
          {images.map((img, idx) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={`relative h-12 w-20 shrink-0 rounded-lg overflow-hidden border transition-all ${
                idx === activeIndex
                  ? "border-saffron-500 ring-1 ring-saffron-500/40"
                  : "border-transparent opacity-65 hover:opacity-100"
              }`}
            >
              <img
                src={img.url}
                alt={img.caption}
                className="h-full w-full object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
