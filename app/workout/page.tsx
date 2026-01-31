"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ArrowLeft, Play, Square, MessageSquare, CheckCircle, Clock } from "lucide-react";
import WorkoutCard from "@/components/WorkoutCard";
import CoachMessage from "@/components/CoachMessage";
import NegotiationDialog from "@/components/NegotiationDialog";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Slider from "@/components/ui/Slider";
import { useAppStore } from "@/lib/store/appStore";

export default function WorkoutPage() {
  const router = useRouter();
  const { userId, setUser, currentResult, setResult } = useAppStore();
  const [isActive, setIsActive] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [showNegotiation, setShowNegotiation] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [wasNegotiated, setWasNegotiated] = useState(false);
  const [showFollowUp, setShowFollowUp] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [difficulty, setDifficulty] = useState(5);
  const [isLogging, setIsLogging] = useState(false);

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

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive]);

  if (!currentResult) {
    return (
      <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
        <Card variant="glass" padding="lg" className="max-w-md text-center">
          <p className="text-zinc-300 mb-4">No workout plan yet. Complete your morning check-in first.</p>
          <Button onClick={() => router.push("/morning-check")}>Start Check-in</Button>
        </Card>
      </div>
    );
  }

  const formatTimer = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const handleComplete = async () => {
    setIsLogging(true);
    try {
      await fetch("/api/log-workout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          workoutId: currentResult.workoutId,
          completed: true,
          actualDuration: Math.round(elapsed / 60),
          userFeedback: feedback,
          difficultyRating: difficulty,
        }),
      });
      setShowCompletion(false);
      router.push("/dashboard");
    } catch {
      alert("Failed to log workout");
    } finally {
      setIsLogging(false);
    }
  };

  const handleAcceptCompromise = (compromiseWorkout: unknown) => {
    if (compromiseWorkout && typeof compromiseWorkout === "object") {
      setResult({
        ...currentResult,
        workout: compromiseWorkout as typeof currentResult.workout,
      });
    }
    setWasNegotiated(true);
    setShowNegotiation(false);
  };

  // Show follow-up note after accepting compromise
  useEffect(() => {
    if (wasNegotiated) {
      const timer = setTimeout(() => setShowFollowUp(true), 2000);
      return () => clearTimeout(timer);
    }
  }, [wasNegotiated]);

  return (
    <div className="min-h-screen bg-zinc-950">
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => router.push("/dashboard")} className="p-1 hover:bg-zinc-800 rounded-lg">
              <ArrowLeft className="w-5 h-5 text-zinc-400" />
            </button>
            <span className="font-semibold text-zinc-200 text-sm">Today&apos;s Workout</span>
          </div>
          {isActive && (
            <div className="flex items-center gap-2 text-emerald-400">
              <Clock className="w-4 h-4" />
              <span className="font-mono text-sm">{formatTimer(elapsed)}</span>
            </div>
          )}
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        <CoachMessage message={currentResult.coachMessage} score={currentResult.readinessScore} animate={false} />

        {showFollowUp && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 text-sm"
          >
            <span className="font-medium">Coach note:</span> I&apos;m logging this negotiation.
            We&apos;ll see tomorrow if we made the right call. No judgment — just data.
          </motion.div>
        )}

        <WorkoutCard workout={currentResult.workout} showExercises={true} />

        <div className="space-y-3">
          {!isActive ? (
            <div className="flex gap-3">
              <Button className="flex-1" size="lg" onClick={() => setIsActive(true)}>
                <Play className="w-4 h-4 mr-2" /> Start Workout
              </Button>
              <Button variant="secondary" size="lg" onClick={() => setShowNegotiation(true)}>
                <MessageSquare className="w-4 h-4 mr-2" /> Negotiate
              </Button>
            </div>
          ) : (
            <div className="flex gap-3">
              <Button
                className="flex-1"
                size="lg"
                onClick={() => {
                  setIsActive(false);
                  setShowCompletion(true);
                }}
              >
                <CheckCircle className="w-4 h-4 mr-2" /> Complete
              </Button>
              <Button variant="danger" size="lg" onClick={() => setIsActive(false)}>
                <Square className="w-4 h-4 mr-2" /> Stop
              </Button>
            </div>
          )}
        </div>
      </div>

      <NegotiationDialog
        isOpen={showNegotiation}
        onClose={() => setShowNegotiation(false)}
        recommendation={currentResult.recommendation}
        readinessScore={currentResult.readinessScore}
        checkInId={currentResult.checkInId}
        onAcceptCompromise={handleAcceptCompromise}
        onKeepOriginal={() => setShowNegotiation(false)}
      />

      {showCompletion && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-zinc-900 border border-zinc-800 rounded-2xl max-w-md w-full"
          >
            <div className="p-6 space-y-5">
              <div className="text-center">
                <CheckCircle className="w-12 h-12 text-emerald-400 mx-auto mb-3" />
                <h3 className="text-xl font-bold text-zinc-100">Workout Complete!</h3>
                <p className="text-sm text-zinc-400 mt-1">Duration: {formatTimer(elapsed)}</p>
              </div>

              <Slider label="How difficult was it?" value={difficulty} onChange={setDifficulty} min={1} max={10} />

              <div>
                <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                  How did it feel? (optional)
                </label>
                <textarea
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Great session, felt strong..."
                  rows={2}
                  className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 resize-none"
                />
              </div>

              <Button className="w-full" size="lg" onClick={handleComplete} loading={isLogging}>
                Log Workout
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
