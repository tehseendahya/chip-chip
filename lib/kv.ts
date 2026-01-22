// ============================================
// Chip Chip - KV Storage Utilities
// ============================================

import { Game, GameLedger, User, CreditTransaction, GameHistoryEntry } from "./types";

// ============================================
// In-Memory Store (for development)
// ============================================

const memoryStore = new Map<string, string>();

// Check if Vercel KV is configured
function isKVConfigured(): boolean {
  return !!(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);
}

// Dynamically import Vercel KV only when needed
async function getKV() {
  if (isKVConfigured()) {
    const { kv } = await import("@vercel/kv");
    return kv;
  }
  return null;
}

// ============================================
// Base KV Operations
// ============================================

export async function kvGet<T>(key: string): Promise<T | null> {
  const kv = await getKV();
  
  if (kv) {
    return await kv.get<T>(key);
  }
  
  const value = memoryStore.get(key);
  if (value) {
    return JSON.parse(value) as T;
  }
  return null;
}

export async function kvSet<T>(key: string, value: T): Promise<void> {
  const kv = await getKV();
  
  if (kv) {
    await kv.set(key, value);
    return;
  }
  
  memoryStore.set(key, JSON.stringify(value));
}

export async function kvDelete(key: string): Promise<void> {
  const kv = await getKV();
  
  if (kv) {
    await kv.del(key);
    return;
  }
  
  memoryStore.delete(key);
}

export async function kvKeys(pattern: string): Promise<string[]> {
  const kv = await getKV();
  
  if (kv) {
    return await kv.keys(pattern);
  }
  
  const regex = new RegExp("^" + pattern.replace("*", ".*") + "$");
  return Array.from(memoryStore.keys()).filter((k) => regex.test(k));
}

// ============================================
// Key Patterns
// ============================================

export const KV_KEYS = {
  user: (id: string) => `user:${id}`,
  userByPhone: (phone: string) => `user:phone:${phone}`,
  game: (id: string) => `game:${id}`,
  gamesByCampus: (campus: string) => `games:campus:${campus}`,
  allGames: () => "games:all",
  ledger: (gameId: string) => `ledger:${gameId}`,
  userTransactions: (userId: string) => `transactions:${userId}`,
  userGameHistory: (userId: string) => `history:${userId}`,
  seeded: () => "meta:seeded",
};

// ============================================
// User Operations
// ============================================

export async function createUser(user: User): Promise<User> {
  // Ensure default values for new fields
  const fullUser: User = {
    ...user,
    creditBalance: user.creditBalance ?? 0,
    totalGamesPlayed: user.totalGamesPlayed ?? 0,
    totalBuyIns: user.totalBuyIns ?? 0,
    totalWinnings: user.totalWinnings ?? 0,
  };
  await kvSet(KV_KEYS.user(fullUser.id), fullUser);
  await kvSet(KV_KEYS.userByPhone(fullUser.phoneNumber), fullUser.id);
  return fullUser;
}

export async function getUserById(id: string): Promise<User | null> {
  const user = await kvGet<User>(KV_KEYS.user(id));
  if (user) {
    // Ensure default values for legacy users
    return {
      ...user,
      creditBalance: user.creditBalance ?? 0,
      totalGamesPlayed: user.totalGamesPlayed ?? 0,
      totalBuyIns: user.totalBuyIns ?? 0,
      totalWinnings: user.totalWinnings ?? 0,
    };
  }
  return null;
}

export async function getUserByPhone(phone: string): Promise<User | null> {
  const userId = await kvGet<string>(KV_KEYS.userByPhone(phone));
  if (!userId) return null;
  return await getUserById(userId);
}

export async function updateUser(user: User): Promise<User> {
  await kvSet(KV_KEYS.user(user.id), user);
  return user;
}

// ============================================
// Credit Operations
// ============================================

export async function getUserTransactions(userId: string): Promise<CreditTransaction[]> {
  const transactions = await kvGet<CreditTransaction[]>(KV_KEYS.userTransactions(userId));
  return transactions || [];
}

export async function addTransaction(transaction: CreditTransaction): Promise<void> {
  const transactions = await getUserTransactions(transaction.userId);
  transactions.unshift(transaction); // Add to beginning (most recent first)
  await kvSet(KV_KEYS.userTransactions(transaction.userId), transactions);
}

export async function updateUserCredits(userId: string, amount: number): Promise<User | null> {
  const user = await getUserById(userId);
  if (!user) return null;
  
  user.creditBalance = Math.max(0, (user.creditBalance || 0) + amount);
  await updateUser(user);
  return user;
}

// ============================================
// Game History Operations
// ============================================

export async function getUserGameHistory(userId: string): Promise<GameHistoryEntry[]> {
  const history = await kvGet<GameHistoryEntry[]>(KV_KEYS.userGameHistory(userId));
  return history || [];
}

export async function addGameToHistory(userId: string, entry: GameHistoryEntry): Promise<void> {
  const history = await getUserGameHistory(userId);
  history.unshift(entry);
  await kvSet(KV_KEYS.userGameHistory(userId), history);
  
  // Update user stats
  const user = await getUserById(userId);
  if (user) {
    user.totalGamesPlayed = (user.totalGamesPlayed || 0) + 1;
    user.totalBuyIns = (user.totalBuyIns || 0) + entry.buyIn;
    user.totalWinnings = (user.totalWinnings || 0) + Math.max(0, entry.net);
    await updateUser(user);
  }
}

// ============================================
// Game Operations
// ============================================

export async function getAllGames(): Promise<Game[]> {
  const games = await kvGet<Game[]>(KV_KEYS.allGames());
  return games || [];
}

export async function getGameById(id: string): Promise<Game | null> {
  const games = await getAllGames();
  return games.find((g) => g.id === id) || null;
}

