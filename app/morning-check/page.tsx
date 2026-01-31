"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import MorningCheckIn from "@/components/MorningCheckIn";
import ReadinessGauge from "@/components/ReadinessGauge";
import CoachMessage from "@/components/CoachMessage";
import WorkoutCard from "@/components/WorkoutCard";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import { useAppStore } from "@/lib/store/appStore";

export default function MorningCheckPage() {
  const router = useRouter();
  const { userId, setUser, currentResult, isProcessing, setResult, setProcessing, setCheckIn } =
    useAppStore();

  useEffect(() => {
    if (!userId) {
      const storedId = localStorage.getItem("userId");
      const storedName = localStorage.getItem("userName");
      if (storedId && storedName) {
        setUser(storedId, storedName);
      } else {
        router.push("/");
      }
    }
  }, [userId, setUser, router]);

  const handleSubmit = async (data: {
    sleepHours: number;
    sleepQuality: number;
    hrvScore?: number;
    restingHR?: number;
    energyLevel: number;
    stressLevel: number;
    muscleSoreness: number;
    mood: string;
    timeAvailable: number;
  }) => {
    setProcessing(true);
    setCheckIn(data);

    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, ...data }),
      });
      const result = await res.json();

      if (result.success) {
        setResult(result);
      } else {
        alert("Check-in failed: " + (result.error || "Unknown error"));
        setProcessing(false);
      }
    } catch {
      alert("Failed to process check-in. Please try again.");
      setProcessing(false);
    }
  };

  // Processing state with personality-driven loading messages
  if (isProcessing) {
    return <ProcessingScreen />;
  }

  // Results state
  if (currentResult) {
    return (
      <div className="min-h-screen bg-zinc-950">
        <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
          <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
            <button onClick={() => router.push("/dashboard")} className="p-1 hover:bg-zinc-800 rounded-lg">
              <ArrowLeft className="w-5 h-5 text-zinc-400" />
            </button>
            <span className="font-semibold text-zinc-200 text-sm">Your Results</span>
          </div>
        </nav>

        <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}>
            <Card variant="glass" padding="lg">
              <div className="flex flex-col items-center py-4">
                <ReadinessGauge
                  score={currentResult.readinessScore}
                  recommendation={currentResult.recommendation}
                  size="lg"
                />
              </div>

              {currentResult.primaryFactors && currentResult.primaryFactors.length > 0 && (
                <div className="mt-4 pt-4 border-t border-zinc-800">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Key Factors</p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentResult.primaryFactors.map((f: string, i: number) => (
                      <span key={i} className="px-2 py-1 text-xs bg-zinc-800 rounded-lg text-zinc-300">
                        {f}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {currentResult.concerns && currentResult.concerns.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider mb-2">Concerns</p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentResult.concerns.map((c: string, i: number) => (
                      <span key={i} className="px-2 py-1 text-xs bg-red-500/10 rounded-lg text-red-400">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
            <CoachMessage message={currentResult.coachMessage} animate={true} />
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}>
            <h2 className="text-sm font-semibold text-zinc-300 mb-3">Today&apos;s Workout</h2>
            <WorkoutCard workout={currentResult.workout} />
          </motion.div>

          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7 }}>
            <div className="flex gap-3">
              <Button className="flex-1" onClick={() => router.push("/workout")}>
                Start Workout
              </Button>
              <Button variant="secondary" className="flex-1" onClick={() => router.push("/dashboard")}>
                Back to Dashboard
              </Button>
            </div>
          </motion.div>

          <div className="text-center">
            <p className="text-xs text-zinc-600">
              Processing time: {currentResult.processingTime}ms | Decision ID:{" "}
              {currentResult.decisionId?.slice(0, 8)}...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Check-in form
  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
          <button onClick={() => router.push("/dashboard")} className="p-1 hover:bg-zinc-800 rounded-lg">
            <ArrowLeft className="w-5 h-5 text-zinc-400" />
          </button>
          <span className="font-semibold text-zinc-200 text-sm">Morning Check-in</span>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-8">
        <MorningCheckIn onSubmit={handleSubmit} isLoading={isProcessing} />
      </div>
    </div>
  );
}

const LOADING_MESSAGES = [
  { text: "Reading your numbers...", icon: "📊" },
  { text: "Recovery Agent analyzing sleep & stress...", icon: "🧠" },
  { text: "Checking your baseline trends...", icon: "📈" },
  { text: "Planner Agent building your workout...", icon: "💪" },
  { text: "Coach is writing your game plan...", icon: "🎯" },
  { text: "Almost there — final checks...", icon: "✅" },
];

function ProcessingScreen() {
  const [msgIndex, setMsgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setMsgIndex((prev) => Math.min(prev + 1, LOADING_MESSAGES.length - 1));
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
      <div className="text-center space-y-6 max-w-xs">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
        >
          <Loader2 className="w-10 h-10 text-emerald-400 mx-auto" />
        </motion.div>

        <div className="space-y-3">
          <AnimatePresence mode="wait">
            <motion.div
              key={msgIndex}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-center"
            >
              <span className="text-lg mr-2">{LOADING_MESSAGES[msgIndex].icon}</span>
              <p className="text-zinc-200 font-medium inline">{LOADING_MESSAGES[msgIndex].text}</p>
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Progress dots */}
        <div className="flex justify-center gap-1.5">
          {LOADING_MESSAGES.map((_, i) => (
            <div
              key={i}
              className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                i <= msgIndex ? "bg-emerald-400" : "bg-zinc-700"
              }`}
            />
          ))}
        </div>

        <p className="text-xs text-zinc-600">3 AI agents working in sequence</p>
      </div>
    </div>
  );
}
