"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import MetricsDashboard from "@/components/MetricsDashboard";
import PatternInsight from "@/components/PatternInsight";
import DecisionReplay from "@/components/DecisionReplay";
import SafetyDisclaimer from "@/components/SafetyDisclaimer";
import { useAppStore } from "@/lib/store/appStore";

interface PatternData {
  id: string;
  patternType: string;
  description: string;
  suggestion: string;
  evidence: string;
}

interface DecisionStep {
  agent: string;
  icon: "brain" | "dumbbell" | "message";
  label: string;
  input: string;
  reasoning: string;
  output: string;
  confidence: number;
}

interface MetricsData {
  readinessTrend: Array<{ date: string; score: number }>;
  recommendationDist: Array<{ name: string; value: number }>;
  completionRate: number;
  totalWorkouts: number;
  totalCheckIns: number;
  avgReadiness: number;
  negotiationRate: number;
  avgConfidence: number;
  followedAdviceReadiness: number;
  ignoredAdviceReadiness: number;
  patterns: PatternData[];
  decisionReplaySteps: DecisionStep[];
}

const defaultMetrics: MetricsData = {
  readinessTrend: [],
  recommendationDist: [],
  completionRate: 0,
  totalWorkouts: 0,
  totalCheckIns: 0,
  avgReadiness: 0,
  negotiationRate: 0,
  avgConfidence: 0,
  followedAdviceReadiness: 0,
  ignoredAdviceReadiness: 0,
  patterns: [],
  decisionReplaySteps: [],
};

export default function InsightsPage() {
  const router = useRouter();
  const { userId, setUser } = useAppStore();
  const [metrics, setMetrics] = useState<MetricsData>(defaultMetrics);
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

    const fetchMetrics = async () => {
      try {
        const res = await fetch(`/api/metrics?userId=${userId}`);
        const data = await res.json();
        setMetrics(data);
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, [userId]);

  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => router.push("/dashboard")} className="p-1 hover:bg-zinc-800 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-zinc-400" />
          </button>
          <span className="font-semibold text-zinc-200 text-sm">Insights & Observability</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">
        <div>
          <h1 className="text-xl font-bold text-zinc-100">Coach Insights</h1>
          <p className="text-sm text-zinc-400 mt-1">
            Metrics, patterns, and full AI decision transparency
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <>
            <MetricsDashboard data={metrics} />

            {metrics.decisionReplaySteps.length > 0 && (
              <DecisionReplay steps={metrics.decisionReplaySteps} />
            )}

            <div>
              <h2 className="text-sm font-semibold text-zinc-300 mb-3">Detected Patterns</h2>
              <PatternInsight
                patterns={metrics.patterns.map((p) => ({
                  id: p.id,
                  patternType: p.patternType,
                  description: p.description,
                  suggestion: p.suggestion,
                  acknowledged: false,
                  detectedAt: "",
                }))}
              />
            </div>
          </>
        )}

        <SafetyDisclaimer />
      </div>
    </div>
  );
}
