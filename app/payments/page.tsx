"use client";

// ============================================
// Chip Chip - Payments Tab (Game Selection)
// ============================================

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { Game } from "@/lib/types";
import { formatDateTime, getStakesDisplay } from "@/lib/utils";

export default function PaymentsPage() {
  const { user, isAuthenticated } = useAuth();
  const [games, setGames] = useState<Game[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);

  useEffect(() => {
    async function fetchGames() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/games");
        const data = await response.json();

        if (data.success) {
          const userGames = data.games.filter((game: Game) =>
            user ? game.players.some((p) => p.userId === user.id) : false
          );
          setGames(
            userGames.sort(
              (a: Game, b: Game) =>
                new Date(b.startTime).getTime() - new Date(a.startTime).getTime()
            )
          );
        }
      } catch (err) {
        console.error("Error fetching games:", err);
      } finally {
        setIsLoading(false);
      }
    }

    if (user) {
      fetchGames();
    } else {
      setIsLoading(false);
    }
  }, [user]);

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-chip-bark">Game Ledger</h1>
        <p className="text-chip-bark/60 mt-1">
          Manage buy-ins and settlements for your games
        </p>
      </div>

      {!isAuthenticated && (
        <div className="empty-state">
          <div className="empty-state-icon">🔐</div>
          <h3 className="empty-state-title">Sign in to manage payments</h3>
          <p className="empty-state-description mb-4">
            You need to be logged in to view and manage game ledgers.
          </p>
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-chip-moss hover:bg-chip-forest text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Sign In
          </button>
        </div>
      )}

      {isAuthenticated && isLoading && (
        <div className="space-y-4">
          {[1, 2].map((i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-chip-sand/50 p-5 animate-pulse"
            >
              <div className="h-5 bg-chip-sand/30 rounded w-1/3 mb-3" />
              <div className="h-4 bg-chip-sand/30 rounded w-1/4" />
            </div>
          ))}
        </div>
      )}

      {isAuthenticated && !isLoading && games.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-sm font-medium text-chip-bark/60 uppercase tracking-wide">
            Your Games
          </h2>
          {games.map((game) => {
            const isHost = game.hostId === user?.id;
            return (
              <Link
                key={game.id}
                href={`/payments/${game.id}`}
                className="block bg-white rounded-xl border border-chip-sand/50 p-5 card-hover"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="font-semibold text-chip-bark flex items-center gap-2">
                      {game.location}
                      {isHost && <span className="text-yellow-500">⭐</span>}
                      {game.isVerified && (
                        <span className="text-green-500 text-sm">✓</span>
                      )}
                    </h3>
                    <p className="text-sm text-chip-bark/60 mt-1">
                      {formatDateTime(game.startTime)}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="badge bg-chip-sand/50 text-chip-bark/70">
                        {getStakesDisplay(game.stakesCategory)}
                      </span>
                      <span className="badge bg-chip-moss/10 text-chip-moss">
                        {game.players.length} players
                      </span>
                      {game.status === "live" && (
                        <span className="badge bg-green-100 text-green-700">
                          🔴 Live
                        </span>
                      )}
                      {game.status === "finished" && (
                        <span className="badge bg-chip-sand/50 text-chip-bark/50">
                          Finished
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="text-chip-moss">→</div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {isAuthenticated && !isLoading && games.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon">🃏</div>
          <h3 className="empty-state-title">No games yet</h3>
          <p className="empty-state-description mb-4">
            Join or create a game to start tracking payments.
          </p>
          <Link
            href="/games"
            className="inline-block bg-chip-moss hover:bg-chip-forest text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Find Games
          </Link>
        </div>
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
