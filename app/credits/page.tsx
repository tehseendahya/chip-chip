"use client";

// ============================================
// Chip Chip - Credits Store
// ============================================

import React, { useState, useEffect } from "react";
import { useAuth } from "@/components/AuthProvider";
import { AuthModal } from "@/components/AuthModal";
import { CreditTransaction } from "@/lib/types";
import { formatCurrency } from "@/lib/utils";

const QUICK_AMOUNTS = [10, 25, 50, 100, 250];

export default function CreditsPage() {
  const { user, isAuthenticated } = useAuth();
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [activeTab, setActiveTab] = useState<"buy" | "withdraw" | "history">("buy");
  const [amount, setAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [selectedPayment, setSelectedPayment] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactions, setTransactions] = useState<CreditTransaction[]>([]);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Fetch transactions
  useEffect(() => {
    if (user) {
      fetchTransactions();
    }
  }, [user]);

  const fetchTransactions = async () => {
    try {
      const response = await fetch(`/api/credits/transactions?userId=${user?.id}`);
      const data = await response.json();
      if (data.success) {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error("Error fetching transactions:", error);
    }
  };

  // Calculate withdrawal fee (2% min $0.50)
  const calculateWithdrawalFee = (amt: number) => {
    const fee = amt * 0.02;
    return Math.max(fee, 0.50);
  };

  const handleBuyCredits = async () => {
    if (!amount || !selectedPayment) return;
    
    setIsProcessing(true);
    setMessage(null);

    try {
      const response = await fetch("/api/credits/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          amount: parseFloat(amount),
          paymentMethod: selectedPayment,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: `Successfully added $${amount} to your account!` });
        setAmount("");
        setSelectedPayment("");
        fetchTransactions();
        // Refresh user data
        window.location.reload();
      } else {
        setMessage({ type: "error", text: data.error || "Transaction failed" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Transaction failed. Please try again." });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount) return;
    
    const amt = parseFloat(withdrawAmount);
    const fee = calculateWithdrawalFee(amt);
    const total = amt + fee;

    if (total > (user?.creditBalance || 0)) {
      setMessage({ type: "error", text: "Insufficient balance for this withdrawal" });
      return;
    }

    setIsProcessing(true);
    setMessage(null);

    try {
      const response = await fetch("/api/credits/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user?.id,
          amount: amt,
          fee: fee,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessage({ type: "success", text: `Withdrawal of $${amt.toFixed(2)} initiated!` });
        setWithdrawAmount("");
        fetchTransactions();
        window.location.reload();
      } else {
        setMessage({ type: "error", text: data.error || "Withdrawal failed" });
      }
    } catch (error) {
      setMessage({ type: "error", text: "Withdrawal failed. Please try again." });
    } finally {
      setIsProcessing(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="empty-state">
          <div className="empty-state-icon">💳</div>
          <h3 className="empty-state-title">Sign in to manage credits</h3>
          <p className="empty-state-description mb-4">
            Access your wallet to buy and withdraw credits.
          </p>
          <button
            onClick={() => setShowAuthModal(true)}
            className="bg-chip-moss hover:bg-chip-forest text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Sign In
          </button>
        </div>
        <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-chip-bark">Credits</h1>
        <p className="text-chip-bark/60 mt-1">Manage your Chip Chip wallet</p>
      </div>

      {/* Balance Card */}
      <div className="bg-gradient-to-br from-chip-forest to-chip-moss rounded-2xl p-6 mb-8 text-white">
        <p className="text-chip-cream/70 text-sm">Available Balance</p>
        <p className="text-4xl font-bold mt-1">${(user?.creditBalance || 0).toFixed(2)}</p>
        <div className="flex gap-4 mt-4">
          <button
            onClick={() => setActiveTab("buy")}
            className="bg-white/20 hover:bg-white/30 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            + Add Credits
          </button>
          <button
            onClick={() => setActiveTab("withdraw")}
            className="bg-white/10 hover:bg-white/20 px-4 py-2 rounded-lg text-sm font-medium transition-colors"
          >
            Withdraw
          </button>
        </div>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`mb-6 px-4 py-3 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-700"
              : "bg-red-50 text-red-700"
          }`}
        >
          {message.text}
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        {[
          { id: "buy", label: "Buy Credits" },
          { id: "withdraw", label: "Withdraw" },
          { id: "history", label: "History" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? "bg-chip-moss text-white"
                : "bg-chip-sand/30 text-chip-bark/70 hover:bg-chip-sand/50"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Buy Credits Tab */}
      {activeTab === "buy" && (
        <div className="bg-white rounded-xl border border-chip-sand/50 p-6">
          <h2 className="font-semibold text-chip-bark mb-4">Add Credits to Your Account</h2>
          
          {/* Quick Amounts */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-chip-bark/70 mb-2">
              Select Amount
            </label>
            <div className="flex flex-wrap gap-2">
              {QUICK_AMOUNTS.map((amt) => (
                <button
                  key={amt}
                  onClick={() => setAmount(amt.toString())}
                  className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                    amount === amt.toString()
                      ? "border-chip-moss bg-chip-moss/10 text-chip-moss"
                      : "border-chip-sand hover:border-chip-moss/50"
                  }`}
                >
                  ${amt}
                </button>
              ))}
            </div>
          </div>

          {/* Custom Amount */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-chip-bark/70 mb-2">
              Or Enter Custom Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-chip-bark/50">$</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                min="1"
                step="0.01"
                className="w-full pl-8 pr-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
              />
            </div>
            <p className="text-xs text-chip-bark/50 mt-1">1 credit = $1.00 USD</p>
          </div>

          {/* Payment Methods */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-chip-bark/70 mb-3">
              Payment Method
            </label>
            <div className="grid grid-cols-3 gap-3">
              {/* Apple Pay */}
              <button
                onClick={() => setSelectedPayment("apple_pay")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedPayment === "apple_pay"
                    ? "border-chip-moss bg-chip-moss/5"
                    : "border-chip-sand/50 hover:border-chip-moss/30"
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
                  </svg>
                  <span className="text-xs font-medium text-chip-bark">Apple Pay</span>
                </div>
              </button>

              {/* PayPal */}
              <button
                onClick={() => setSelectedPayment("paypal")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedPayment === "paypal"
                    ? "border-chip-moss bg-chip-moss/5"
                    : "border-chip-sand/50 hover:border-chip-moss/30"
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#003087">
                    <path d="M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944 3.72a.77.77 0 0 1 .757-.629h6.316c2.1 0 3.553.592 4.32 1.756.362.55.576 1.156.637 1.8.064.68-.012 1.46-.227 2.327l-.007.03v.024c-.503 2.478-1.983 4.19-4.398 5.092-.732.273-1.54.444-2.398.511l-.323.023H7.58a.767.767 0 0 0-.756.628l-.9 5.487a.64.64 0 0 1-.632.538l-.216.03z"/>
                    <path d="M19.535 7.956c-.503 2.618-2.07 4.387-4.652 5.291-.732.273-1.54.444-2.398.511l-.323.023h-1.92a.767.767 0 0 0-.756.628l-1.2 7.317a.534.534 0 0 0 .527.612h3.54a.67.67 0 0 0 .662-.55l.687-4.357a.767.767 0 0 1 .756-.628h.48c3.062 0 5.456-1.243 6.16-4.84.297-1.514.14-2.778-.563-3.685a3.33 3.33 0 0 0-1-.522z" fill="#0070E0"/>
                  </svg>
                  <span className="text-xs font-medium text-chip-bark">PayPal</span>
                </div>
              </button>

              {/* Venmo */}
              <button
                onClick={() => setSelectedPayment("venmo")}
                className={`p-4 rounded-xl border-2 transition-all ${
                  selectedPayment === "venmo"
                    ? "border-chip-moss bg-chip-moss/5"
                    : "border-chip-sand/50 hover:border-chip-moss/30"
                }`}
              >
                <div className="flex flex-col items-center gap-2">
                  <svg className="w-10 h-10" viewBox="0 0 24 24" fill="#3D95CE">
                    <path d="M19.616 3.47c.542.916.787 1.86.787 3.052 0 3.798-3.243 8.73-5.875 12.198H7.39L4.384 3.79l6.023-.575 1.675 13.44c1.557-2.535 3.482-6.517 3.482-9.235 0-1.131-.192-1.903-.481-2.533l4.533-1.417z"/>
                  </svg>
                  <span className="text-xs font-medium text-chip-bark">Venmo</span>
                </div>
              </button>
            </div>
          </div>

          {/* Summary */}
          {amount && selectedPayment && (
            <div className="bg-chip-sand/20 rounded-lg p-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-chip-bark/70">Amount</span>
                <span className="font-medium text-chip-bark">${parseFloat(amount).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-chip-bark/70">Processing Fee</span>
                <span className="font-medium text-chip-bark">$0.00</span>
              </div>
              <div className="border-t border-chip-sand/50 mt-3 pt-3 flex justify-between">
                <span className="font-medium text-chip-bark">Total</span>
                <span className="font-bold text-chip-bark">${parseFloat(amount).toFixed(2)}</span>
              </div>
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleBuyCredits}
            disabled={!amount || !selectedPayment || isProcessing}
            className="w-full bg-chip-moss hover:bg-chip-forest text-white font-medium py-3.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? "Processing..." : "Add Credits"}
          </button>
        </div>
      )}

      {/* Withdraw Tab */}
      {activeTab === "withdraw" && (
        <div className="bg-white rounded-xl border border-chip-sand/50 p-6">
          <h2 className="font-semibold text-chip-bark mb-4">Withdraw Credits</h2>
          
          <div className="mb-6">
            <label className="block text-sm font-medium text-chip-bark/70 mb-2">
              Withdrawal Amount
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-chip-bark/50">$</span>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="0.00"
                min="1"
                max={user?.creditBalance || 0}
                step="0.01"
                className="w-full pl-8 pr-4 py-3 rounded-lg border border-chip-sand bg-white text-chip-bark focus:outline-none focus:ring-2 focus:ring-chip-moss"
              />
            </div>
            <p className="text-xs text-chip-bark/50 mt-1">
              Available: ${(user?.creditBalance || 0).toFixed(2)}
            </p>
          </div>

          {/* Fee Calculation */}
          {withdrawAmount && parseFloat(withdrawAmount) > 0 && (
            <div className="bg-chip-sand/20 rounded-lg p-4 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-chip-bark/70">Withdrawal Amount</span>
                <span className="font-medium text-chip-bark">
                  ${parseFloat(withdrawAmount).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm mt-2">
                <span className="text-chip-bark/70">Processing Fee (2%, min $0.50)</span>
                <span className="font-medium text-red-600">
                  -${calculateWithdrawalFee(parseFloat(withdrawAmount)).toFixed(2)}
                </span>
              </div>
              <div className="border-t border-chip-sand/50 mt-3 pt-3 flex justify-between">
                <span className="font-medium text-chip-bark">You&apos;ll Receive</span>
                <span className="font-bold text-chip-bark">
                  ${(parseFloat(withdrawAmount) - calculateWithdrawalFee(parseFloat(withdrawAmount))).toFixed(2)}
                </span>
              </div>
            </div>
          )}

          <button
            onClick={handleWithdraw}
            disabled={!withdrawAmount || parseFloat(withdrawAmount) <= 0 || isProcessing}
            className="w-full bg-chip-ember hover:bg-chip-rust text-white font-medium py-3.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isProcessing ? "Processing..." : "Withdraw"}
          </button>

          <p className="text-xs text-chip-bark/50 mt-4 text-center">
            Withdrawals are processed within 1-3 business days.
          </p>
        </div>
      )}

      {/* History Tab */}
      {activeTab === "history" && (
        <div className="bg-white rounded-xl border border-chip-sand/50 p-6">
          <h2 className="font-semibold text-chip-bark mb-4">Transaction History</h2>
          
          {transactions.length === 0 ? (
            <p className="text-chip-bark/60 text-center py-8">No transactions yet.</p>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div
                  key={tx.id}
                  className="flex items-center justify-between py-3 border-b border-chip-sand/30 last:border-0"
                >
                  <div>
                    <p className="font-medium text-chip-bark">
                      {tx.type === "purchase" && "Credits Added"}
                      {tx.type === "withdrawal" && "Withdrawal"}
                      {tx.type === "game_buy_in" && "Game Buy-In"}
                      {tx.type === "game_cash_out" && "Game Cash-Out"}
                    </p>
                    <p className="text-xs text-chip-bark/50">
                      {new Date(tx.timestamp).toLocaleDateString()} at{" "}
                      {new Date(tx.timestamp).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`font-semibold ${
                        tx.type === "purchase" || tx.type === "game_cash_out"
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {tx.type === "purchase" || tx.type === "game_cash_out" ? "+" : "-"}
                      ${tx.amount.toFixed(2)}
                    </p>
                    {tx.fee && tx.fee > 0 && (
                      <p className="text-xs text-chip-bark/50">Fee: ${tx.fee.toFixed(2)}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  );
}
