"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import DecisionLog from "@/components/DecisionLog";
import { useAppStore } from "@/lib/store/appStore";

interface Decision {
  id: string;
  timestamp: string;
  decisionType: string;
  inputData: string;
  agentReasoning: string;
  confidenceScore: number;
  decision: string;
  outcomeTracked: boolean;
  outcomePositive?: boolean | null;
  outcomeNotes?: string | null;
}

export default function HistoryPage() {
  const router = useRouter();
  const { userId, setUser } = useAppStore();
  const [decisions, setDecisions] = useState<Decision[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) {
      const storedId = localStorage.getItem("userId");
      const storedName = localStorage.getItem("userName");
      if (storedId && storedName) {
        setUser(storedId, storedName);
      } else {
        router.push("/");
        return;
      }
    }
  }, [userId, setUser, router]);

  useEffect(() => {
    if (!userId) return;

    const fetchDecisions = async () => {
      try {
        const res = await fetch(`/api/decisions?userId=${userId}&limit=50`);
        const data = await res.json();
        if (Array.isArray(data)) {
          setDecisions(data);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchDecisions();
  }, [userId]);

  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => router.push("/dashboard")} className="p-1 hover:bg-zinc-800 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-zinc-400" />
          </button>
          <span className="font-semibold text-zinc-200 text-sm">Decision History</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <h1 className="text-xl font-bold text-zinc-100">AI Decision Log</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Full transparency into every decision the coach makes, with reasoning and confidence scores.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <DecisionLog decisions={decisions} />
        )}
      </div>
    </div>
  );
}
