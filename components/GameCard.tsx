"use client";

// ============================================
// Chip Chip - Game Card Component
// ============================================

import React from "react";
import Link from "next/link";
import { Game } from "@/lib/types";
import {
  formatDate,
  formatTime,
  getStakesDisplay,
  getSkillLevelDisplay,
  getSkillLevelColor,
  getRelativeTime,
} from "@/lib/utils";

interface GameCardProps {
  game: Game;
  currentUserId?: string;
}

export function GameCard({ game, currentUserId }: GameCardProps) {
  const isHost = currentUserId === game.hostId;
  const isPlayer = game.players.some((p) => p.userId === currentUserId);
  const isFull = game.players.length >= 9;

  return (
    <Link
      href={`/games/${game.id}`}
      className="block bg-white rounded-xl border border-chip-sand/50 p-5 card-hover"
    >
      <div className="flex items-start justify-between gap-4">
        {/* Main Info */}
        <div className="flex-1 min-w-0">
          {/* Location with Verified Badge */}
          <h3 className="font-semibold text-chip-bark truncate flex items-center gap-2">
            {game.location}
            {game.isVerified && (
              <span className="inline-flex items-center gap-1 text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full">
                <span>✓</span>
                <span>Verified</span>
              </span>
            )}
          </h3>

          {/* Time */}
          <p className="text-sm text-chip-bark/70 mt-1">
            {formatDate(game.startTime)} at {formatTime(game.startTime)}
          </p>

          {/* Host */}
          <div className="flex items-center gap-1.5 mt-2">
            {isHost && (
              <span className="text-yellow-500" title="You are the host">
                ⭐
              </span>
            )}
            <span className="text-sm text-chip-bark/60">
              Hosted by{" "}
              <Link
                href={`/profile/${game.hostId}`}
                className="hover:text-chip-moss hover:underline"
                onClick={(e) => e.stopPropagation()}
              >
                {isHost ? "you" : game.hostName}
              </Link>
            </span>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap items-center gap-2 mt-3">
            {/* Stakes */}
            <span className="badge bg-chip-sand/50 text-chip-bark/80">
              {getStakesDisplay(game.stakesCategory)}
            </span>

            {/* Skill Level */}
            <span className={`badge ${getSkillLevelColor(game.skillLevel)}`}>
              {getSkillLevelDisplay(game.skillLevel)}
            </span>

            {/* Campus */}
            <span className="badge bg-chip-moss/10 text-chip-moss">
              {game.campus}
            </span>
          </div>
        </div>

        {/* Right Side - Player Count & Status */}
        <div className="text-right flex flex-col items-end gap-2">
          {/* Relative time */}
          <span className="text-xs text-chip-ember font-medium">
            {getRelativeTime(game.startTime)}
          </span>

          {/* Player count */}
          <div className="flex items-center gap-1.5">
            <span className="text-lg">👥</span>
            <span
              className={`text-sm font-medium ${
                isFull ? "text-red-500" : "text-chip-bark"
              }`}
            >
              {game.players.length} / 9
            </span>
          </div>

          {/* Status indicator */}
          {isPlayer && !isHost && (
            <span className="text-xs text-chip-moss font-medium">
              ✓ Joined
            </span>
          )}
          {isFull && !isPlayer && (
            <span className="text-xs text-red-500 font-medium">Full</span>
          )}
        </div>
      </div>
    </Link>
  );
}
