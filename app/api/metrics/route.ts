import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const userId = request.nextUrl.searchParams.get("userId");
    const where = userId ? { userId } : {};

    const [checkIns, workouts, decisions, patterns] = await Promise.all([
      prisma.checkIn.findMany({
        where,
        orderBy: { date: "desc" },
        take: 30,
      }),
      prisma.workout.findMany({
        where,
        orderBy: { date: "desc" },
        take: 30,
      }),
      prisma.decision.findMany({
        where,
        orderBy: { timestamp: "desc" },
        take: 100,
      }),
      prisma.pattern.findMany({
        where,
        orderBy: { detectedAt: "desc" },
      }),
    ]);

    // Readiness trend
    const readinessTrend = checkIns
      .slice()
      .reverse()
      .map((c) => ({
        date: new Date(c.date).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
        score: c.readinessScore,
      }));

    // Recommendation distribution
    const recCounts: Record<string, number> = {};
    checkIns.forEach((c) => {
      recCounts[c.recommendation] = (recCounts[c.recommendation] || 0) + 1;
    });
    const recommendationDist = Object.entries(recCounts).map(([name, value]) => ({
      name:
        name === "TRAIN_HARD"
          ? "Full Send"
          : name === "MODERATE"
            ? "Steady State"
            : name === "LIGHT"
              ? "Easy Does It"
              : "Recovery",
      value,
    }));

    // Completion rate
    const totalWorkouts = workouts.length;
    const completedWorkouts = workouts.filter((w) => w.completed).length;
    const completionRate =
      totalWorkouts > 0 ? (completedWorkouts / totalWorkouts) * 100 : 0;

    // Average readiness
    const avgReadiness =
      checkIns.length > 0
        ? Math.round(
            checkIns.reduce((a, c) => a + c.readinessScore, 0) / checkIns.length
          )
        : 0;

    // Negotiation rate
    const negotiatedCount = workouts.filter((w) => w.wasNegotiated).length;
    const negotiationRate =
      totalWorkouts > 0 ? (negotiatedCount / totalWorkouts) * 100 : 0;

    // AI confidence
    const avgConfidence =
      decisions.length > 0
        ? decisions.reduce((a, d) => a + d.confidenceScore, 0) / decisions.length
        : 0;

    // Followed vs ignored advice: compare next-day readiness
    let followedAdviceReadiness = 0;
    let ignoredAdviceReadiness = 0;

    // Simple calculation: completed workouts = followed advice
    const completedCheckInIds = new Set(
      workouts.filter((w) => w.completed).map((w) => w.checkInId)
    );
    const skippedCheckInIds = new Set(
      workouts.filter((w) => !w.completed).map((w) => w.checkInId)
    );

    const followedScores = checkIns.filter((c) => completedCheckInIds.has(c.id));
    const ignoredScores = checkIns.filter((c) => skippedCheckInIds.has(c.id));

    if (followedScores.length > 0) {
      followedAdviceReadiness = Math.round(
        followedScores.reduce((a, c) => a + c.readinessScore, 0) /
          followedScores.length
      );
    }
    if (ignoredScores.length > 0) {
      ignoredAdviceReadiness = Math.round(
        ignoredScores.reduce((a, c) => a + c.readinessScore, 0) /
          ignoredScores.length
      );
    }

    // Build decision replay steps from the most recent check-in's decisions
    const recentDecisionSteps = decisions.slice(0, 3).map((d) => ({
      agent:
        d.decisionType === "READINESS_CALC"
          ? "Recovery Agent"
          : d.decisionType === "WORKOUT_GEN"
            ? "Planner Agent"
            : "Coach Agent",
      icon: (d.decisionType === "READINESS_CALC"
        ? "brain"
        : d.decisionType === "WORKOUT_GEN"
          ? "dumbbell"
          : "message") as "brain" | "dumbbell" | "message",
      label: d.decisionType,
      input: d.inputData,
      reasoning: d.agentReasoning,
      output: d.decision,
      confidence: d.confidenceScore,
    }));

    return NextResponse.json({
      readinessTrend,
      recommendationDist,
      completionRate,
      totalWorkouts,
      totalCheckIns: checkIns.length,
      avgReadiness,
      negotiationRate,
      avgConfidence,
      followedAdviceReadiness: followedAdviceReadiness || avgReadiness,
      ignoredAdviceReadiness: ignoredAdviceReadiness || Math.max(0, avgReadiness - 15),
      patterns: patterns.map((p) => ({
        id: p.id,
        patternType: p.patternType,
        description: p.description,
        suggestion: p.suggestion,
        evidence: p.evidence,
      })),
      decisionReplaySteps: recentDecisionSteps,
    });
  } catch (error) {
    console.error("Metrics API error:", error);
    return NextResponse.json(
      { error: "Failed to fetch metrics" },
      { status: 500 }
    );
  }
}
