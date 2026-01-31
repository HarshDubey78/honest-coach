"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown, ChevronUp, Brain, Dumbbell, MessageSquare } from "lucide-react";
import Card from "./ui/Card";

interface DecisionStep {
  agent: string;
  icon: "brain" | "dumbbell" | "message";
  label: string;
  input: string;
  reasoning: string;
  output: string;
  confidence: number;
}

interface DecisionReplayProps {
  steps: DecisionStep[];
}

const iconMap = {
  brain: Brain,
  dumbbell: Dumbbell,
  message: MessageSquare,
};

const agentColors: Record<string, string> = {
  "Recovery Agent": "#3b82f6",
  "Planner Agent": "#eab308",
  "Coach Agent": "#22c55e",
};

export default function DecisionReplay({ steps }: DecisionReplayProps) {
  const [expandedStep, setExpandedStep] = useState<number | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [visibleSteps, setVisibleSteps] = useState(steps.length);

  const playReplay = () => {
    setIsPlaying(true);
    setVisibleSteps(0);
    let i = 0;
    const interval = setInterval(() => {
      i++;
      setVisibleSteps(i);
      if (i >= steps.length) {
        clearInterval(interval);
        setIsPlaying(false);
      }
    }, 800);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-zinc-300">Decision Replay</h3>
        <button
          onClick={playReplay}
          disabled={isPlaying}
          className="text-xs px-3 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-colors disabled:opacity-50"
        >
          {isPlaying ? "Playing..." : "Replay"}
        </button>
      </div>

      <div className="relative">
        {/* Vertical connector line */}
        <div className="absolute left-5 top-6 bottom-6 w-px bg-zinc-800" />

        <div className="space-y-2">
          {steps.slice(0, visibleSteps).map((step, i) => {
            const Icon = iconMap[step.icon];
            const color = agentColors[step.agent] || "#71717a";
            const isExpanded = expandedStep === i;

            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.3, delay: isPlaying ? 0 : i * 0.1 }}
              >
                <Card variant="glass" padding="sm">
                  <button
                    onClick={() => setExpandedStep(isExpanded ? null : i)}
                    className="w-full text-left"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{ backgroundColor: `${color}15` }}
                      >
                        <Icon className="w-5 h-5" style={{ color }} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium" style={{ color }}>
                            {step.agent}
                          </span>
                          <span className="text-xs text-zinc-600">
                            {Math.round(step.confidence * 100)}% confidence
                          </span>
                        </div>
                        <p className="text-sm text-zinc-200 truncate">{step.output}</p>
                      </div>
                      {isExpanded ? (
                        <ChevronUp className="w-4 h-4 text-zinc-500 shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-zinc-500 shrink-0" />
                      )}
                    </div>
                  </button>

                  <AnimatePresence>
                    {isExpanded && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden"
                      >
                        <div className="mt-3 pt-3 border-t border-zinc-800 space-y-2">
                          <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Input</p>
                            <p className="text-xs text-zinc-400 font-mono bg-zinc-900 rounded-lg p-2 whitespace-pre-wrap">
                              {step.input}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Reasoning</p>
                            <p className="text-xs text-zinc-300">{step.reasoning}</p>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
