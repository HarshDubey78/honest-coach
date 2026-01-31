"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sun,
  Dumbbell,
  BarChart3,
  Clock,
  ChevronRight,
  Activity,
  History,
  ArrowRight,
  Flame,
} from "lucide-react";
import Card from "@/components/ui/Card";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import ReadinessGauge from "@/components/ReadinessGauge";
import CoachMessage from "@/components/CoachMessage";
import SafetyDisclaimer from "@/components/SafetyDisclaimer";
import { useAppStore } from "@/lib/store/appStore";

interface RecentDecision {
  id: string;
  timestamp: string;
  decision: string;
  decisionType: string;
  confidenceScore: number;
}

export default function DashboardPage() {
  const router = useRouter();
  const { userId, userName, setUser, currentResult } = useAppStore();
  const [recentDecisions, setRecentDecisions] = useState<RecentDecision[]>([]);
  const [streak, setStreak] = useState(0);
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

    const fetchData = async () => {
      try {
        const [decisionsRes, streakRes] = await Promise.all([
          fetch(`/api/decisions?userId=${userId}&limit=10`),
          fetch(`/api/streak?userId=${userId}`),
        ]);
        const decisionsData = await decisionsRes.json();
        if (Array.isArray(decisionsData)) {
          setRecentDecisions(decisionsData.slice(0, 5));
        }
        const streakData = await streakRes.json();
        if (streakData.streak != null) {
          setStreak(streakData.streak);
        }
      } catch {
        // ignore
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [userId]);

  const todayResult = currentResult;
  const greeting = getGreeting();

  return (
    <div className="min-h-screen bg-zinc-950">
      {/* Navigation */}
      <nav className="border-b border-zinc-800 bg-zinc-950/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            <span className="font-bold text-zinc-100 text-sm">The Honest Coach</span>
          </div>
          <div className="flex items-center gap-1">
            <NavButton icon={History} label="History" onClick={() => router.push("/history")} />
            <NavButton icon={BarChart3} label="Insights" onClick={() => router.push("/insights")} />
          </div>
        </div>
      </nav>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-6">
        {/* Greeting */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-2xl font-bold text-zinc-100">
            {greeting}, {userName || "Coach"}
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            {todayResult ? "Here's your daily plan." : "Ready for today's check-in?"}
          </p>
        </motion.div>

        {/* Streak counter */}
        {!loading && streak > 0 && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.15 }}>
            <Card variant="glass" padding="sm">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                  <Flame className="w-5 h-5 text-orange-400" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-zinc-200">
                    {streak} day streak
                  </p>
                  <p className="text-xs text-zinc-500">
                    {streak >= 7
                      ? "Consistency is your superpower"
                      : streak >= 3
                        ? "Building momentum"
                        : "Keep it going"}
                  </p>
                </div>
                <div className="ml-auto flex gap-0.5">
                  {Array.from({ length: Math.min(streak, 7) }).map((_, i) => (
                    <div
                      key={i}
                      className="w-2 h-2 rounded-full bg-orange-400"
                      style={{ opacity: 0.4 + (i / Math.min(streak, 7)) * 0.6 }}
                    />
                  ))}
                </div>
              </div>
            </Card>
          </motion.div>
        )}

        {/* Today's status */}
        {todayResult ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-4"
          >
            <Card variant="glass" padding="lg">
              <div className="flex flex-col items-center py-2">
                <ReadinessGauge
                  score={todayResult.readinessScore}
                  recommendation={todayResult.recommendation}
                  size="md"
                />
              </div>
            </Card>

            <CoachMessage message={todayResult.coachMessage} animate={false} />

            <Card
              variant="glass"
              padding="md"
              className="cursor-pointer hover:border-emerald-500/30 transition-colors"
              onClick={() => router.push("/workout")}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center">
                    <Dumbbell className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-200">
                      {todayResult.workout.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {todayResult.workout.duration} min
                      </span>
                      <Badge
                        variant={
                          todayResult.workout.intensity === "high"
                            ? "danger"
                            : todayResult.workout.intensity === "moderate"
                              ? "warning"
                              : "success"
                        }
                        size="sm"
                      >
                        {todayResult.workout.intensity}
                      </Badge>
                    </div>
                  </div>
                </div>
                <ChevronRight className="w-5 h-5 text-zinc-500" />
              </div>
            </Card>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card variant="glass" padding="lg">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 flex items-center justify-center">
                  <Sun className="w-7 h-7 text-emerald-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-zinc-200">Morning Check-in</h3>
                  <p className="text-sm text-zinc-400 mt-0.5">
                    Log how you feel so your coach can plan your day
                  </p>
                </div>
              </div>
              <Button className="w-full mt-4" size="lg" onClick={() => router.push("/morning-check")}>
                Start Check-in <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Card>
          </motion.div>
        )}

        {/* Recent activity */}
        {!loading && recentDecisions.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-zinc-300">Recent AI Decisions</h2>
              <button
                onClick={() => router.push("/history")}
                className="text-xs text-emerald-400 hover:text-emerald-300"
              >
                View all
              </button>
            </div>
            <div className="space-y-2">
              {recentDecisions.map((d) => (
                <Card key={d.id} variant="default" padding="sm">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center">
                      <Activity className="w-4 h-4 text-zinc-400" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm text-zinc-200 truncate">{d.decision}</p>
                      <p className="text-xs text-zinc-500">
                        {new Date(d.timestamp).toLocaleDateString()} &middot;{" "}
                        {d.decisionType.replace("_", " ")}
                      </p>
                    </div>
                    <span className="text-xs text-zinc-500">
                      {Math.round(d.confidenceScore * 100)}%
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        {/* Quick actions */}
        <div className="grid grid-cols-2 gap-3">
          <Card
            variant="outline"
            padding="sm"
            className="cursor-pointer hover:border-zinc-600 transition-colors"
            onClick={() => router.push("/history")}
          >
            <div className="flex items-center gap-2">
              <History className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-300">Decision Log</span>
            </div>
          </Card>
          <Card
            variant="outline"
            padding="sm"
            className="cursor-pointer hover:border-zinc-600 transition-colors"
            onClick={() => router.push("/insights")}
          >
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-zinc-400" />
              <span className="text-sm text-zinc-300">Insights</span>
            </div>
          </Card>
        </div>

        <SafetyDisclaimer compact />
      </div>
    </div>
  );
}

function NavButton({
  icon: Icon,
  label,
  onClick,
}: {
  icon: typeof History;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 rounded-lg transition-colors"
    >
      <Icon className="w-3.5 h-3.5" />
      {label}
    </button>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
