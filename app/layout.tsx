// ============================================
// Chip Chip - Root Layout
// ============================================

import type { Metadata } from "next";
import { Outfit, Fraunces } from "next/font/google";
import "./globals.css";
import { Navigation } from "@/components/Navigation";
import { AuthProvider } from "@/components/AuthProvider";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Chip Chip - College Poker Platform",
  description:
    "Find poker games, manage credits, and track your game history.",
  keywords: ["poker", "college", "games", "credits", "platform"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${outfit.variable} ${fraunces.variable}`}>
      <body className="font-sans min-h-screen flex flex-col">
        <AuthProvider>
          <Navigation />
          <main className="flex-1 pattern-bg">{children}</main>
          <footer className="bg-chip-forest/5 border-t border-chip-sand/30 py-6">
            <div className="max-w-6xl mx-auto px-6 text-center">
              <p className="text-sm text-chip-bark/50">
                © 2026 Chip Chip. All rights reserved.
              </p>
              <p className="text-xs text-chip-bark/40 mt-1">
                Terms of Service · Privacy Policy · Support
              </p>
            </div>
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
