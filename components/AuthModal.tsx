"use client";

// ============================================
// Chip Chip - Authentication Modal
// ============================================

import React, { useState } from "react";
import { useAuth } from "./AuthProvider";
import { isValidPhoneNumber } from "@/lib/utils";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type AuthMode = "login" | "signup";

export function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { login, signup } = useAuth();
  const [mode, setMode] = useState<AuthMode>("login");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [name, setName] = useState("");
  const [campus, setCampus] = useState("Duke");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!isValidPhoneNumber(phoneNumber)) {
      setError("Please enter a valid 10-digit phone number");
      return;
    }

    setIsSubmitting(true);

    try {
      if (mode === "login") {
        const user = await login(phoneNumber.replace(/\D/g, ""));
        if (user) {
          onClose();
          resetForm();
        } else {
          setError("No account found with this number. Sign up instead?");
        }
      } else {
        if (!name.trim()) {
          setError("Please enter your name");
          setIsSubmitting(false);
          return;
        }
        await signup({
          name: name.trim(),
          phoneNumber: phoneNumber.replace(/\D/g, ""),
          campus,
        });
        onClose();
        resetForm();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setPhoneNumber("");
    setName("");
    setCampus("Duke");
    setError("");
    setMode("login");
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-chip-bark/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative bg-chip-cream rounded-2xl shadow-2xl w-full max-w-md mx-4 overflow-hidden">
        <div className="bg-chip-forest px-6 py-5">
          <h2 className="text-xl font-display font-semibold text-chip-cream">
            {mode === "login" ? "Welcome Back" : "Create Account"}
          </h2>
          <p className="text-chip-sand/80 text-sm mt-1">
            {mode === "login"
              ? "Enter your phone number to continue"
              : "Sign up to start playing"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label
              htmlFor="phone"
              className="block text-sm font-medium text-chip-bark mb-2"
            >
              Phone Number
            </label>
            <input
              type="tel"
              id="phone"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              placeholder="(919) 555-1234"
              className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark placeholder-chip-bark/40 focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent transition-all"
              autoComplete="tel"
            />
          </div>

          {mode === "signup" && (
            <div>
              <label
                htmlFor="name"
                className="block text-sm font-medium text-chip-bark mb-2"
              >
                Your Name
              </label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Chen"
                className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark placeholder-chip-bark/40 focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent transition-all"
              />
            </div>
          )}

          {mode === "signup" && (
            <div>
              <label
                htmlFor="campus"
                className="block text-sm font-medium text-chip-bark mb-2"
              >
                Campus
              </label>
              <select
                id="campus"
                value={campus}
                onChange={(e) => setCampus(e.target.value)}
                className="w-full px-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss focus:border-transparent transition-all"
              >
                <option value="Duke">Duke</option>
                <option value="UNC">UNC</option>
                <option value="NC State">NC State</option>
                <option value="Wake Forest">Wake Forest</option>
                <option value="Other">Other</option>
              </select>
            </div>
          )}

          {error && (
            <div className="bg-red-50 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-chip-moss hover:bg-chip-forest text-white font-medium py-3 px-4 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSubmitting
              ? "Please wait..."
              : mode === "login"
              ? "Continue"
              : "Create Account"}
          </button>

          <div className="text-center text-sm text-chip-bark/70">
            {mode === "login" ? (
              <>
                Don&apos;t have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("signup")}
                  className="text-chip-moss hover:text-chip-forest font-medium"
                >
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => setMode("login")}
                  className="text-chip-moss hover:text-chip-forest font-medium"
                >
                  Log in
                </button>
              </>
            )}
          </div>
        </form>

        <button
          onClick={handleClose}
          className="absolute top-4 right-4 text-chip-cream/70 hover:text-chip-cream transition-colors"
          aria-label="Close"
        >
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}
