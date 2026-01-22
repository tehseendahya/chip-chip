// ============================================
// Chip Chip - Games API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getAllGames, getGamesByCampus, createGame, seedDemoData } from "@/lib/kv";
import { Game } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    await seedDemoData();

    const { searchParams } = new URL(request.url);
    const campus = searchParams.get("campus");

    let games: Game[];

    if (campus) {
      games = await getGamesByCampus(campus);
    } else {
      games = await getAllGames();
    }

    return NextResponse.json({ success: true, games });
  } catch (error) {
    console.error("Error fetching games:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch games" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await seedDemoData();

    const body = await request.json();
    const {
      location,
      startTime,
      stakesCategory,
      skillLevel,
      campus,
      hostId,
      hostName,
      hostPhone,
      isVerified,
    } = body;

    if (!location || !startTime || !hostId || !hostName) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const newGame: Game = {
      id: uuidv4(),
      hostId,
      hostName,
      campus: campus || "Duke",
      location: location.trim(),
      startTime,
      stakesCategory: stakesCategory || "low",
      skillLevel: skillLevel || "casual",
      maxPlayers: 9,
      players: [
        {
          userId: hostId,
          name: hostName,
          phoneNumber: hostPhone || "",
        },
      ],
      status: "upcoming",
      createdAt: new Date().toISOString(),
      isVerified: isVerified ?? true,
    };

    await createGame(newGame);

    return NextResponse.json({ success: true, game: newGame });
  } catch (error) {
    console.error("Error creating game:", error);
    return NextResponse.json(
      { success: false, error: "Failed to create game" },
      { status: 500 }
    );
  }
}
