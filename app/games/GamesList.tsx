"use client";

// ============================================
// Chip Chip - Games List Component
// ============================================
// Client component that fetches and displays games with filtering

import React, { useState, useEffect } from "react";
import { Game } from "@/lib/types";
import { GameCard } from "@/components/GameCard";
import { useAuth } from "@/components/AuthProvider";

const CAMPUS_OPTIONS = ["All", "Duke", "UNC", "NC State", "Wake Forest"];

export function GamesList() {
  const { user } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCampus, setSelectedCampus] = useState("All");
  const [error, setError] = useState("");

  // Fetch games on mount and when campus filter changes
  useEffect(() => {
    async function fetchGames() {
      setIsLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (selectedCampus !== "All") {
          params.set("campus", selectedCampus);
        }
        
        const response = await fetch(`/api/games?${params.toString()}`);
        const data = await response.json();
        
        if (data.success) {
          // Sort by start time (soonest first)
          const sorted = data.games.sort(
            (a: Game, b: Game) =>
              new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
          );
          // Filter to only show upcoming games
          const upcoming = sorted.filter(
            (g: Game) => g.status === "upcoming" || g.status === "live"
          );
          setGames(upcoming);
        } else {
          setError(data.error || "Failed to load games");
        }
      } catch (err) {
        setError("Failed to load games. Please try again.");
        console.error("Error fetching games:", err);
      } finally {
        setIsLoading(false);
      }
    }

    fetchGames();
  }, [selectedCampus]);

  return (
    <div>
      {/* Campus Filter */}
      <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-2">
        <span className="text-sm text-chip-bark/60 whitespace-nowrap">
          Filter by campus:
        </span>
        <div className="flex gap-2">
          {CAMPUS_OPTIONS.map((campus) => (
            <button
              key={campus}
              onClick={() => setSelectedCampus(campus)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                selectedCampus === campus
                  ? "bg-chip-moss text-white"
                  : "bg-chip-sand/30 text-chip-bark/70 hover:bg-chip-sand/50"
              }`}
            >
              {campus}
            </button>
          ))}
        </div>
      </div>

      {/* Error State */}
      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6">
          {error}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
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
      )}

      {/* Games Grid */}
      {!isLoading && games.length > 0 && (
        <div className="grid gap-4">
          {games.map((game) => (
            <GameCard
              key={game.id}
              game={game}
              currentUserId={user?.id}
            />
          ))}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && games.length === 0 && !error && (
        <div className="empty-state">
          <div className="empty-state-icon">🃏</div>
          <h3 className="empty-state-title">No games found</h3>
          <p className="empty-state-description">
            {selectedCampus === "All"
              ? "Be the first to host a poker night!"
              : `No upcoming games at ${selectedCampus}. Try a different campus or create one!`}
          </p>
        </div>
      )}
    </div>
  );
}
