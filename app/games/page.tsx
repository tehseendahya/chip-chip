// ============================================
// Chip Chip - Find Games Page (Tab 1)
// ============================================
// Lists all upcoming poker games, filterable by campus

import { Suspense } from "react";
import Link from "next/link";
import { GamesList } from "./GamesList";

// Force dynamic rendering to always show fresh data
export const dynamic = "force-dynamic";

export default function GamesPage() {
  return (
    <div className="max-w-6xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-chip-bark">
            Find Games
          </h1>
          <p className="text-chip-bark/60 mt-1">
            Discover upcoming poker nights near you
          </p>
        </div>

        {/* Create Game Button */}
        <Link
          href="/games/create"
          className="inline-flex items-center justify-center gap-2 bg-chip-moss hover:bg-chip-forest text-white px-5 py-3 rounded-xl font-medium transition-colors"
        >
          <span className="text-xl">+</span>
          <span>Create Game</span>
        </Link>
      </div>

      {/* Games List */}
      <Suspense fallback={<GamesListSkeleton />}>
        <GamesList />
      </Suspense>
    </div>
  );
}

function GamesListSkeleton() {
  return (
    <div className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-chip-sand/50 p-5 animate-pulse"
        >
          <div className="h-5 bg-chip-sand/30 rounded w-1/3 mb-3" />
          <div className="h-4 bg-chip-sand/30 rounded w-1/4 mb-4" />
          <div className="flex gap-2">
            <div className="h-6 bg-chip-sand/30 rounded w-12" />
            <div className="h-6 bg-chip-sand/30 rounded w-20" />
          </div>
        </div>
      ))}
    </div>
  );
}