export async function getGamesByCampus(campus: string): Promise<Game[]> {
  const games = await getAllGames();
  return games.filter((g) => g.campus.toLowerCase() === campus.toLowerCase());
}

export async function createGame(game: Game): Promise<Game> {
  const games = await getAllGames();
  games.push(game);
  await kvSet(KV_KEYS.allGames(), games);
  
  const ledger: GameLedger = {
    gameId: game.id,
    buyIns: [],
    cashOuts: [],
    events: [],
    isActive: false,
  };
  await kvSet(KV_KEYS.ledger(game.id), ledger);
  
  return game;
}

export async function updateGame(game: Game): Promise<Game> {
  const games = await getAllGames();
  const index = games.findIndex((g) => g.id === game.id);
  if (index !== -1) {
    games[index] = game;
    await kvSet(KV_KEYS.allGames(), games);
  }
  return game;
}

export async function deleteGame(id: string): Promise<void> {
  const games = await getAllGames();
  const filtered = games.filter((g) => g.id !== id);
  await kvSet(KV_KEYS.allGames(), filtered);
  await kvDelete(KV_KEYS.ledger(id));
}

// ============================================
// Ledger Operations
// ============================================

export async function getLedger(gameId: string): Promise<GameLedger | null> {
  return await kvGet<GameLedger>(KV_KEYS.ledger(gameId));
}

export async function updateLedger(ledger: GameLedger): Promise<GameLedger> {
  await kvSet(KV_KEYS.ledger(ledger.gameId), ledger);
  return ledger;
}

// ============================================
// Seeding
// ============================================

export async function seedDemoData(): Promise<boolean> {
  const seeded = await kvGet<boolean>(KV_KEYS.seeded());
  if (seeded) {
    return false;
  }

  const demoUsers: User[] = [
    {
      id: "demo-user-1",
      name: "Alex Chen",
      phoneNumber: "9195551234",
      campus: "Duke",
      createdAt: new Date().toISOString(),
      creditBalance: 150,
      totalGamesPlayed: 12,
      totalBuyIns: 480,
      totalWinnings: 620,
    },
    {
      id: "demo-user-2",
      name: "Jordan Smith",
      phoneNumber: "9195555678",
      campus: "Duke",
      createdAt: new Date().toISOString(),
      creditBalance: 75,
      totalGamesPlayed: 8,
      totalBuyIns: 320,
      totalWinnings: 280,
    },
    {
      id: "demo-user-3",
      name: "Riley Johnson",
      phoneNumber: "9195559012",
      campus: "Duke",
      createdAt: new Date().toISOString(),
      creditBalance: 200,
      totalGamesPlayed: 15,
      totalBuyIns: 600,
      totalWinnings: 750,
    },
    {
      id: "demo-user-4",
      name: "Sam Williams",
      phoneNumber: "9195553456",
      campus: "UNC",
      createdAt: new Date().toISOString(),
      creditBalance: 50,
      totalGamesPlayed: 5,
      totalBuyIns: 200,
      totalWinnings: 150,
    },
  ];

  for (const user of demoUsers) {
    await createUser(user);
  }

  const now = new Date();
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(19, 0, 0, 0);

  const dayAfter = new Date(now);
  dayAfter.setDate(dayAfter.getDate() + 2);
  dayAfter.setHours(20, 0, 0, 0);

  const nextWeek = new Date(now);
  nextWeek.setDate(nextWeek.getDate() + 5);
  nextWeek.setHours(18, 30, 0, 0);

  const demoGames: Game[] = [
    {
      id: "game-demo-1",
      hostId: "demo-user-1",
      hostName: "Alex Chen",
      campus: "Duke",
      location: "Perkins Library, Room 217",
      startTime: tomorrow.toISOString(),
      stakesCategory: "low",
      skillLevel: "beginner",
      maxPlayers: 9,
      players: [
        { userId: "demo-user-1", name: "Alex Chen", phoneNumber: "9195551234" },
        { userId: "demo-user-2", name: "Jordan Smith", phoneNumber: "9195555678" },
        { userId: "demo-user-3", name: "Riley Johnson", phoneNumber: "9195559012" },
      ],
      status: "upcoming",
      createdAt: new Date().toISOString(),
      isVerified: true,
    },
    {
      id: "game-demo-2",
      hostId: "demo-user-2",
      hostName: "Jordan Smith",
      campus: "Duke",
      location: "Bryan Center, Basement",
      startTime: dayAfter.toISOString(),
      stakesCategory: "medium",
      skillLevel: "casual",
      maxPlayers: 9,
      players: [
        { userId: "demo-user-2", name: "Jordan Smith", phoneNumber: "9195555678" },
      ],
      status: "upcoming",
      createdAt: new Date().toISOString(),
      isVerified: false,
    },
    {
      id: "game-demo-3",
      hostId: "demo-user-4",
      hostName: "Sam Williams",
      campus: "UNC",
      location: "Davis Library, 4th Floor",
      startTime: nextWeek.toISOString(),
      stakesCategory: "high",
      skillLevel: "serious",
      maxPlayers: 9,
      players: [
        { userId: "demo-user-4", name: "Sam Williams", phoneNumber: "9195553456" },
      ],
      status: "upcoming",
      createdAt: new Date().toISOString(),
      isVerified: true,
    },
  ];

  for (const game of demoGames) {
    await createGame(game);
  }

  await kvSet(KV_KEYS.seeded(), true);

  console.log("✅ Data seeded successfully");
  return true;
}

export async function resetAllData(): Promise<void> {
  if (isKVConfigured()) {
    const keys = await kvKeys("*");
    for (const key of keys) {
      await kvDelete(key);
    }
  } else {
    memoryStore.clear();
  }
  console.log("🗑️ All data cleared");
}
