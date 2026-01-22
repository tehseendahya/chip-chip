"use client";

// ============================================
// Chip Chip - User Profile Page
// ============================================

import React, { useState, useEffect, useCallback } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { GameHistoryEntry } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface PublicUser {
  id: string;
  name: string;
  campus: string;
  createdAt: string;
  totalGamesPlayed: number;
  totalBuyIns: number;
  totalWinnings: number;
}

export default function ProfilePage() {
  const params = useParams();
  const userId = params.id as string;
  const { user: currentUser } = useAuth();

  const [user, setUser] = useState<PublicUser | null>(null);
  const [gameHistory, setGameHistory] = useState<GameHistoryEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isOwnProfile = currentUser?.id === userId;

  const fetchProfile = useCallback(async () => {
    try {
      const response = await fetch(`/api/users/${userId}`);
      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        setGameHistory(data.gameHistory || []);
      } else {
        setError(data.error || "User not found");
      }
    } catch (err) {
      setError("Failed to load profile");
      console.error("Error fetching profile:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  // Calculate stats
  const avgBuyIn = user && user.totalGamesPlayed > 0 
    ? user.totalBuyIns / user.totalGamesPlayed 
    : 0;
  const winRate = user && user.totalGamesPlayed > 0 
    ? ((user.totalWinnings / user.totalBuyIns) * 100) || 0 
    : 0;
  const netProfit = user 
    ? user.totalWinnings - user.totalBuyIns 
    : 0;

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="animate-pulse">
          <div className="h-32 bg-chip-sand/30 rounded-xl mb-6" />
          <div className="h-8 bg-chip-sand/30 rounded w-1/3 mb-4" />
          <div className="h-4 bg-chip-sand/30 rounded w-1/4" />
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="empty-state">
          <div className="empty-state-icon">😕</div>
          <h3 className="empty-state-title">User Not Found</h3>
          <p className="empty-state-description">{error}</p>
          <Link
            href="/games"
            className="mt-4 inline-block bg-chip-moss hover:bg-chip-forest text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Back to Games
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-chip-forest to-chip-moss rounded-2xl p-6 mb-8 text-white">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center text-3xl">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-bold">
              {user.name}
              {isOwnProfile && <span className="text-chip-cream/70 text-lg ml-2">(You)</span>}
            </h1>
            <p className="text-chip-cream/70">{user.campus}</p>
            <p className="text-chip-cream/50 text-sm mt-1">
              Member since {new Date(user.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-xl border border-chip-sand/50 p-4 text-center">
          <p className="text-2xl font-bold text-chip-bark">{user.totalGamesPlayed}</p>
          <p className="text-sm text-chip-bark/60">Games Played</p>
        </div>
        <div className="bg-white rounded-xl border border-chip-sand/50 p-4 text-center">
          <p className="text-2xl font-bold text-chip-bark">{formatCurrency(avgBuyIn)}</p>
          <p className="text-sm text-chip-bark/60">Avg Buy-In</p>
        </div>
        <div className="bg-white rounded-xl border border-chip-sand/50 p-4 text-center">
          <p className="text-2xl font-bold text-chip-bark">{formatCurrency(user.totalWinnings)}</p>
          <p className="text-sm text-chip-bark/60">Total Winnings</p>
        </div>
        <div className="bg-white rounded-xl border border-chip-sand/50 p-4 text-center">
          <p className={`text-2xl font-bold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
            {netProfit >= 0 ? "+" : ""}{formatCurrency(netProfit)}
          </p>
          <p className="text-sm text-chip-bark/60">Net Profit</p>
        </div>
      </div>

      {/* Performance Summary */}
      <div className="bg-white rounded-xl border border-chip-sand/50 p-6 mb-8">
        <h2 className="font-semibold text-chip-bark mb-4">Performance Summary</h2>
        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <p className="text-sm text-chip-bark/60">Total Buy-Ins</p>
            <p className="text-xl font-semibold text-chip-bark">{formatCurrency(user.totalBuyIns)}</p>
          </div>
          <div>
            <p className="text-sm text-chip-bark/60">Total Cash-Outs</p>
            <p className="text-xl font-semibold text-chip-bark">{formatCurrency(user.totalWinnings)}</p>
          </div>
          <div>
            <p className="text-sm text-chip-bark/60">Win Rate</p>
            <p className={`text-xl font-semibold ${winRate >= 100 ? "text-green-600" : "text-chip-bark"}`}>
              {winRate.toFixed(0)}%
            </p>
          </div>
        </div>
      </div>

      {/* Game History */}
      <div className="bg-white rounded-xl border border-chip-sand/50 p-6">
        <h2 className="font-semibold text-chip-bark mb-4">Game History</h2>
        
        {gameHistory.length === 0 ? (
          <p className="text-chip-bark/60 text-center py-8">
            {isOwnProfile ? "You haven't played any games yet." : "No game history available."}
          </p>
        ) : (
          <div className="space-y-3">
            {gameHistory.map((entry, index) => (
              <div
                key={`${entry.gameId}-${index}`}
                className="flex items-center justify-between py-3 border-b border-chip-sand/30 last:border-0"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-chip-bark">{entry.location}</p>
                    {entry.wasVerified && (
                      <span className="text-green-500 text-xs">✓ Verified</span>
                    )}
                  </div>
                  <p className="text-xs text-chip-bark/50">
                    {new Date(entry.date).toLocaleDateString()}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-chip-bark/60">
                    Buy-In: {formatCurrency(entry.buyIn)}
                  </p>
                  <p
                    className={`font-semibold ${
                      entry.net >= 0 ? "text-green-600" : "text-red-600"
                    }`}
                  >
                    {entry.net >= 0 ? "+" : ""}{formatCurrency(entry.net)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Back Link */}
      <div className="mt-8 text-center">
        <Link
          href="/games"
          className="text-chip-bark/60 hover:text-chip-bark text-sm"
        >
          ← Back to Games
        </Link>
      </div>
    </div>
  );
}
