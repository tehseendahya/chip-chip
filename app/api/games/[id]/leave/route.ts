// ============================================
// Chip Chip - Leave Game API Route
// ============================================
// POST: Leave a game

import { NextRequest, NextResponse } from "next/server";
import { getGameById, updateGame } from "@/lib/kv";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "User ID is required" },
        { status: 400 }
      );
    }

    const game = await getGameById(id);

    if (!game) {
      return NextResponse.json(
        { success: false, error: "Game not found" },
        { status: 404 }
      );
    }

    // Check if user is in the game
    const playerIndex = game.players.findIndex((p) => p.userId === userId);
    if (playerIndex === -1) {
      return NextResponse.json(
        { success: false, error: "You are not in this game" },
        { status: 400 }
      );
    }

    // Hosts cannot leave their own game (they must cancel it)
    if (game.hostId === userId) {
      return NextResponse.json(
        { success: false, error: "Hosts cannot leave their own game. Cancel the game instead." },
        { status: 400 }
      );
    }

    // Remove player from game
    game.players.splice(playerIndex, 1);

    await updateGame(game);

    return NextResponse.json({ success: true, game });
  } catch (error) {
    console.error("Error leaving game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to leave game" },
      { status: 500 }
    );
  }
}
