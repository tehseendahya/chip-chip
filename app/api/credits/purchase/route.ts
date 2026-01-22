// ============================================
// Chip Chip - Purchase Credits API
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { updateUserCredits, addTransaction, getUserById } from "@/lib/kv";
import { CreditTransaction } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, amount, paymentMethod } = body;

    if (!userId || !amount || !paymentMethod) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid amount" },
        { status: 400 }
      );
    }

    // Verify user exists
    const user = await getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    // Create transaction record
    const transaction: CreditTransaction = {
      id: uuidv4(),
      userId,
      type: "purchase",
      amount: numAmount,
      paymentMethod,
      timestamp: new Date().toISOString(),
      status: "completed",
    };

    // Update user credits
    await updateUserCredits(userId, numAmount);
    
    // Record transaction
    await addTransaction(transaction);

    return NextResponse.json({ success: true, transaction });
  } catch (error) {
    console.error("Purchase error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
