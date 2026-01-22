// ============================================
// Chip Chip - Signup API Route
// ============================================
// POST: Create a new user account

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { createUser, getUserByPhone, seedDemoData } from "@/lib/kv";
import { User } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    // Seed demo data if not already seeded
    await seedDemoData();

    const body = await request.json();
    const { name, phoneNumber, campus } = body;

    // Validate required fields
    if (!name || !phoneNumber) {
      return NextResponse.json(
        { success: false, error: "Name and phone number are required" },
        { status: 400 }
      );
    }

    // Clean phone number
    const cleanPhone = phoneNumber.replace(/\D/g, "");

    // Check if user already exists
    const existingUser = await getUserByPhone(cleanPhone);
    if (existingUser) {
      return NextResponse.json(
        { success: false, error: "A user with this phone number already exists" },
        { status: 409 }
      );
    }

    // Create new user
    const newUser: User = {
      id: uuidv4(),
      name: name.trim(),
      phoneNumber: cleanPhone,
      campus: campus || "Duke",
      createdAt: new Date().toISOString(),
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
