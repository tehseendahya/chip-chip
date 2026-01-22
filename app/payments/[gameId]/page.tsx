"use client";

// ============================================
// Chip Chip - Game Ledger Page
// ============================================

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { LedgerTable } from "@/components/LedgerTable";
import { Game, GameLedger, PlayerBalance, Settlement, Player } from "@/lib/types";
import {
  formatDateTime,
  formatCurrency,
  calculateBalances,
  calculateSettlements,
} from "@/lib/utils";

export default function GameLedgerPage() {
  const params = useParams();
  const gameId = params.gameId as string;
  const { user, isAuthenticated } = useAuth();

  const [game, setGame] = useState<Game | null>(null);
  const [ledger, setLedger] = useState<GameLedger | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAuthModal, setShowAuthModal] = useState(false);

  const [buyInPlayer, setBuyInPlayer] = useState("");
  const [buyInAmount, setBuyInAmount] = useState("");
  const [cashOutPlayer, setCashOutPlayer] = useState("");
  const [cashOutAmount, setCashOutAmount] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isHost = user?.id === game?.hostId;
  const balances: PlayerBalance[] = ledger
    ? calculateBalances(ledger.buyIns, ledger.cashOuts)
    : [];
  const settlements: Settlement[] = calculateSettlements(balances);
  const playersWithBuyIns = new Set(ledger?.buyIns.map((b) => b.userId) || []);

  const fetchData = useCallback(async () => {
    try {
      const [gameRes, ledgerRes] = await Promise.all([
        fetch(`/api/games/${gameId}`),
        fetch(`/api/games/${gameId}/ledger`),
      ]);

      const gameData = await gameRes.json();
      const ledgerData = await ledgerRes.json();

      if (gameData.success) {
        setGame(gameData.game);
      } else {
        setError(gameData.error || "Game not found");
      }

      if (ledgerData.success) {
        setLedger(ledgerData.ledger);
      }
    } catch (err) {
      setError("Failed to load data");
      console.error("Error fetching data:", err);
    } finally {
      setIsLoading(false);
    }
  }, [gameId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleBuyIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyInPlayer || !buyInAmount) return;

    setIsSubmitting(true);
    setError("");

    try {
      const player = game?.players.find((p) => p.userId === buyInPlayer);
      if (!player) return;

      const response = await fetch(`/api/games/${gameId}/ledger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "buy_in",
          userId: player.userId,
          name: player.name,
          amount: parseFloat(buyInAmount),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setLedger(data.ledger);
        setBuyInPlayer("");
        setBuyInAmount("");
      } else {
        setError(data.error || "Failed to record buy-in");
      }
    } catch (err) {
      setError("Failed to record buy-in");
      console.error("Error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCashOut = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cashOutPlayer || !cashOutAmount) return;

    setIsSubmitting(true);
    setError("");

    try {
      const player = game?.players.find((p) => p.userId === cashOutPlayer);
      if (!player) return;

      const response = await fetch(`/api/games/${gameId}/ledger`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cash_out",
          userId: player.userId,
          name: player.name,
          amount: parseFloat(cashOutAmount),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setLedger(data.ledger);
        setCashOutPlayer("");
        setCashOutAmount("");
      } else {
        setError(data.error || "Failed to record cash-out");
      }
    } catch (err) {
      setError("Failed to record cash-out");
      console.error("Error:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse">
          <div className="h-4 bg-chip-sand/30 rounded w-24 mb-6" />
          <div className="h-8 bg-chip-sand/30 rounded w-2/3 mb-8" />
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
      <div className="max-w-4xl mx-auto px-6 py-8">
        <Link href="/payments" className="inline-flex items-center gap-1 text-chip-bark/60 hover:text-chip-bark mb-6 text-sm">
          <span>←</span>
          <span>Back to ledger</span>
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
    <div className="max-w-4xl mx-auto px-6 py-8">
      <Link href="/payments" className="inline-flex items-center gap-1 text-chip-bark/60 hover:text-chip-bark mb-6 text-sm">
        <span>←</span>
        <span>Back to ledger</span>
      </Link>

      <div className="mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-display font-bold text-chip-bark">
            Game Ledger
          </h1>
          {game.isVerified && (
            <span className="inline-flex items-center gap-1 text-sm bg-green-100 text-green-700 px-3 py-1 rounded-full">
              <span>✓</span>
              <span>Verified</span>
            </span>
          )}
        </div>
        <p className="text-chip-bark/70 mt-1">
          {game.location} • {formatDateTime(game.startTime)}
        </p>
        {isHost && (
          <span className="inline-block mt-2 text-xs bg-chip-ember/10 text-chip-ember px-3 py-1 rounded-full">
            ⭐ You are the host — you can manage buy-ins and cash-outs
          </span>
        )}
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
        {isHost && (
          <div className="space-y-6">
            <div className="bg-white rounded-xl border border-chip-sand/50 p-5">
              <h2 className="font-semibold text-chip-bark mb-4 flex items-center gap-2">
                <span className="text-green-500">💵</span> Record Buy-In
              </h2>
              <form onSubmit={handleBuyIn} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-chip-bark/70 mb-1">Player</label>
                  <select
                    value={buyInPlayer}
                    onChange={(e) => setBuyInPlayer(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
                    required
                  >
                    <option value="">Select player...</option>
                    {game.players.map((player: Player) => (
                      <option key={player.userId} value={player.userId}>{player.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-chip-bark/70 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    value={buyInAmount}
                    onChange={(e) => setBuyInAmount(e.target.value)}
                    placeholder="20"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2.5 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-chip-moss hover:bg-chip-forest text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Recording..." : "Add Buy-In"}
                </button>
              </form>
            </div>

            <div className="bg-white rounded-xl border border-chip-sand/50 p-5">
              <h2 className="font-semibold text-chip-bark mb-4 flex items-center gap-2">
                <span className="text-blue-500">🏦</span> Record Cash-Out
              </h2>
              <form onSubmit={handleCashOut} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-chip-bark/70 mb-1">Player</label>
                  <select
                    value={cashOutPlayer}
                    onChange={(e) => setCashOutPlayer(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
                    required
                  >
                    <option value="">Select player...</option>
                    {game.players
                      .filter((p: Player) => playersWithBuyIns.has(p.userId))
                      .map((player: Player) => (
                        <option key={player.userId} value={player.userId}>{player.name}</option>
                      ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-chip-bark/70 mb-1">Amount ($)</label>
                  <input
                    type="number"
                    value={cashOutAmount}
                    onChange={(e) => setCashOutAmount(e.target.value)}
                    placeholder="35"
                    min="0"
                    step="0.01"
                    className="w-full px-4 py-2.5 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={isSubmitting || playersWithBuyIns.size === 0}
                  className="w-full bg-chip-ember hover:bg-chip-rust text-white font-medium py-2.5 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isSubmitting ? "Recording..." : "Record Cash-Out"}
                </button>
              </form>
            </div>

            {ledger && ledger.buyIns.length > 0 && (
              <div className="bg-chip-sand/20 rounded-xl p-4">
                <h3 className="text-sm font-medium text-chip-bark/70 mb-2">Recent Buy-Ins</h3>
                <div className="space-y-2">
                  {ledger.buyIns.slice(-5).reverse().map((entry, i) => (
                    <div key={`${entry.userId}-${entry.timestamp}-${i}`} className="flex justify-between text-sm">
                      <span className="text-chip-bark">{entry.name}</span>
                      <span className="text-green-600">+{formatCurrency(entry.amount)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className={isHost ? "" : "lg:col-span-2"}>
          <div className="bg-white rounded-xl border border-chip-sand/50 p-5">
            <h2 className="font-semibold text-chip-bark mb-4">📊 Current Balances</h2>
            <LedgerTable balances={balances} settlements={settlements} currentUserId={user?.id} />
          </div>
        </div>
      </div>

      {!isAuthenticated && (
        <div className="fixed inset-0 bg-chip-bark/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-md text-center">
            <div className="text-4xl mb-4">🔐</div>
            <h3 className="font-semibold text-chip-bark text-lg mb-2">Sign in to view ledger</h3>
            <p className="text-chip-bark/60 text-sm mb-4">You need to be logged in to view game ledgers.</p>
            <button
              onClick={() => setShowAuthModal(true)}
              className="bg-chip-moss hover:bg-chip-forest text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              Sign In
            </button>
          </div>
        </div>
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
