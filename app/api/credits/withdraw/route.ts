// ============================================
// Chip Chip - Withdraw Credits API
// ============================================

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { updateUserCredits, addTransaction, getUserById } from "@/lib/kv";
import { CreditTransaction } from "@/lib/types";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, amount, fee } = body;

    if (!userId || amount === undefined || fee === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const numAmount = parseFloat(amount);
    const numFee = parseFloat(fee);
    
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json(
        { success: false, error: "Invalid amount" },
        { status: 400 }
      );
    }

    // Verify user exists and has sufficient balance
    const user = await getUserById(userId);
    if (!user) {
      return NextResponse.json(
        { success: false, error: "User not found" },
        { status: 404 }
      );
    }

    const totalDeduction = numAmount + numFee;
    if ((user.creditBalance || 0) < totalDeduction) {
      return NextResponse.json(
        { success: false, error: "Insufficient balance" },
        { status: 400 }
      );
    }

    // Create transaction record
    const transaction: CreditTransaction = {
      id: uuidv4(),
      userId,
      type: "withdrawal",
      amount: numAmount,
      fee: numFee,
      timestamp: new Date().toISOString(),
      status: "completed",
    };

    // Deduct credits (amount + fee)
    await updateUserCredits(userId, -totalDeduction);
    
    // Record transaction
    await addTransaction(transaction);

    return NextResponse.json({ success: true, transaction });
  } catch (error) {
    console.error("Withdrawal error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
