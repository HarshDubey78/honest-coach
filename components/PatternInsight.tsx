"use client";

import { AlertTriangle, TrendingUp, Moon, Zap } from "lucide-react";
import Card from "./ui/Card";

interface Pattern {
  id: string;
  patternType: string;
  description: string;
  suggestion: string;
  acknowledged: boolean;
  detectedAt: string;
}

interface PatternInsightProps {
  patterns: Pattern[];
  onAcknowledge?: (id: string) => void;
}

const patternIcons: Record<string, typeof AlertTriangle> = {
  SKIP_REST: AlertTriangle,
  OVERTRAIN: Zap,
  SLEEP_IMPACT: Moon,
  IMPROVEMENT: TrendingUp,
};

const patternColors: Record<string, string> = {
  SKIP_REST: "text-yellow-400",
  OVERTRAIN: "text-red-400",
  SLEEP_IMPACT: "text-blue-400",
  IMPROVEMENT: "text-emerald-400",
};

export default function PatternInsight({ patterns, onAcknowledge }: PatternInsightProps) {
  if (patterns.length === 0) {
    return (
      <Card variant="glass" padding="md">
        <p className="text-sm text-zinc-500 text-center py-4">
          No patterns detected yet. Keep logging check-ins and workouts.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {patterns.map((p) => {
        const Icon = patternIcons[p.patternType] || AlertTriangle;
        const color = patternColors[p.patternType] || "text-zinc-400";

        return (
          <Card key={p.id} variant="glass" padding="md">
            <div className="flex gap-3">
              <div className={`flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <p className="text-sm text-zinc-200 font-medium">{p.description}</p>
                <p className="text-xs text-zinc-400 mt-1">{p.suggestion}</p>
                {!p.acknowledged && onAcknowledge && (
                  <button
                    onClick={() => onAcknowledge(p.id)}
                    className="mt-2 text-xs text-emerald-400 hover:text-emerald-300 transition-colors"
                  >
                    Got it, thanks
                  </button>
                )}
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
