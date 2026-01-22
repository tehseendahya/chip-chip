// ============================================
// Chip Chip - Learn Tab (Tab 3)
// ============================================
// Static content for Texas Hold'em basics

export default function LearnPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-10">
        <h1 className="text-3xl font-display font-bold text-chip-bark">
          Learn Texas Hold&apos;em
        </h1>
        <p className="text-chip-bark/60 mt-1">
          Everything you need to know to play your first game
        </p>
      </div>

      {/* Hand Rankings */}
      <section className="mb-12">
        <h2 className="text-xl font-display font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>🏆</span> Hand Rankings
        </h2>
        <p className="text-chip-bark/70 mb-6">
          From highest to lowest — memorize these to know when you&apos;ve won!
        </p>

        {/* Hand Rankings Visual */}
        <div className="bg-white rounded-xl border border-chip-sand/50 overflow-hidden">
          <div className="grid divide-y divide-chip-sand/30">
            {HAND_RANKINGS.map((hand, index) => (
              <div
                key={hand.name}
                className="flex items-center gap-4 p-4 hover:bg-chip-sand/10 transition-colors"
              >
                <span className="text-lg font-bold text-chip-bark/30 w-8">
                  {index + 1}
                </span>
                <div className="flex gap-1">{renderCards(hand.cards)}</div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-chip-bark">{hand.name}</h3>
                  <p className="text-sm text-chip-bark/60">{hand.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Game Flow */}
      <section className="mb-12">
        <h2 className="text-xl font-display font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>🎯</span> Game Flow
        </h2>
        <p className="text-chip-bark/70 mb-6">
          A typical hand of Texas Hold&apos;em follows these steps:
        </p>

        <div className="grid gap-4">
          {GAME_FLOW_STEPS.map((step, index) => (
            <div
              key={step.title}
              className="bg-white rounded-xl border border-chip-sand/50 p-5"
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-full bg-chip-moss/10 text-chip-moss font-bold flex items-center justify-center">
                  {index + 1}
                </div>
                <div>
                  <h3 className="font-semibold text-chip-bark">{step.title}</h3>
                  <p className="text-sm text-chip-bark/70 mt-1">{step.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Betting Rounds */}
      <section className="mb-12">
        <h2 className="text-xl font-display font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>💰</span> Betting Rounds
        </h2>
        <p className="text-chip-bark/70 mb-6">
          There are four betting rounds in each hand:
        </p>

        <div className="bg-white rounded-xl border border-chip-sand/50 p-6">
          <div className="grid gap-6">
            {BETTING_ROUNDS.map((round, index) => (
              <div key={round.name} className="flex gap-4">
                <div className="flex-shrink-0">
                  <span
                    className={`inline-flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold ${round.color}`}
                  >
                    {index + 1}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-chip-bark">{round.name}</h3>
                  <p className="text-sm text-chip-bark/70 mt-0.5">
                    {round.description}
                  </p>
                  <p className="text-xs text-chip-bark/50 mt-1">
                    📋 {round.cards}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Betting Actions */}
      <section className="mb-12">
        <h2 className="text-xl font-display font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>🎲</span> Betting Actions
        </h2>
        <p className="text-chip-bark/70 mb-6">On your turn, you can:</p>

        <div className="grid sm:grid-cols-2 gap-4">
          {BETTING_ACTIONS.map((action) => (
            <div
              key={action.name}
              className={`rounded-xl p-5 border ${action.bgColor}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-xl">{action.icon}</span>
                <h3 className="font-semibold text-chip-bark">{action.name}</h3>
              </div>
              <p className="text-sm text-chip-bark/70">{action.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Quick Tips */}
      <section className="mb-8">
        <h2 className="text-xl font-display font-semibold text-chip-bark mb-4 flex items-center gap-2">
          <span>💡</span> Quick Tips
        </h2>

        <div className="bg-chip-moss/5 border border-chip-moss/20 rounded-xl p-6">
          <ul className="space-y-3">
            {QUICK_TIPS.map((tip, index) => (
              <li key={index} className="flex items-start gap-3">
                <span className="text-chip-moss mt-0.5">✓</span>
                <span className="text-chip-bark/80">{tip}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Footer Note */}
      <div className="text-center py-6 border-t border-chip-sand/30">
        <p className="text-sm text-chip-bark/50">
          🎓 This is just the basics — the best way to learn is to play!
        </p>
      </div>
    </div>
  );
}

// ============================================
// Data Constants
// ============================================

const HAND_RANKINGS = [
  {
    name: "Royal Flush",
    description: "A, K, Q, J, 10 all of the same suit",
    cards: ["A♠", "K♠", "Q♠", "J♠", "10♠"],
  },
  {
    name: "Straight Flush",
    description: "Five cards in sequence, all of the same suit",
    cards: ["9♥", "8♥", "7♥", "6♥", "5♥"],
  },
  {
    name: "Four of a Kind",
    description: "Four cards of the same rank",
    cards: ["K♠", "K♥", "K♦", "K♣", "2♠"],
  },
  {
    name: "Full House",
    description: "Three of a kind plus a pair",
    cards: ["Q♠", "Q♥", "Q♦", "9♣", "9♠"],
  },
  {
    name: "Flush",
    description: "Five cards of the same suit (any order)",
    cards: ["A♦", "J♦", "8♦", "6♦", "2♦"],
  },
  {
    name: "Straight",
    description: "Five cards in sequence (any suit)",
    cards: ["10♠", "9♥", "8♦", "7♣", "6♠"],
  },
  {
    name: "Three of a Kind",
    description: "Three cards of the same rank",
    cards: ["7♠", "7♥", "7♦", "K♣", "3♠"],
  },
  {
    name: "Two Pair",
    description: "Two different pairs",
    cards: ["J♠", "J♥", "5♦", "5♣", "A♠"],
  },
  {
    name: "One Pair",
    description: "Two cards of the same rank",
    cards: ["10♠", "10♥", "K♦", "7♣", "4♠"],
  },
  {
    name: "High Card",
    description: "No matching cards — highest card wins",
    cards: ["A♠", "Q♥", "9♦", "6♣", "3♠"],
  },
];

const GAME_FLOW_STEPS = [
  {
    title: "Dealer Button Rotates",
    description:
      "The dealer button moves clockwise each hand. The two players to the left post blinds (forced bets).",
  },
  {
    title: "Hole Cards Dealt",
    description:
      "Each player receives 2 private cards face down. Only you can see your cards.",
  },
  {
    title: "Betting Rounds",
    description:
      "Players bet in rounds as community cards are revealed. You can fold, call, raise, or check.",
  },
  {
    title: "Showdown",
    description:
      "After final betting, remaining players reveal their cards. Best 5-card hand wins the pot!",
  },
];

const BETTING_ROUNDS = [
  {
    name: "Pre-Flop",
    description: "After receiving hole cards, before any community cards",
    cards: "Your 2 hole cards only",
    color: "bg-red-100 text-red-700",
  },
  {
    name: "Flop",
    description: "After the first 3 community cards are dealt",
    cards: "3 community cards revealed",
    color: "bg-orange-100 text-orange-700",
  },
  {
    name: "Turn",
    description: "After the 4th community card is dealt",
    cards: "4th community card revealed",
    color: "bg-yellow-100 text-yellow-700",
  },
  {
    name: "River",
    description: "After the 5th and final community card is dealt",
    cards: "5th community card revealed",
    color: "bg-green-100 text-green-700",
  },
];

const BETTING_ACTIONS = [
  {
    name: "Fold",
    icon: "🚫",
    description: "Give up your hand and forfeit any bets you've made",
    bgColor: "bg-red-50 border-red-100",
  },
  {
    name: "Check",
    icon: "✋",
    description: "Pass the action without betting (only if no one has bet)",
    bgColor: "bg-gray-50 border-gray-200",
  },
  {
    name: "Call",
    icon: "📞",
    description: "Match the current bet to stay in the hand",
    bgColor: "bg-blue-50 border-blue-100",
  },
  {
    name: "Raise",
    icon: "⬆️",
    description: "Increase the current bet — others must match or fold",
    bgColor: "bg-green-50 border-green-100",
  },
];

const QUICK_TIPS = [
  "Position matters — acting last gives you more information",
  "Don't play every hand — patience pays off",
  "Pay attention to your opponents' betting patterns",
  "Protect your cards — don't let others see your hand",
  "Start with stronger hands when you're learning",
  "Have fun! It's a social game, not just about winning",
];

// ============================================
// Helper: Render card icons
// ============================================

function renderCards(cards: string[]) {
  return cards.map((card, i) => {
    const isRed = card.includes("♥") || card.includes("♦");
    return (
      <span
        key={i}
        className={`inline-flex items-center justify-center w-9 h-12 rounded bg-white border border-chip-sand/50 text-sm font-mono font-bold shadow-sm ${
          isRed ? "text-red-500" : "text-chip-bark"
        }`}
      >
        {card}
      </span>
    );
  });
}
