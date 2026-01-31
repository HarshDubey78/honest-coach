"use client";

import { useState } from "react";
import {
  Activity,
  Brain,
  Dumbbell,
  MessageSquare,
  ChevronDown,
  ChevronUp,
  Download,
} from "lucide-react";
import Badge from "./ui/Badge";
import Progress from "./ui/Progress";
import { timeAgo } from "@/lib/utils/formatting";

interface DecisionEntry {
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

interface DecisionLogProps {
  decisions: DecisionEntry[];
  onExport?: () => void;
}

const typeConfig: Record<
  string,
  { icon: typeof Activity; label: string; color: "info" | "success" | "warning" | "danger" }
> = {
  READINESS_CALC: { icon: Activity, label: "Readiness", color: "info" },
  WORKOUT_GEN: { icon: Dumbbell, label: "Workout", color: "success" },
  NEGOTIATION: { icon: MessageSquare, label: "Negotiation", color: "warning" },
  PATTERN_DETECT: { icon: Brain, label: "Pattern", color: "danger" },
};

export default function DecisionLog({ decisions, onExport }: DecisionLogProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const filtered =
    filter === "all" ? decisions : decisions.filter((d) => d.decisionType === filter);

  const handleExport = () => {
    if (onExport) return onExport();
    const blob = new Blob([JSON.stringify(decisions, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "decision-log.json";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex gap-2 flex-wrap">
          {["all", "READINESS_CALC", "WORKOUT_GEN", "NEGOTIATION"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 text-xs rounded-full border transition-colors ${
                filter === f
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600"
              }`}
            >
              {f === "all" ? "All" : typeConfig[f]?.label || f}
            </button>
          ))}
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 bg-zinc-800 rounded-lg border border-zinc-700 hover:border-zinc-600 transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Export JSON
        </button>
      </div>

      {/* Timeline */}
      <div className="space-y-2">
        {filtered.length === 0 && (
          <p className="text-sm text-zinc-500 text-center py-8">
            No decisions logged yet. Complete a check-in to see AI reasoning.
          </p>
        )}
        {filtered.map((d) => {
          const config = typeConfig[d.decisionType] || typeConfig.READINESS_CALC;
          const Icon = config.icon;
          const isExpanded = expandedId === d.id;

          return (
            <div
              key={d.id}
              className="bg-zinc-900 border border-zinc-800 rounded-xl overflow-hidden"
            >
              <button
                onClick={() => setExpandedId(isExpanded ? null : d.id)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-zinc-800/50 transition-colors"
              >
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center bg-${config.color === "info" ? "blue" : config.color === "success" ? "emerald" : config.color === "warning" ? "yellow" : "red"}-500/10`}
                >
                  <Icon className="w-4 h-4 text-zinc-400" />
                </div>
                <div className="flex-1 text-left">
                  <div className="flex items-center gap-2">
                    <Badge variant={config.color} size="sm">
                      {config.label}
                    </Badge>
                    <span className="text-xs text-zinc-500">
                      {timeAgo(d.timestamp)}
                    </span>
                  </div>
                  <p className="text-sm text-zinc-200 mt-0.5 truncate">
                    {d.decision}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-zinc-500">Confidence</p>
                    <p className="text-sm font-medium text-zinc-300">
                      {Math.round(d.confidenceScore * 100)}%
                    </p>
                  </div>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 text-zinc-500" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-zinc-500" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 border-t border-zinc-800 pt-3">
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                      Agent Reasoning
                    </h4>
                    <p className="text-sm text-zinc-300 leading-relaxed">
                      {d.agentReasoning}
                    </p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                      Confidence
                    </h4>
                    <div className="flex items-center gap-3">
                      <Progress
                        value={d.confidenceScore * 100}
                        color={d.confidenceScore > 0.7 ? "emerald" : d.confidenceScore > 0.4 ? "yellow" : "red"}
                        size="sm"
                        className="flex-1"
                      />
                      <span className="text-sm text-zinc-400">
                        {Math.round(d.confidenceScore * 100)}%
                      </span>
                    </div>
                  </div>
                  {d.outcomeTracked && (
                    <div>
                      <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-1">
                        Outcome
                      </h4>
                      <Badge variant={d.outcomePositive ? "success" : "danger"}>
                        {d.outcomePositive ? "Positive" : "Negative"}
                      </Badge>
                      {d.outcomeNotes && (
                        <p className="text-xs text-zinc-400 mt-1">{d.outcomeNotes}</p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
