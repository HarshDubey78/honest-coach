import { analyzeRecovery } from "./recoveryAgent";
import { generateWorkoutPlan } from "./plannerAgent";
import { explainDecision } from "./coachAgent";
import { prisma } from "../db";

export async function processCheckIn(userId: string, checkInData: {
  sleepHours: number;
  sleepQuality: number;
  hrvScore?: number | null;
  restingHR?: number | null;
  energyLevel: number;
  stressLevel: number;
  muscleSoreness: number;
  mood: string;
  timeAvailable?: number;
}) {
  const startTime = Date.now();

  // 1. Get user profile and history
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      checkIns: { take: 7, orderBy: { date: "desc" } },
      workouts: { take: 7, orderBy: { date: "desc" } },
    },
  });

  if (!user) throw new Error("User not found");

  // 2. Calculate baseline from history
  const baseline = calculateBaseline(user.checkIns);

  // 3. Recovery Agent
  const recoveryResult = await analyzeRecovery({
    sleepHours: checkInData.sleepHours,
    sleepQuality: checkInData.sleepQuality,
    hrvScore: checkInData.hrvScore,
    restingHR: checkInData.restingHR,
    energyLevel: checkInData.energyLevel,
    stressLevel: checkInData.stressLevel,
    muscleSoreness: checkInData.muscleSoreness,
    mood: checkInData.mood,
    recentWorkouts: user.workouts.map((w) => ({
      date: w.date.toISOString(),
      type: w.type,
      intensity: w.intensity,
      completed: w.completed,
    })),
    userBaseline: baseline,
  });

  // 4. Log recovery decision
  const recoveryDecision = await prisma.decision.create({
    data: {
      userId,
      decisionType: "READINESS_CALC",
      inputData: JSON.stringify(checkInData),
      agentReasoning: recoveryResult.reasoning,
      confidenceScore: recoveryResult.confidence,
      decision: `${recoveryResult.recommendation} (Score: ${recoveryResult.readinessScore})`,
    },
  });

  // 5. Planner Agent
  const workoutPlan = await generateWorkoutPlan({
    readinessScore: recoveryResult.readinessScore,
    recommendation: recoveryResult.recommendation,
    userProfile: {
      fitnessLevel: user.fitnessLevel,
      goals: user.goals.split(",").map((g) => g.trim()),
    },
    recentWorkouts: user.workouts.map((w) => {
      let muscleGroups: string[] = [];
      try {
        const parsed = JSON.parse(w.exercises);
        muscleGroups = parsed.muscleGroups || [];
      } catch {
        // ignore
      }
      return { muscleGroups, date: w.date.toISOString() };
    }),
    timeAvailable: checkInData.timeAvailable || 45,
  });

  // 6. Log workout decision
  await prisma.decision.create({
    data: {
      userId,
      decisionType: "WORKOUT_GEN",
      inputData: JSON.stringify({
        readinessScore: recoveryResult.readinessScore,
        recommendation: recoveryResult.recommendation,
      }),
      agentReasoning: workoutPlan.coachNote,
      confidenceScore: recoveryResult.confidence,
      decision: workoutPlan.title,
    },
  });

  // 7. Fetch relevant patterns
  const patterns = await prisma.pattern.findMany({
    where: { userId },
    orderBy: { detectedAt: "desc" },
    take: 3,
  });

  // 8. Calculate avg readiness from history for baseline comparison
  const avgReadiness = user.checkIns.length > 0
    ? user.checkIns.reduce((a, c) => a + c.readinessScore, 0) / user.checkIns.length
    : undefined;

  // 8b. Check if yesterday's workout was negotiated (the "Actually..." callback)
  let yesterdayData: { wasNegotiated: boolean; yesterdayScore: number; scoreChange: number } | undefined;
  if (user.workouts.length > 0) {
    const lastWorkout = user.workouts[0];
    if (lastWorkout.wasNegotiated && user.checkIns.length > 0) {
      const lastCheckIn = user.checkIns[0];
      const scoreChange = recoveryResult.readinessScore - lastCheckIn.readinessScore;
      yesterdayData = {
        wasNegotiated: true,
        yesterdayScore: lastCheckIn.readinessScore,
        scoreChange,
      };
    }
  }

  // 9. Coach explanation with baseline + patterns + yesterday context
  const coachMessage = await explainDecision({
    readinessScore: recoveryResult.readinessScore,
    recommendation: recoveryResult.recommendation,
    factors: recoveryResult.primaryFactors,
    concerns: recoveryResult.concerns,
    checkInData,
    baseline: baseline ? { avgSleep: baseline.avgSleep, avgReadiness } : null,
    patterns: patterns.map((p) => ({ description: p.description, suggestion: p.suggestion })),
    yesterdayData,
  });

  // 8. Store check-in
  const checkIn = await prisma.checkIn.create({
    data: {
      userId,
      sleepHours: checkInData.sleepHours,
      sleepQuality: checkInData.sleepQuality,
      hrvScore: checkInData.hrvScore ?? null,
      restingHR: checkInData.restingHR ?? null,
      energyLevel: checkInData.energyLevel,
      stressLevel: checkInData.stressLevel,
      muscleSoreness: checkInData.muscleSoreness,
      mood: checkInData.mood,
      readinessScore: recoveryResult.readinessScore,
      recommendation: recoveryResult.recommendation,
    },
  });

  // 9. Store workout
  const workout = await prisma.workout.create({
    data: {
      userId,
      checkInId: checkIn.id,
      type: workoutPlan.type,
      title: workoutPlan.title,
      description: coachMessage,
      duration: workoutPlan.duration,
      intensity: workoutPlan.intensity,
      exercises: JSON.stringify(workoutPlan),
    },
  });

  return {
    success: true,
    readinessScore: recoveryResult.readinessScore,
    recommendation: recoveryResult.recommendation,
    primaryFactors: recoveryResult.primaryFactors,
    concerns: recoveryResult.concerns,
    workout: workoutPlan,
    coachMessage,
    checkInId: checkIn.id,
    workoutId: workout.id,
    decisionId: recoveryDecision.id,
    processingTime: Date.now() - startTime,
  };
}

function calculateBaseline(checkIns: Array<{
  sleepHours: number;
  hrvScore: number | null;
  restingHR: number | null;
}>) {
  if (checkIns.length === 0) return null;

  const avgSleep =
    checkIns.reduce((a, c) => a + c.sleepHours, 0) / checkIns.length;

  const hrvEntries = checkIns.filter((c) => c.hrvScore != null);
  const avgHRV =
    hrvEntries.length > 0
      ? hrvEntries.reduce((a, c) => a + (c.hrvScore ?? 0), 0) / hrvEntries.length
      : undefined;

  const hrEntries = checkIns.filter((c) => c.restingHR != null);
  const avgRestingHR =
    hrEntries.length > 0
      ? hrEntries.reduce((a, c) => a + (c.restingHR ?? 0), 0) / hrEntries.length
      : undefined;

  return { avgSleep, avgHRV, avgRestingHR };
}
