// ============================================
// Chip Chip - Signup API Route
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { createUser, getUserByPhone, seedDemoData } from "@/lib/kv";
import { User } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    await seedDemoData();

    const body = await request.json();
    const { name, phoneNumber, campus } = body;

    if (!name || !phoneNumber) {
      return NextResponse.json(
        { success: false, error: "Name and phone number are required" },
        { status: 400 }
      );
    }

    const cleanPhone = phoneNumber.replace(/\D/g, "");

    const existingUser = await getUserByPhone(cleanPhone);
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "A user with this phone number already exists" },
        { status: 409 }
      );
    }

    const newUser: User = {
      id: uuidv4(),
      name: name.trim(),
      phoneNumber: cleanPhone,
      campus: campus || "Duke",
      createdAt: new Date().toISOString(),
      creditBalance: 0,
      totalGamesPlayed: 0,
      totalBuyIns: 0,
      totalWinnings: 0,
    };

    await createUser(newUser);

    return NextResponse.json({ success: true, user: newUser });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
