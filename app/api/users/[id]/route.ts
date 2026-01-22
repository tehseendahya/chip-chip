// ============================================
// Chip Chip - User API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { getUserById, getUserGameHistory, seedDemoData } from "@/lib/kv";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await seedDemoData();

    const { id } = await params;
    const user = await getUserById(id);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Get game history
    const gameHistory = await getUserGameHistory(id);

    // Return user without sensitive data
    const publicUser = {
      id: user.id,
      name: user.name,
      campus: user.campus,
      createdAt: user.createdAt,
      totalGamesPlayed: user.totalGamesPlayed || 0,
      totalBuyIns: user.totalBuyIns || 0,
      totalWinnings: user.totalWinnings || 0,
    };

    return NextResponse.json({ 
      success: true, 
      user: publicUser,
      gameHistory,
    });
  } catch (error) {
    console.error("Error fetching user:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
