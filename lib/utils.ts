// ============================================
// Chip Chip - Utility Functions
// ============================================

import { PlayerBalance, Settlement, StakesCategory, SkillLevel } from "./types";

/**
 * Format a date string for display
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

/**
 * Format a time string for display
 */
export function formatTime(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

/**
 * Format date and time together
 */
export function formatDateTime(dateString: string): string {
  return `${formatDate(dateString)} at ${formatTime(dateString)}`;
}

/**
 * Get stakes display string
 */
export function getStakesDisplay(stakes: StakesCategory): string {
  const map: Record<StakesCategory, string> = {
    low: "$",
    medium: "$$",
    high: "$$$",
  };
  return map[stakes];
}

/**
 * Get stakes label
 */
export function getStakesLabel(stakes: StakesCategory): string {
  const map: Record<StakesCategory, string> = {
    low: "Low Stakes",
    medium: "Medium Stakes",
    high: "High Stakes",
  };
  return map[stakes];
}

/**
 * Get skill level display
 */
export function getSkillLevelDisplay(skill: SkillLevel): string {
  const map: Record<SkillLevel, string> = {
    beginner: "Beginner Friendly",
    casual: "Casual",
    serious: "Serious",
  };
  return map[skill];
}

/**
 * Get skill level color class
 */
export function getSkillLevelColor(skill: SkillLevel): string {
  const map: Record<SkillLevel, string> = {
    beginner: "bg-green-100 text-green-800",
    casual: "bg-blue-100 text-blue-800",
    serious: "bg-orange-100 text-orange-800",
  };
  return map[skill];
}

/**
 * Calculate player balances from buy-ins and cash-outs
 */
export function calculateBalances(
  buyIns: { userId: string; name: string; amount: number }[],
  cashOuts: { userId: string; name: string; amount: number }[]
): PlayerBalance[] {
  const balanceMap = new Map<string, PlayerBalance>();

  // Sum up all buy-ins per player
  for (const entry of buyIns) {
    const existing = balanceMap.get(entry.userId);
    if (existing) {
      existing.totalBuyIn += entry.amount;
    } else {
      balanceMap.set(entry.userId, {
        userId: entry.userId,
        name: entry.name,
        totalBuyIn: entry.amount,
        cashOut: 0,
        net: 0,
      });
    }
  }

  // Add cash-outs
  for (const entry of cashOuts) {
    const existing = balanceMap.get(entry.userId);
    if (existing) {
      existing.cashOut = entry.amount;
    }
  }

  // Calculate net for each player
  const balances = Array.from(balanceMap.values());
  for (const balance of balances) {
    balance.net = balance.cashOut - balance.totalBuyIn;
  }

  // Sort by net (winners first)
  return balances.sort((a, b) => b.net - a.net);
}

/**
 * Calculate optimal settlements (who pays whom)
 * Uses a simple algorithm to minimize number of transactions
 */
export function calculateSettlements(balances: PlayerBalance[]): Settlement[] {
  const settlements: Settlement[] = [];
  
  // Separate into debtors (negative net) and creditors (positive net)
  const debtors = balances
    .filter((b) => b.net < 0)
    .map((b) => ({ ...b, remaining: Math.abs(b.net) }));
  const creditors = balances
    .filter((b) => b.net > 0)
    .map((b) => ({ ...b, remaining: b.net }));

  // Match debtors with creditors
  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(debtor.remaining, creditor.remaining);

    if (amount > 0) {
      settlements.push({
        from: { userId: debtor.userId, name: debtor.name },
        to: { userId: creditor.userId, name: creditor.name },
        amount: Math.round(amount * 100) / 100, // Round to 2 decimals
      });
    }

    debtor.remaining -= amount;
    creditor.remaining -= amount;

    if (debtor.remaining < 0.01) i++;
    if (creditor.remaining < 0.01) j++;
  }

  return settlements;
}

/**
 * Format currency for display
 */
export function formatCurrency(amount: number): string {
  const prefix = amount >= 0 ? "" : "-";
  return `${prefix}$${Math.abs(amount).toFixed(2)}`;
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  }
  return phone;
}

/**
 * Validate phone number format
 */
export function isValidPhoneNumber(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  return cleaned.length === 10;
}

/**
 * Generate a simple readable ID
 */
export function generateReadableId(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * Check if a game is joinable
 */
export function isGameJoinable(game: { players: unknown[]; status: string }): boolean {
  return game.status === "upcoming" && game.players.length < 9;
}

/**
 * Get relative time string
 */
export function getRelativeTime(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffMins = Math.round(diffMs / 60000);
  const diffHours = Math.round(diffMs / 3600000);
  const diffDays = Math.round(diffMs / 86400000);

  if (diffMins < 0) {
    return "Started";
  } else if (diffMins < 60) {
    return `In ${diffMins} min`;
  } else if (diffHours < 24) {
    return `In ${diffHours} hr`;
  } else if (diffDays === 1) {
    return "Tomorrow";
  } else {
    return `In ${diffDays} days`;
  }
}
