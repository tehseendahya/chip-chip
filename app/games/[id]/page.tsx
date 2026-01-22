"use client";

// ============================================
// Chip Chip - Game Detail Page
// ============================================

import React, { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { Game } from "@/lib/types";
import {
  formatDateTime,
  formatPhoneNumber,
  getStakesDisplay,
  getStakesLabel,
  getSkillLevelDisplay,
  getSkillLevelColor,
} from "@/lib/utils";

export default function GameDetailPage() {
  const params = useParams();
  const router = useRouter();
  const gameId = params.id as string;
  const { user, isAuthenticated } = useAuth();

  const [game, setGame] = useState<Game | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);

  const fetchGame = useCallback(async () => {
    try {
      const response = await fetch(`/api/games/${gameId}`);
      const data = await response.json();

      if (data.success) {
        setGame(data.game);
      } else {
        setError(data.error || "Game not found");
      }
    } catch (err) {
      setError("Failed to load game");
      console.error("Error fetching game:", err);
    } finally {
      setIsLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    fetchGame();
  }, [fetchGame]);

  const isHost = user?.id === game?.hostId;
  const isPlayer = game?.players.some((p) => p.userId === user?.id);
  const isFull = (game?.players.length || 0) >= 9;
  const canJoin = !isPlayer && !isFull && game?.status === "upcoming";

  const handleJoin = async () => {
    if (!isAuthenticated || !user) {
      setShowAuthModal(true);
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch(`/api/games/${gameId}/join`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          name: user.name,
          phoneNumber: user.phoneNumber,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setGame(data.game);
      } else {
        setError(data.error || "Failed to join game");
      }
    } catch (err) {
      setError("Failed to join game");
      console.error("Error joining game:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleLeave = async () => {
    if (!user) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/games/${gameId}/leave`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.id }),
      });

      const data = await response.json();
      if (data.success) {
        setGame(data.game);
      } else {
        setError(data.error || "Failed to leave game");
      }
    } catch (err) {
      setError("Failed to leave game");
      console.error("Error leaving game:", err);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to cancel this game?")) return;

    setActionLoading(true);
    try {
      const response = await fetch(`/api/games/${gameId}`, { method: "DELETE" });
      const data = await response.json();
      if (data.success) {
        router.push("/games");
      } else {
        setError(data.error || "Failed to delete game");
      }
    } catch (err) {
      setError("Failed to delete game");
      console.error("Error deleting game:", err);
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <div className="animate-pulse">
          <div className="h-4 bg-chip-sand/30 rounded w-24 mb-6" />
          <div className="h-8 bg-chip-sand/30 rounded w-2/3 mb-4" />
          <div className="h-4 bg-chip-sand/30 rounded w-1/3 mb-8" />
          <div className="bg-white rounded-xl p-6 space-y-4">
            <div className="h-4 bg-chip-sand/30 rounded w-full" />
            <div className="h-4 bg-chip-sand/30 rounded w-2/3" />
          </div>
        </div>
      </div>
    );
  }

  if (error && !game) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-8">
        <Link href="/games" className="inline-flex items-center gap-1 text-chip-bark/60 hover:text-chip-bark mb-6 text-sm">
          <span>←</span>
          <span>Back to games</span>
        </Link>
        <div className="empty-state">
          <div className="empty-state-icon">😕</div>
          <h3 className="empty-state-title">Game Not Found</h3>
          <p className="empty-state-description">{error}</p>
        </div>
      </div>
    );
  }

  if (!game) return null;

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <Link href="/games" className="inline-flex items-center gap-1 text-chip-bark/60 hover:text-chip-bark mb-6 text-sm">
        <span>←</span>
        <span>Back to games</span>
      </Link>

      <div className="mb-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-display font-bold text-chip-bark">
                {game.location}
              </h1>
              {game.isVerified && (
                <span className="inline-flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
                  <span>✓</span>
                  <span>Verified</span>
                </span>
              )}
            </div>
            <p className="text-chip-bark/70">{formatDateTime(game.startTime)}</p>
          </div>

          <div className={`px-4 py-2 rounded-full text-sm font-medium ${
            isFull ? "bg-red-100 text-red-700" : "bg-chip-moss/10 text-chip-moss"
          }`}>
            {game.players.length} / 9 players
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 mt-4">
          <span className="badge bg-chip-sand/50 text-chip-bark/80">
            {getStakesDisplay(game.stakesCategory)} {getStakesLabel(game.stakesCategory)}
          </span>
          <span className={`badge ${getSkillLevelColor(game.skillLevel)}`}>
            {getSkillLevelDisplay(game.skillLevel)}
          </span>
          <span className="badge bg-chip-moss/10 text-chip-moss">
            📍 {game.campus}
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">{error}</div>
      )}

      {/* Verified Game Info */}
      {game.isVerified && (
        <div className="bg-green-50 border border-green-100 rounded-xl p-4 mb-6">
          <div className="flex items-start gap-3">
            <span className="text-green-500 text-xl">✓</span>
            <div>
              <p className="font-medium text-green-800">Verified Game</p>
              <p className="text-sm text-green-700 mt-0.5">
                This game uses Chip Chip&apos;s credits system for secure buy-ins and cash-outs.
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-xl border border-chip-sand/50 p-5 mb-6">
        <h2 className="font-semibold text-chip-bark mb-3 flex items-center gap-2">
          <span className="text-yellow-500">⭐</span> Host
        </h2>
        <div className="flex items-center justify-between">
          <div>
            <Link href={`/profile/${game.hostId}`} className="font-medium text-chip-bark hover:text-chip-moss">
              {game.hostName}
            </Link>
            <p className="text-sm text-chip-bark/60">
              {formatPhoneNumber(game.players[0]?.phoneNumber || "")}
            </p>
          </div>
          {isHost && (
            <span className="text-xs bg-chip-ember/10 text-chip-ember px-2 py-1 rounded">That&apos;s you!</span>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-chip-sand/50 p-5 mb-6">
        <h2 className="font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>👥</span> Players ({game.players.length})
        </h2>

        {game.players.length === 0 ? (
          <p className="text-chip-bark/60 text-sm">No players yet. Be the first to join!</p>
        ) : (
          <div className="space-y-3">
            {game.players.map((player, index) => (
              <div key={player.userId} className="flex items-center justify-between py-2 border-b border-chip-sand/30 last:border-0">
                <div className="flex items-center gap-3">
                  <span className="text-chip-bark/40 text-sm w-5">{index + 1}.</span>
                  <div>
                    <Link href={`/profile/${player.userId}`} className="font-medium text-chip-bark hover:text-chip-moss">
                      {player.name}
                      {player.userId === game.hostId && <span className="ml-2 text-yellow-500 text-sm">⭐</span>}
                      {player.userId === user?.id && <span className="ml-2 text-xs text-chip-moss">(you)</span>}
                    </Link>
                    <p className="text-sm text-chip-bark/60">{formatPhoneNumber(player.phoneNumber)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-chip-bark/50 mt-4 pt-3 border-t border-chip-sand/30">
          📱 Phone numbers shown for creating group chats
        </p>
      </div>

      <div className="space-y-3">
        {canJoin && (
          <button
            onClick={handleJoin}
            disabled={actionLoading}
            className="w-full bg-chip-moss hover:bg-chip-forest text-white font-medium py-3.5 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {actionLoading ? "Joining..." : "Join This Game"}
          </button>
        )}

        {isFull && !isPlayer && (
          <div className="w-full bg-chip-sand/30 text-chip-bark/70 font-medium py-3.5 px-4 rounded-xl text-center">
            This game is full (9/9 players)
          </div>
        )}

        {isPlayer && !isHost && (
          <button
            onClick={handleLeave}
            disabled={actionLoading}
            className="w-full bg-chip-sand/30 hover:bg-red-50 text-chip-bark hover:text-red-600 font-medium py-3.5 px-4 rounded-xl transition-colors disabled:opacity-50"
          >
            {actionLoading ? "Leaving..." : "Leave Game"}
          </button>
        )}

        {isHost && (
          <div className="grid grid-cols-2 gap-3">
            <Link
              href={`/payments/${game.id}`}
              className="bg-chip-ember hover:bg-chip-rust text-white font-medium py-3 px-4 rounded-xl transition-colors text-center"
            >
              💰 Manage Ledger
            </Link>
            <button
              onClick={handleDelete}
              disabled={actionLoading}
              className="bg-chip-sand/30 hover:bg-red-50 text-chip-bark hover:text-red-600 font-medium py-3 px-4 rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel Game
            </button>
          </div>
        )}

        {isPlayer && !isHost && (
          <Link
            href={`/payments/${game.id}`}
            className="block w-full bg-chip-sand/30 hover:bg-chip-sand/50 text-chip-bark font-medium py-3 px-4 rounded-xl transition-colors text-center"
          >
            💰 View Ledger
          </Link>
        )}
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
