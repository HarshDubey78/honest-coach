"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Beaker, X, Moon, Zap, Coffee, AlertTriangle } from "lucide-react";
import { useAppStore } from "@/lib/store/appStore";
import { useRouter } from "next/navigation";

const DEMO_SCENARIOS = [
  {
    id: "fully-recovered",
    label: "Fully Recovered",
    subtitle: "Score: ~92",
    description: "Great sleep, low stress, ready to train hard",
    icon: Zap,
    color: "#22c55e",
    data: {
      sleepHours: 8.2,
      sleepQuality: 9,
      energyLevel: 9,
      stressLevel: 2,
      muscleSoreness: 2,
      mood: "great",
      timeAvailable: 60,
    },
  },
  {
    id: "sleep-deprived",
    label: "Sleep Deprived",
    subtitle: "Score: ~38",
    description: "Bad night, body needs rest",
    icon: Moon,
    color: "#ef4444",
    data: {
      sleepHours: 4.5,
      sleepQuality: 3,
      energyLevel: 3,
      stressLevel: 7,
      muscleSoreness: 5,
      mood: "tired",
      timeAvailable: 30,
    },
  },
  {
    id: "moderate",
    label: "Moderate Day",
    subtitle: "Score: ~68",
    description: "Good enough to train, but not peak",
    icon: Coffee,
    color: "#eab308",
    data: {
      sleepHours: 6.5,
      sleepQuality: 6,
      energyLevel: 6,
      stressLevel: 5,
      muscleSoreness: 4,
      mood: "okay",
      timeAvailable: 45,
    },
  },
  {
    id: "overtrained",
    label: "Overtrained",
    subtitle: "Score: ~42",
    description: "4 hard days in a row, body is screaming",
    icon: AlertTriangle,
    color: "#f97316",
    data: {
      sleepHours: 7,
      sleepQuality: 5,
      energyLevel: 4,
      stressLevel: 6,
      muscleSoreness: 9,
      mood: "tired",
      timeAvailable: 30,
    },
  },
];

export default function DemoControls() {
  const [isOpen, setIsOpen] = useState(false);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStep, setCurrentStep] = useState<string | null>(null);
  const { userId, setResult, setProcessing, setCheckIn } = useAppStore();
  const router = useRouter();

  const runScenario = async (scenario: (typeof DEMO_SCENARIOS)[number]) => {
    if (!userId) return;
    setIsRunning(true);
    setCurrentStep("Running Recovery Agent...");
    setProcessing(true);
    setCheckIn(scenario.data);
    setIsOpen(false);
    router.push("/morning-check");

    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...scenario.data }),
      });
      setCurrentStep("Generating Coach Response...");
      const result = await res.json();
      if (result.success) {
        setResult(result);
      }
      setCurrentStep("Done!");
    } catch {
      setCurrentStep("Error - try again");
    } finally {
      setIsRunning(false);
      setTimeout(() => setCurrentStep(null), 2000);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-purple-600 hover:bg-purple-500 text-white rounded-full shadow-lg shadow-purple-500/30 flex items-center justify-center transition-transform hover:scale-110"
        whileTap={{ scale: 0.95 }}
        title="Demo Mode"
      >
        <Beaker className="w-6 h-6" />
      </motion.button>

      {/* Panel */}
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
            />

            {/* Slide-out Panel */}
            <motion.div
              initial={{ opacity: 0, x: 100 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 100 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-zinc-900 border-l border-zinc-800 z-50 overflow-y-auto"
            >
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">Demo Mode</h2>
                    <p className="text-zinc-500 text-sm">Run pre-built scenarios</p>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="w-8 h-8 rounded-full bg-zinc-800 hover:bg-zinc-700 flex items-center justify-center text-zinc-400"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Status */}
                {currentStep && (
                  <div className="mb-6 p-3 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 text-sm flex items-center gap-2">
                    {isRunning && (
                      <span className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin shrink-0" />
                    )}
                    {currentStep}
                  </div>
                )}

                {/* Scenarios */}
                <div className="space-y-3">
                  <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wide">
                    Choose a Scenario
                  </h3>

                  {DEMO_SCENARIOS.map((scenario) => {
                    const Icon = scenario.icon;
                    return (
                      <button
                        key={scenario.id}
                        onClick={() => runScenario(scenario)}
                        disabled={isRunning}
                        className="w-full text-left p-4 rounded-xl border bg-zinc-800/50 border-zinc-700 hover:border-zinc-600 hover:bg-zinc-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" style={{ color: scenario.color }} />
                            <span className="text-white font-medium">{scenario.label}</span>
                          </div>
                          <span className="text-sm font-bold" style={{ color: scenario.color }}>
                            {scenario.subtitle}
                          </span>
                        </div>
                        <p className="text-zinc-500 text-sm">{scenario.description}</p>
                      </button>
                    );
                  })}
                </div>

                {/* Quick Links */}
                <div className="mt-8 pt-6 border-t border-zinc-800">
                  <h3 className="text-sm font-medium text-zinc-400 uppercase tracking-wide mb-4">
                    Quick Links
                  </h3>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/history");
                      }}
                      className="p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 text-zinc-300 text-sm text-left transition-colors"
                    >
                      📜 Decision History
                    </button>
                    <button
                      onClick={() => {
                        setIsOpen(false);
                        router.push("/insights");
                      }}
                      className="p-3 rounded-lg bg-zinc-800/50 hover:bg-zinc-800 text-zinc-300 text-sm text-left transition-colors"
                    >
                      📊 Insights & Metrics
                    </button>
                  </div>
                </div>

                {/* Pitch reminder */}
                <div className="mt-8 p-4 rounded-xl bg-gradient-to-br from-emerald-950/30 to-zinc-900 border border-emerald-500/10">
                  <h4 className="text-emerald-400 font-medium mb-2">Demo Talking Points</h4>
                  <ul className="text-zinc-400 text-sm space-y-1">
                    <li>&bull; 3 specialized AI agents working together</li>
                    <li>&bull; Every decision logged with full reasoning</li>
                    <li>&bull; Adapts workout based on YOUR data</li>
                    <li>&bull; Negotiates when you push back</li>
                    <li>&bull; +12pts readiness when following advice</li>
                  </ul>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
