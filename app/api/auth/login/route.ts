// ============================================
// Chip Chip - Login API Route
// ============================================
// POST: Login with phone number (mocked, no SMS)

import { NextRequest, NextResponse } from "next/server";
import { getUserByPhone, seedDemoData } from "@/lib/kv";

export async function POST(request: NextRequest) {
  try {
    // Seed demo data if not already seeded
    await seedDemoData();

    const body = await request.json();
    const { phoneNumber } = body;

    if (!phoneNumber) {
      return NextResponse.json(
        { success: false, error: "Phone number is required" },
        { status: 400 }
      );
    }

    // Clean phone number (remove non-digits)
    const cleanPhone = phoneNumber.replace(/\D/g, "");

    // Look up user by phone
    const user = await getUserByPhone(cleanPhone);

    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}




