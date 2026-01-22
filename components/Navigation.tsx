"use client";

// ============================================
// Chip Chip - Top Navigation
// ============================================

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "./AuthProvider";
import { AuthModal } from "./AuthModal";

const NAV_ITEMS = [
  { href: "/games", label: "Find Games", icon: "♠️" },
  { href: "/credits", label: "Credits", icon: "💳" },
  { href: "/payments", label: "Ledger", icon: "📊" },
  { href: "/learn", label: "Learn", icon: "📘" },
];

export function Navigation() {
  const pathname = usePathname();
  const { user, isAuthenticated, logout } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);

  return (
    <>
      <header className="bg-chip-forest border-b border-chip-forest/20 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/games" className="flex items-center gap-2 group">
              <span className="text-2xl">♠️</span>
              <span className="font-display text-xl font-semibold text-chip-cream group-hover:text-white transition-colors">
                Chip Chip
              </span>
            </Link>

            {/* Navigation Tabs */}
            <nav className="hidden md:flex items-center gap-1">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                      isActive
                        ? "bg-chip-moss text-white"
                        : "text-chip-sand/80 hover:text-white hover:bg-chip-moss/50"
                    }`}
                  >
                    <span>{item.icon}</span>
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>

            {/* Auth Section */}
            <div className="flex items-center gap-3">
              {isAuthenticated && user ? (
                <div className="flex items-center gap-3">
                  {/* Credit Balance */}
                  <Link
                    href="/credits"
                    className="hidden sm:flex items-center gap-1.5 bg-chip-moss/30 px-3 py-1.5 rounded-lg hover:bg-chip-moss/50 transition-colors"
                  >
                    <span className="text-chip-cream text-sm font-medium">
                      ${(user.creditBalance || 0).toFixed(2)}
                    </span>
                  </Link>
                  
                  {/* User Info */}
                  <Link
                    href={`/profile/${user.id}`}
                    className="hidden sm:block text-right hover:opacity-80 transition-opacity"
                  >
                    <p className="text-sm font-medium text-chip-cream">
                      {user.name}
                    </p>
                    <p className="text-xs text-chip-sand/60">{user.campus}</p>
                  </Link>
                  <button
                    onClick={logout}
                    className="text-sm text-chip-sand/70 hover:text-chip-cream transition-colors"
                  >
                    Sign out
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setShowAuthModal(true)}
                  className="bg-chip-ember hover:bg-chip-rust text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
                >
                  Sign In
                </button>
              )}
            </div>
          </div>

          {/* Mobile Navigation */}
          <nav className="md:hidden flex items-center justify-center gap-2 pb-3 -mt-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    isActive
                      ? "bg-chip-moss text-white"
                      : "text-chip-sand/80 hover:text-white hover:bg-chip-moss/50"
                  }`}
                >
                  <span>{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </>
  );
}
