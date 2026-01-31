"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import SafetyDisclaimer from "@/components/SafetyDisclaimer";
import { useAppStore } from "@/lib/store/appStore";

export default function LandingPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [fitnessLevel, setFitnessLevel] = useState("intermediate");
  const [isCreating, setIsCreating] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const setUser = useAppStore((s) => s.setUser);

  const handleStart = async () => {
    if (!name.trim()) return;
    setIsCreating(true);
    try {
      const res = await fetch("/api/user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, fitnessLevel, goals: ["strength", "cardio"] }),
      });
      const user = await res.json();
      setUser(user.id, user.name);
      localStorage.setItem("userId", user.id);
      localStorage.setItem("userName", user.name);
      router.push("/dashboard");
    } catch {
      alert("Failed to create profile. Please try again.");
    } finally {
      setIsCreating(false);
    }
  };

  const handleContinue = () => {
    const userId = localStorage.getItem("userId");
    const userName = localStorage.getItem("userName");
    if (userId && userName) {
      setUser(userId, userName);
      router.push("/dashboard");
    }
  };

  const hasExistingUser = typeof window !== "undefined" && localStorage.getItem("userId");

  return (
    <main className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-900 to-zinc-950">
      {/* Hero */}
      <section className="relative min-h-[80vh] flex flex-col items-center justify-center px-4 overflow-hidden">
        {/* Subtle grid background */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />

        {/* Floating readiness score preview */}
        <div className="absolute top-20 right-[15%] opacity-20 blur-sm select-none pointer-events-none">
          <div className="text-8xl font-black text-emerald-500">92</div>
        </div>
        <div className="absolute bottom-32 left-[10%] opacity-15 blur-sm select-none pointer-events-none">
          <div className="text-7xl font-black text-red-500">38</div>
        </div>

        {/* Main content */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-3xl mx-auto text-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            Recovery-aware AI
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-white mb-6 tracking-tight">
            Your body knows.
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
              Now your app does too.
            </span>
          </h1>

          <p className="text-xl text-zinc-400 mb-8 max-w-xl mx-auto">
            The Honest Coach reads your recovery signals and tells you the truth
            — even when you don&apos;t want to hear it.
          </p>

          {/* Social proof stat */}
          <div className="flex items-center justify-center gap-6 mb-10 text-sm">
            <div className="flex items-center gap-2 text-zinc-500">
              <svg className="w-5 h-5 text-emerald-500" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clipRule="evenodd"
                />
              </svg>
              <span>+12pts avg readiness when following advice</span>
            </div>
          </div>

          {!showOnboarding ? (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => setShowOnboarding(true)}
                className="group relative px-8 py-4 bg-emerald-500 hover:bg-emerald-400 text-black font-bold rounded-xl transition-all duration-200 hover:scale-105 hover:shadow-[0_0_30px_rgba(16,185,129,0.3)]"
              >
                Start Your Check-in
                <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-zinc-500 opacity-0 group-hover:opacity-100 transition-opacity">
                  Takes 30 seconds
                </span>
              </button>

              {hasExistingUser && (
                <button
                  onClick={handleContinue}
                  className="px-8 py-4 border border-zinc-700 hover:border-zinc-500 text-zinc-300 hover:text-white font-medium rounded-xl transition-all duration-200"
                >
                  Continue as{" "}
                  {typeof window !== "undefined" ? localStorage.getItem("userName") : ""}
                </button>
              )}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="w-full max-w-md mx-auto text-left"
            >
              <Card variant="glass" padding="lg">
                <h2 className="text-xl font-bold text-zinc-100 mb-1">Quick Setup</h2>
                <p className="text-sm text-zinc-400 mb-6">
                  Tell the coach about yourself
                </p>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Your name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full px-4 py-2.5 bg-zinc-800 border border-zinc-700 rounded-xl text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                      onKeyDown={(e) => e.key === "Enter" && handleStart()}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-zinc-300 mb-1.5">
                      Fitness level
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {["beginner", "intermediate", "advanced"].map((level) => (
                        <button
                          key={level}
                          onClick={() => setFitnessLevel(level)}
                          className={`py-2 px-3 text-sm rounded-xl border transition-all ${
                            fitnessLevel === level
                              ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                              : "bg-zinc-800 border-zinc-700 text-zinc-400 hover:border-zinc-600"
                          }`}
                        >
                          {level.charAt(0).toUpperCase() + level.slice(1)}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button
                    className="w-full"
                    size="lg"
                    onClick={handleStart}
                    loading={isCreating}
                    disabled={!name.trim()}
                  >
                    {isCreating ? "Setting up..." : "Meet Your Coach"}
                  </Button>
                </div>
              </Card>
            </motion.div>
          )}
        </motion.div>
      </section>

      {/* The "Aha" Section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-12">
            Same person. Different days. Different workouts.
          </h2>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Good Day Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative p-6 rounded-2xl bg-gradient-to-br from-emerald-950/50 to-zinc-900 border border-emerald-500/20"
            >
              <div className="absolute -top-3 left-6 px-3 py-1 bg-emerald-500 text-black text-xs font-bold rounded-full">
                MONDAY
              </div>
              <div className="flex items-start gap-4 mt-2">
                <div className="text-5xl font-black text-emerald-400">92</div>
                <div className="flex-1">
                  <div className="text-emerald-400 font-bold mb-1">FULL SEND</div>
                  <p className="text-zinc-400 text-sm">
                    &quot;8.2 hours of sleep, energy at 9/10. This is what showing up
                    for yourself looks like. Full intensity today.&quot;
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800">
                <div className="text-xs text-zinc-500 mb-2">TODAY&apos;S WORKOUT</div>
                <div className="text-white font-medium">
                  Heavy Compound Lifts &bull; 55 min &bull; High Intensity
                </div>
              </div>
            </motion.div>

            {/* Bad Day Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.15 }}
              className="relative p-6 rounded-2xl bg-gradient-to-br from-red-950/50 to-zinc-900 border border-red-500/20"
            >
              <div className="absolute -top-3 left-6 px-3 py-1 bg-red-500 text-white text-xs font-bold rounded-full">
                WEDNESDAY
              </div>
              <div className="flex items-start gap-4 mt-2">
                <div className="text-5xl font-black text-red-400">38</div>
                <div className="flex-1">
                  <div className="text-red-400 font-bold mb-1">RECOVERY MODE</div>
                  <p className="text-zinc-400 text-sm">
                    &quot;4.5 hours of sleep, stress at 9/10. Your body&apos;s running on
                    fumes. The workout today is NOT working out.&quot;
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-zinc-800">
                <div className="text-xs text-zinc-500 mb-2">TODAY&apos;S PLAN</div>
                <div className="text-white font-medium">
                  Light Walk + Stretching &bull; 20 min &bull; Recovery
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-20 px-4 border-t border-zinc-800/50">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-white mb-12">
            Three agents. One honest recommendation.
          </h2>

          <div className="grid md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center mb-4 mx-auto">
                <span className="text-blue-400 text-xl">📊</span>
              </div>
              <h3 className="text-white font-bold mb-2">Recovery Agent</h3>
              <p className="text-zinc-500 text-sm">
                Analyzes sleep, stress, soreness, mood. Computes your readiness
                score.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center mb-4 mx-auto">
                <span className="text-purple-400 text-xl">🎯</span>
              </div>
              <h3 className="text-white font-bold mb-2">Planner Agent</h3>
              <p className="text-zinc-500 text-sm">
                Builds the right workout for your capacity. Adjusts volume,
                intensity, exercises.
              </p>
            </div>

            <div className="p-6 rounded-xl bg-zinc-900/50 border border-zinc-800">
              <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 mx-auto">
                <span className="text-emerald-400 text-xl">💬</span>
              </div>
              <h3 className="text-white font-bold mb-2">Coach Agent</h3>
              <p className="text-zinc-500 text-sm">
                Explains why in plain English. Negotiates when you push back.
                Keeps it real.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Observability Teaser */}
      <section className="py-20 px-4 border-t border-zinc-800/50">
        <div className="max-w-4xl mx-auto">
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white mb-4">
                Every decision. Fully transparent.
              </h2>
              <p className="text-zinc-400 mb-6">
                Unlike black-box AI, we log every decision with full reasoning.
                See exactly why the coach recommended what it did, and track
                whether following advice actually improves your outcomes.
              </p>
              <div className="inline-flex items-center gap-2 text-emerald-400 text-sm">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <span>Decision logs &bull; Confidence scores &bull; Outcome tracking</span>
              </div>
            </div>
            <div className="flex-shrink-0 p-4 rounded-xl bg-zinc-900 border border-zinc-800 font-mono text-xs">
              <div className="text-zinc-500 mb-2">// Decision #247</div>
              <div className="text-emerald-400">RECOVERY_AGENT:</div>
              <div className="text-zinc-400 pl-2">sleep: 5.2h (-1.8h from baseline)</div>
              <div className="text-zinc-400 pl-2">stress: 8/10 (elevated)</div>
              <div className="text-zinc-400 pl-2">→ readiness: 52</div>
              <div className="text-zinc-400 pl-2">→ confidence: 0.89</div>
              <div className="text-yellow-400 mt-2">RECOMMENDATION: LIGHT</div>
            </div>
          </div>
        </div>
      </section>

      <div className="px-4 py-6 max-w-2xl mx-auto w-full">
        <SafetyDisclaimer compact />
      </div>
    </main>
  );
}
