// ============================================
// Chip Chip - Single Game API Route
// ============================================
// GET: Fetch a single game by ID
// DELETE: Delete a game (host only)

import { NextRequest, NextResponse } from "next/server";
import { getGameById, deleteGame, seedDemoData } from "@/lib/kv";

// GET: Fetch single game
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Seed demo data if not already seeded
    await seedDemoData();

    const { id } = await params;
    const game = await getGameById(id);

    if (!game) {
      return NextResponse.json(
        { success: false, error: "Game not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, game });
  } catch (error) {
    console.error("Error fetching game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch game" },
      { status: 500 }
    );
  }
}

// DELETE: Delete game
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const game = await getGameById(id);

    if (!game) {
      return NextResponse.json(
        { success: false, error: "Game not found" },
        { status: 404 }
      );
    }

    await deleteGame(id);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to delete game" },
      { status: 500 }
    );
  }
}
