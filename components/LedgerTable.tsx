"use client";

// ============================================
// Chip Chip - Ledger Table Component
// ============================================
// Displays player balances and settlement calculations

import React from "react";
import { PlayerBalance, Settlement } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

interface LedgerTableProps {
  balances: PlayerBalance[];
  settlements: Settlement[];
  currentUserId?: string;
}

export function LedgerTable({ balances, settlements, currentUserId }: LedgerTableProps) {
  if (balances.length === 0) {
    return (
      <div className="text-center py-8 text-chip-bark/60">
        <p>No transactions recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Balances Table */}
      <div>
        <h3 className="text-sm font-semibold text-chip-bark/70 uppercase tracking-wide mb-3">
          Player Balances
        </h3>
        <div className="table-container">
          <table>
            <thead>
              <tr>
                <th>Player</th>
                <th className="text-right">Buy-In</th>
                <th className="text-right">Cash-Out</th>
                <th className="text-right">Net</th>
              </tr>
            </thead>
            <tbody>
              {balances.map((balance) => {
                const isCurrentUser = balance.userId === currentUserId;
                return (
                  <tr
                    key={balance.userId}
                    className={isCurrentUser ? "bg-chip-moss/5" : ""}
                  >
                    <td className="font-medium">
                      {balance.name}
                      {isCurrentUser && (
                        <span className="ml-2 text-xs text-chip-moss">(you)</span>
                      )}
                    </td>
                    <td className="text-right text-chip-bark/70">
                      {formatCurrency(balance.totalBuyIn)}
                    </td>
                    <td className="text-right text-chip-bark/70">
                      {balance.cashOut > 0 ? formatCurrency(balance.cashOut) : "—"}
                    </td>
                    <td
                      className={`text-right font-semibold ${
                        balance.net > 0
                          ? "text-green-600"
                          : balance.net < 0
                          ? "text-red-600"
                          : "text-chip-bark/50"
                      }`}
                    >
                      {balance.net > 0 ? "+" : ""}
                      {formatCurrency(balance.net)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Settlements */}
      {settlements.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-chip-bark/70 uppercase tracking-wide mb-3">
            Suggested Settlements
          </h3>
          <div className="bg-chip-sand/20 rounded-xl p-4 space-y-3">
            {settlements.map((settlement, index) => {
              const isYouPaying = settlement.from.userId === currentUserId;
              const isYouReceiving = settlement.to.userId === currentUserId;
              return (
                <div
                  key={index}
                  className={`flex items-center justify-between p-3 rounded-lg ${
                    isYouPaying
                      ? "bg-red-50 border border-red-100"
                      : isYouReceiving
                      ? "bg-green-50 border border-green-100"
                      : "bg-white border border-chip-sand/30"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-chip-bark">
                      {isYouPaying ? "You" : settlement.from.name}
                    </span>
                    <span className="text-chip-bark/40">→</span>
                    <span className="font-medium text-chip-bark">
                      {isYouReceiving ? "You" : settlement.to.name}
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      isYouPaying
                        ? "text-red-600"
                        : isYouReceiving
                        ? "text-green-600"
                        : "text-chip-bark"
                    }`}
                  >
                    {formatCurrency(settlement.amount)}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="text-xs text-chip-bark/50 mt-2 text-center">
            These are suggested payments to settle all balances with minimum transactions.
          </p>
        </div>
      )}

      {/* Total Summary */}
      <div className="bg-chip-moss/5 rounded-xl p-4">
        <div className="flex justify-between items-center">
          <span className="text-sm text-chip-bark/70">Total in Play</span>
          <span className="font-semibold text-chip-bark">
            {formatCurrency(balances.reduce((sum, b) => sum + b.totalBuyIn, 0))}
          </span>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-sm text-chip-bark/70">Total Cashed Out</span>
          <span className="font-semibold text-chip-bark">
            {formatCurrency(balances.reduce((sum, b) => sum + b.cashOut, 0))}
          </span>
        </div>
      </div>
    </div>
  );
}
