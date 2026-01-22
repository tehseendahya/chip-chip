# Chip Chip 🎴

A college-friendly poker logistics app that helps people find casual poker games, calculate balances using a trustless fake ledger, and learn basic Texas Hold'em rules.

**This is NOT a gambling platform.** No real money is stored or transferred. All balances are fake/demo ledger entries only, similar to Splitwise.

## Features

### 🃏 Find Games
- Browse upcoming poker games filtered by campus
- View game details including location, time, stakes level, and skill level
- Join games (max 9 players per game)
- Create your own games with customizable settings
- See player contact info to create group chats

### 💰 Payments (Demo Ledger)
- Host-controlled fake ledger for tracking buy-ins and cash-outs
- Support for rebuys during the game
- Automatic balance calculation
- Settlement suggestions (who owes whom)
- Clear "demo only" labeling throughout

### 📘 Learn
- Poker hand rankings with visual cards
- Game flow explanation
- Betting rounds breakdown
- Quick tips for beginners

## Tech Stack

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Database:** Vercel KV (with in-memory fallback for local dev)
- **Auth:** Phone number–based signup (mocked, no SMS)

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repo-url>
cd chip-chip
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Set up Vercel KV:
   - Create a Vercel KV store in your Vercel dashboard
   - Copy the environment variables to `.env.local`

   Without Vercel KV configured, the app uses an in-memory store that resets on server restart.

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000)

## Demo Data

On first load, the app seeds demo data including:
- 4 demo users
- 3 sample games at different campuses

### Demo Login

You can log in with these demo phone numbers:
- `919-555-1234` (Alex Chen - Duke)
- `919-555-5678` (Jordan Smith - Duke)
- `919-555-9012` (Riley Johnson - Duke)
- `919-555-3456` (Sam Williams - UNC)

Or create a new account with any phone number.

## Project Structure

```
chip-chip/
├── app/
│   ├── api/
│   │   ├── auth/          # Login/signup endpoints
│   │   └── games/         # Game CRUD + ledger endpoints
│   ├── games/             # Find Games tab
│   │   ├── create/        # Create game form
│   │   └── [id]/          # Game detail page
│   ├── payments/          # Payments tab
│   │   └── [gameId]/      # Game ledger page
│   ├── learn/             # Learn tab
│   ├── layout.tsx         # Root layout
│   └── page.tsx           # Redirects to /games
├── components/
│   ├── AuthProvider.tsx   # Auth context
│   ├── AuthModal.tsx      # Login/signup modal
│   ├── Navigation.tsx     # Top navigation
│   ├── GameCard.tsx       # Game list card
│   └── LedgerTable.tsx    # Balance/settlement table
├── lib/
│   ├── types.ts           # TypeScript types
│   ├── utils.ts           # Utility functions
│   └── kv.ts              # KV storage helpers
└── README.md
```

## Design Philosophy

- **Clean & Neutral:** No casino vibes - warm, friendly color palette
- **Desktop-First:** Optimized for laptop/desktop viewing
- **Transparent:** Clear labeling that this is demo/fake money only
- **Simple:** Minimal UI that gets out of the way

## Non-Goals

This app explicitly does NOT:
- Handle real money
- Integrate with payment APIs
- Use gambling language or imagery
- Require age verification
- Include in-app chat
- Support mobile-first design
- Send notifications

## License

MIT
# chip-chip
