"use client";

import { useState } from "react";
import { X, MessageSquare, ArrowRight } from "lucide-react";
import Button from "./ui/Button";
import CoachMessage from "./CoachMessage";

interface NegotiationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  recommendation: string;
  readinessScore: number;
  checkInId: string;
  onAcceptCompromise: (workout: unknown) => void;
  onKeepOriginal: () => void;
}

export default function NegotiationDialog({
  isOpen,
  onClose,
  recommendation,
  readinessScore,
  checkInId,
  onAcceptCompromise,
  onKeepOriginal,
}: NegotiationDialogProps) {
  const [userRequest, setUserRequest] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [coachResponse, setCoachResponse] = useState<string | null>(null);
  const [compromiseWorkout, setCompromiseWorkout] = useState<unknown>(null);
  const [tradeoffWarning, setTradeoffWarning] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!userRequest.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch("/api/negotiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkInId, userRequest }),
      });
      const data = await res.json();
      setCoachResponse(data.coachResponse);
      setCompromiseWorkout(data.compromiseWorkout);
      setTradeoffWarning(data.tradeoffWarning);
    } catch {
      setCoachResponse(
        "Something went wrong with the negotiation. Let's stick with the original plan for safety."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between p-5 border-b border-zinc-800">
          <div>
            <h3 className="font-bold text-zinc-100">Talk to Your Coach</h3>
            <p className="text-xs text-zinc-500 mt-0.5">
              Current recommendation: {recommendation} (Score: {readinessScore}/100)
            </p>
          </div>
          <button onClick={onClose} className="p-1 hover:bg-zinc-800 rounded-lg transition-colors">
            <X className="w-5 h-5 text-zinc-400" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!coachResponse ? (
            <>
              <p className="text-sm text-zinc-300">
                Want to train differently today? Tell the coach what you&apos;re thinking.
              </p>
              <div className="flex gap-2">
                <div className="flex-1 relative">
                  <MessageSquare className="absolute left-3 top-3 w-4 h-4 text-zinc-500" />
                  <input
                    type="text"
                    value={userRequest}
                    onChange={(e) => setUserRequest(e.target.value)}
                    placeholder="e.g., I want to lift heavy today..."
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                    onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                  />
                </div>
                <Button onClick={handleSubmit} loading={isLoading} size="md">
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {["I want to train harder", "I have a gym partner today", "I feel better than the data shows"].map(
                  (suggestion) => (
                    <button
                      key={suggestion}
                      onClick={() => {
                        setUserRequest(suggestion);
                      }}
                      className="px-3 py-1.5 text-xs bg-zinc-800 border border-zinc-700 rounded-full text-zinc-400 hover:text-zinc-200 hover:border-zinc-600 transition-colors"
                    >
                      {suggestion}
                    </button>
                  )
                )}
              </div>
            </>
          ) : (
            <>
              <CoachMessage message={coachResponse} animate={true} />
              {tradeoffWarning && (
                <div className="bg-yellow-500/5 border border-yellow-500/20 rounded-xl p-3">
                  <p className="text-xs text-yellow-400">
                    <strong>Tradeoff:</strong> {tradeoffWarning}
                  </p>
                </div>
              )}
              <div className="flex flex-col gap-2 pt-2">
                <Button
                  variant="primary"
                  onClick={() => onAcceptCompromise(compromiseWorkout)}
                  className="w-full"
                >
                  Accept Compromise
                </Button>
                <Button variant="secondary" onClick={onKeepOriginal} className="w-full">
                  Keep Original Plan
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setCoachResponse(null);
                    setUserRequest("");
                  }}
                  className="w-full"
                >
                  Try Again
                </Button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
