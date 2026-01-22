// ============================================
// Chip Chip - Game Ledger API Route
// ============================================
// GET: Fetch ledger for a game
// POST: Record buy-in or cash-out

import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { getLedger, updateLedger, getGameById } from "@/lib/kv";
import { GameLedger, LedgerEvent } from "@/lib/types";

// GET: Fetch ledger
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    
    // Check if game exists
    const game = await getGameById(id);
    if (!game) {
      return NextResponse.json(
        { success: false, error: "Game not found" },
        { status: 404 }
      );
    }

    let ledger = await getLedger(id);

    // Initialize ledger if it doesn't exist
    if (!ledger) {
      ledger = {
        gameId: id,
        buyIns: [],
        cashOuts: [],
        events: [],
        isActive: false,
      };
      await updateLedger(ledger);
    }

    return NextResponse.json({ success: true, ledger });
  } catch (error) {
    console.error("Error fetching ledger:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch ledger" },
      { status: 500 }
    );
  }
}

// POST: Record transaction
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const { action, userId, name, amount } = body;

    // Validate required fields
    if (!action || !userId || !name || amount === undefined) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Validate amount
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 0) {
      return NextResponse.json(
        { success: false, error: "Invalid amount" },
        { status: 400 }
      );
    }

    // Check if game exists
    const game = await getGameById(id);
    if (!game) {
      return NextResponse.json(
        { success: false, error: "Game not found" },
        { status: 404 }
      );
    }

    // Get or initialize ledger
    let ledger = await getLedger(id);
    if (!ledger) {
      ledger = {
        gameId: id,
        buyIns: [],
        cashOuts: [],
        events: [],
        isActive: true,
        startedAt: new Date().toISOString(),
      };
    }

    const timestamp = new Date().toISOString();

    // Create event for audit trail
    const event: LedgerEvent = {
      id: uuidv4(),
      type: action as LedgerEvent["type"],
      userId,
      userName: name,
      amount: numAmount,
      timestamp,
    };

    // Handle different actions
    switch (action) {
      case "buy_in":
      case "rebuy":
        ledger.buyIns.push({
          userId,
          name,
          amount: numAmount,
          timestamp,
        });
        ledger.isActive = true;
        if (!ledger.startedAt) {
          ledger.startedAt = timestamp;
        }
        break;

      case "cash_out":
        // Replace existing cash-out or add new one
        const existingCashOutIndex = ledger.cashOuts.findIndex(
          (c) => c.userId === userId
        );
        const cashOutEntry = {
          userId,
          name,
          amount: numAmount,
          timestamp,
        };

        if (existingCashOutIndex !== -1) {
          ledger.cashOuts[existingCashOutIndex] = cashOutEntry;
        } else {
          ledger.cashOuts.push(cashOutEntry);
        }
        break;

      default:
        return NextResponse.json(
          { success: false, error: "Invalid action" },
          { status: 400 }
        );
    }

    // Add event to history
    ledger.events.push(event);

    // Save updated ledger
    await updateLedger(ledger);

    return NextResponse.json({ success: true, ledger });
  } catch (error) {
    console.error("Error updating ledger:", error);
    return NextResponse.json(
      { success: false, error: "Failed to update ledger" },
      { status: 500 }
    );
  }
}
