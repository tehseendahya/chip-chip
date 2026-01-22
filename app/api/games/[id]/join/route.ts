// ============================================
// Chip Chip - Join Game API Route
// ============================================
// POST: Join a game

import { NextRequest, NextResponse } from "next/server";
import { getGameById, updateGame } from "@/lib/kv";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { userId, name, phoneNumber } = body;

    if (!userId || !name) {
      return NextResponse.json(
        { success: false, error: "User ID and name are required" },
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

    // Check if game is full
    if (game.players.length >= 9) {
      return NextResponse.json(
        { success: false, error: "Game is full (9/9 players)" },
        { status: 400 }
      );
    }

    // Check if game is still joinable
    if (game.status !== "upcoming") {
      return NextResponse.json(
        { success: false, error: "Cannot join a game that has already started" },
        { status: 400 }
      );
    }

    // Check if user is already in the game
    if (game.players.some((p) => p.userId === userId)) {
      return NextResponse.json(
        { success: false, error: "You are already in this game" },
        { status: 400 }
      );
    }

    // Add player to game
    game.players.push({
      userId,
      name,
      phoneNumber: phoneNumber || "",
    });

    await updateGame(game);

    return NextResponse.json({ success: true, game });
  } catch (error) {
    console.error("Error joining game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to join game" },
      { status: 500 }
    );
  }
}
