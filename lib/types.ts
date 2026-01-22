// ============================================
// Chip Chip - Type Definitions
// ============================================

// User model stored in KV
export interface User {
  id: string;
  name: string;
  phoneNumber: string;
  campus: string;
  createdAt: string;
  // Credit system
  creditBalance: number;
  // Profile stats
  totalGamesPlayed: number;
  totalBuyIns: number;
  totalWinnings: number;
}

// Player reference in a game
export interface Player {
  userId: string;
  name: string;
  phoneNumber: string;
}

// Stakes categories for games
export type StakesCategory = "low" | "medium" | "high";

// Skill level for games
export type SkillLevel = "beginner" | "casual" | "serious";

// Game status
export type GameStatus = "upcoming" | "live" | "finished";

// Game model stored in KV
export interface Game {
  id: string;
  hostId: string;
  hostName: string;
  campus: string;
  location: string;
  startTime: string;
  stakesCategory: StakesCategory;
  skillLevel: SkillLevel;
  maxPlayers: 9; // Hard limit
  players: Player[];
  status: GameStatus;
  createdAt: string;
  // Verified games use Chip Chip credits system
  isVerified: boolean;
}

// Ledger entry for buy-ins and cash-outs
export interface LedgerEntry {
  userId: string;
  name: string;
  amount: number;
  timestamp: string;
}

// Ledger event types
export type LedgerEventType = "buy_in" | "cash_out" | "rebuy" | "leave" | "session_start" | "session_end";

// Ledger event for audit trail
export interface LedgerEvent {
  id: string;
  type: LedgerEventType;
  userId: string;
  userName: string;
  amount?: number;
  timestamp: string;
  note?: string;
}

// Game ledger stored in KV
export interface GameLedger {
  gameId: string;
  buyIns: LedgerEntry[];
  cashOuts: LedgerEntry[];
  events: LedgerEvent[];
  isActive: boolean;
  startedAt?: string;
  endedAt?: string;
}

// Calculated player balance for settlement
export interface PlayerBalance {
  userId: string;
  name: string;
  totalBuyIn: number;
  cashOut: number;
  net: number;
}

// Settlement between two players
export interface Settlement {
  from: { userId: string; name: string };
  to: { userId: string; name: string };
  amount: number;
}

// Credit transaction types
export type CreditTransactionType = "purchase" | "withdrawal" | "game_buy_in" | "game_cash_out";

// Credit transaction record
export interface CreditTransaction {
  id: string;
  userId: string;
  type: CreditTransactionType;
  amount: number;
  fee?: number;
  paymentMethod?: string;
  gameId?: string;
  timestamp: string;
  status: "pending" | "completed" | "failed";
}

// User game history entry
export interface GameHistoryEntry {
  gameId: string;
  location: string;
  date: string;
  buyIn: number;
  cashOut: number;
  net: number;
  wasVerified: boolean;
}

// Form data types
export interface CreateGameFormData {
  location: string;
  startTime: string;
  stakesCategory: StakesCategory;
  skillLevel: SkillLevel;
  campus: string;
  isVerified: boolean;
}

export interface SignupFormData {
  name: string;
  phoneNumber: string;
  campus: string;
}

// API response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}
