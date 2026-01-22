"use client";

// ============================================
// Chip Chip - Create Game Page
// ============================================

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { StakesCategory, SkillLevel } from "@/lib/types";

const STAKES_OPTIONS: { value: StakesCategory; label: string; description: string }[] = [
  { value: "low", label: "$ Low", description: "Friendly stakes, learning welcome" },
  { value: "medium", label: "$$ Medium", description: "Standard casual game" },
  { value: "high", label: "$$$ High", description: "More competitive stakes" },
];

const SKILL_OPTIONS: { value: SkillLevel; label: string; description: string }[] = [
  { value: "beginner", label: "Beginner Friendly", description: "New players welcome, we'll help!" },
  { value: "casual", label: "Casual", description: "Knows the rules, plays for fun" },
  { value: "serious", label: "Serious", description: "Experienced players only" },
];

const CAMPUS_OPTIONS = ["Duke", "UNC", "NC State", "Wake Forest", "Other"];

export default function CreateGamePage() {
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Form state
  const [location, setLocation] = useState("");
  const [startTime, setStartTime] = useState("");
  const [stakesCategory, setStakesCategory] = useState<StakesCategory>("low");
  const [skillLevel, setSkillLevel] = useState<SkillLevel>("casual");
  const [campus, setCampus] = useState(user?.campus || "Duke");
  const [isVerified, setIsVerified] = useState(true);

  const getMinDateTime = () => {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    return now.toISOString().slice(0, 16);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isAuthenticated || !user) {
      setShowAuthModal(true);
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          location: location.trim(),
          startTime: new Date(startTime).toISOString(),
          stakesCategory,
          skillLevel,
          campus,
          hostId: user.id,
          hostName: user.name,
          hostPhone: user.phoneNumber,
          isVerified,
        }),
      });

      const data = await response.json();

      if (data.success) {
        router.push(`/games/${data.game.id}`);
      } else {
        setError(data.error || "Failed to create game");
      }
    } catch (err) {
      setError("Something went wrong. Please try again.");
      console.error("Error creating game:", err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      {/* Back Link */}
      <Link
        href="/games"
        className="inline-flex items-center gap-1 text-chip-bark/60 hover:text-chip-bark mb-6 text-sm"
      >
        <span>←</span>
        <span>Back to games</span>
      </Link>

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-chip-bark">
          Host a Game
        </h1>
        <p className="text-chip-bark/60 mt-1">
          Set up a poker night and invite friends to join
        </p>
      </div>

      {/* Auth Warning */}
      {!isAuthenticated && (
        <div className="bg-chip-ember/10 border border-chip-ember/20 rounded-lg px-4 py-3 mb-6">
          <p className="text-chip-bark text-sm">
            👋 You&apos;ll need to{" "}
            <button
              onClick={() => setShowAuthModal(true)}
              className="text-chip-ember hover:underline font-medium"
            >
              sign in
            </button>{" "}
            to create a game.
          </p>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-chip-bark mb-2">
            Location *
          </label>
          <input
            type="text"
            id="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g., Perkins Library Room 217"
            className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark placeholder-chip-bark/40 focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent"
            required
          />
        </div>

        {/* Start Time */}
        <div>
          <label htmlFor="startTime" className="block text-sm font-medium text-chip-bark mb-2">
            Start Time *
          </label>
          <input
            type="datetime-local"
            id="startTime"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            min={getMinDateTime()}
            className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent"
            required
          />
        </div>

        {/* Campus */}
        <div>
          <label htmlFor="campus" className="block text-sm font-medium text-chip-bark mb-2">
            Campus *
          </label>
          <select
            id="campus"
            value={campus}
            onChange={(e) => setCampus(e.target.value)}
            className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent"
          >
            {CAMPUS_OPTIONS.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>

        {/* Stakes Category */}
        <div>
          <label className="block text-sm font-medium text-chip-bark mb-3">
            Stakes Level *
          </label>
          <div className="grid gap-3">
            {STAKES_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                  stakesCategory === option.value
                    ? "border-chip-moss bg-chip-moss/5"
                    : "border-chip-sand hover:border-chip-moss/50"
                }`}
              >
                <input
                  type="radio"
                  name="stakes"
                  value={option.value}
                  checked={stakesCategory === option.value}
                  onChange={(e) => setStakesCategory(e.target.value as StakesCategory)}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    stakesCategory === option.value ? "border-chip-moss" : "border-chip-sand"
                  }`}
                >
                  {stakesCategory === option.value && (
                    <div className="w-2.5 h-2.5 rounded-full bg-chip-moss" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-chip-bark">{option.label}</p>
                  <p className="text-sm text-chip-bark/60">{option.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Skill Level */}
        <div>
          <label className="block text-sm font-medium text-chip-bark mb-3">
            Skill Level *
          </label>
          <div className="grid gap-3">
            {SKILL_OPTIONS.map((option) => (
              <label
                key={option.value}
                className={`flex items-center gap-3 p-4 rounded-lg border cursor-pointer transition-all ${
                  skillLevel === option.value
                    ? "border-chip-moss bg-chip-moss/5"
                    : "border-chip-sand hover:border-chip-moss/50"
                }`}
              >
                <input
                  type="radio"
                  name="skill"
                  value={option.value}
                  checked={skillLevel === option.value}
                  onChange={(e) => setSkillLevel(e.target.value as SkillLevel)}
                  className="sr-only"
                />
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    skillLevel === option.value ? "border-chip-moss" : "border-chip-sand"
                  }`}
                >
                  {skillLevel === option.value && (
                    <div className="w-2.5 h-2.5 rounded-full bg-chip-moss" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-chip-bark">{option.label}</p>
                  <p className="text-sm text-chip-bark/60">{option.description}</p>
                </div>
              </label>
            ))}
          </div>
        </div>

        {/* Verified Game Toggle */}
        <div className="bg-gradient-to-r from-chip-moss/10 to-chip-forest/10 rounded-xl p-5 border border-chip-moss/20">
          <div className="flex items-start gap-4">
            <label className="relative inline-flex items-center cursor-pointer mt-1">
              <input
                type="checkbox"
                checked={isVerified}
                onChange={(e) => setIsVerified(e.target.checked)}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-chip-sand rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-chip-moss"></div>
            </label>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-chip-bark">Verified Game</span>
                <span className="text-green-500">✓</span>
              </div>
              <p className="text-sm text-chip-bark/70 mt-1">
                Use Chip Chip&apos;s credits system for buy-ins and cash-outs. Verified games are more trusted and visible to players.
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Submit Button */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-chip-moss hover:bg-chip-forest text-white font-medium py-3.5 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting ? "Creating Game..." : "Create Game"}
          </button>
        </div>
      </form>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
