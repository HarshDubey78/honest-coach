import { PrismaClient } from "../../app/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";

const adapter = new PrismaLibSql({ url: "file:./prisma/dev.db" });
const prisma = new PrismaClient({ adapter });

async function seed() {
  console.log("Seeding database...");

  // Create demo user
  const user = await prisma.user.create({
    data: {
      name: "Demo User",
      fitnessLevel: "intermediate",
      goals: "strength,cardio",
    },
  });

  console.log(`Created user: ${user.name} (${user.id})`);

  // 14 days of check-in data for demo
  const scenarios = [
    { day: -13, sleep: 8, sleepQ: 9, energy: 9, stress: 2, soreness: 2, mood: "great", rec: "TRAIN_HARD", score: 92 },
    { day: -12, sleep: 7.5, sleepQ: 8, energy: 7, stress: 3, soreness: 5, mood: "good", rec: "MODERATE", score: 72 },
    { day: -11, sleep: 6, sleepQ: 5, energy: 5, stress: 5, soreness: 6, mood: "okay", rec: "LIGHT", score: 48 },
    { day: -10, sleep: 8.5, sleepQ: 9, energy: 8, stress: 2, soreness: 3, mood: "great", rec: "TRAIN_HARD", score: 88 },
    { day: -9, sleep: 7, sleepQ: 7, energy: 6, stress: 4, soreness: 4, mood: "good", rec: "MODERATE", score: 65 },
    { day: -8, sleep: 5, sleepQ: 4, energy: 3, stress: 8, soreness: 7, mood: "stressed", rec: "REST", score: 25 },
    { day: -7, sleep: 9, sleepQ: 9, energy: 8, stress: 2, soreness: 2, mood: "great", rec: "TRAIN_HARD", score: 95 },
    { day: -6, sleep: 7, sleepQ: 7, energy: 7, stress: 3, soreness: 5, mood: "good", rec: "MODERATE", score: 68 },
    { day: -5, sleep: 6.5, sleepQ: 6, energy: 5, stress: 6, soreness: 6, mood: "tired", rec: "LIGHT", score: 42 },
    { day: -4, sleep: 8, sleepQ: 8, energy: 8, stress: 3, soreness: 3, mood: "good", rec: "TRAIN_HARD", score: 82 },
    { day: -3, sleep: 7, sleepQ: 7, energy: 6, stress: 4, soreness: 5, mood: "okay", rec: "MODERATE", score: 62 },
    { day: -2, sleep: 5.5, sleepQ: 4, energy: 4, stress: 7, soreness: 7, mood: "tired", rec: "REST", score: 30 },
    { day: -1, sleep: 8, sleepQ: 8, energy: 7, stress: 3, soreness: 4, mood: "good", rec: "MODERATE", score: 70 },
    { day: 0, sleep: 7.5, sleepQ: 8, energy: 8, stress: 2, soreness: 3, mood: "great", rec: "TRAIN_HARD", score: 85 },
  ];

  const workoutTemplates: Record<string, { type: string; title: string; duration: number; intensity: string; exercises: string }> = {
    TRAIN_HARD: {
      type: "strength",
      title: "Full Intensity Training",
      duration: 55,
      intensity: "high",
      exercises: JSON.stringify({
        type: "strength",
        title: "Full Intensity Training",
        duration: 55,
        intensity: "high",
        warmup: [{ exercise: "Light cardio", duration: "5 min" }, { exercise: "Dynamic stretching", duration: "5 min" }],
        mainWorkout: [
          { exercise: "Barbell back squats", sets: 4, reps: "6", rest: "120s", notes: "Heavy" },
          { exercise: "Bench press", sets: 4, reps: "6", rest: "120s", notes: "Full ROM" },
          { exercise: "Barbell rows", sets: 4, reps: "8", rest: "90s", notes: "Squeeze at top" },
          { exercise: "Overhead press", sets: 3, reps: "8", rest: "90s", notes: "Strict form" },
          { exercise: "Weighted lunges", sets: 3, reps: "10 each", rest: "90s", notes: "Push hard" },
        ],
        cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
        coachNote: "You're fully recovered. Full intensity today.",
      }),
    },
    MODERATE: {
      type: "strength",
      title: "Moderate Strength Session",
      duration: 45,
      intensity: "moderate",
      exercises: JSON.stringify({
        type: "strength",
        title: "Moderate Strength Session",
        duration: 45,
        intensity: "moderate",
        warmup: [{ exercise: "Light cardio", duration: "5 min" }],
        mainWorkout: [
          { exercise: "Goblet squats", sets: 3, reps: "10", rest: "90s", notes: "Moderate weight" },
          { exercise: "Dumbbell rows", sets: 3, reps: "10 each", rest: "60s", notes: "Controlled" },
          { exercise: "DB shoulder press", sets: 3, reps: "10", rest: "60s", notes: "Moderate" },
          { exercise: "Romanian deadlifts", sets: 3, reps: "10", rest: "90s", notes: "Feel the stretch" },
        ],
        cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
        coachNote: "Solid session at moderate intensity.",
      }),
    },
    LIGHT: {
      type: "mobility",
      title: "Light Movement Flow",
      duration: 35,
      intensity: "low",
      exercises: JSON.stringify({
        type: "mobility",
        title: "Light Movement Flow",
        duration: 35,
        intensity: "low",
        warmup: [{ exercise: "Joint circles", duration: "3 min" }],
        mainWorkout: [
          { exercise: "Bodyweight squats", sets: 2, reps: "12", rest: "60s", notes: "Easy tempo" },
          { exercise: "Push-ups", sets: 2, reps: "8", rest: "60s", notes: "Controlled" },
          { exercise: "Walking lunges", sets: 2, reps: "10 each", rest: "60s", notes: "Short steps" },
        ],
        cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
        coachNote: "Keeping it light today.",
      }),
    },
    REST: {
      type: "rest",
      title: "Active Recovery",
      duration: 25,
      intensity: "recovery",
      exercises: JSON.stringify({
        type: "rest",
        title: "Active Recovery",
        duration: 25,
        intensity: "recovery",
        warmup: [{ exercise: "Light walking", duration: "5 min" }],
        mainWorkout: [
          { exercise: "Foam rolling", sets: 1, reps: "10 min", rest: "0", notes: "Focus on tight areas" },
          { exercise: "Cat-cow stretches", sets: 2, reps: "10", rest: "30s", notes: "Slow" },
        ],
        cooldown: [{ exercise: "Deep breathing", duration: "3 min" }],
        coachNote: "Rest day. Your body needs recovery.",
      }),
    },
  };

  for (const s of scenarios) {
    const date = new Date();
    date.setDate(date.getDate() + s.day);
    date.setHours(7, 30, 0, 0);

    const checkIn = await prisma.checkIn.create({
      data: {
        userId: user.id,
        date,
        sleepHours: s.sleep,
        sleepQuality: s.sleepQ,
        energyLevel: s.energy,
        stressLevel: s.stress,
        muscleSoreness: s.soreness,
        mood: s.mood,
        readinessScore: s.score,
        recommendation: s.rec,
      },
    });

    const template = workoutTemplates[s.rec];
    const completed = s.day < -1; // All but the last two are completed

    await prisma.workout.create({
      data: {
        userId: user.id,
        checkInId: checkIn.id,
        date,
        type: template.type,
        title: template.title,
        description: `Coach recommendation for readiness score ${s.score}/100.`,
        duration: template.duration,
        intensity: template.intensity,
        exercises: template.exercises,
        completed,
        completedAt: completed ? new Date(date.getTime() + template.duration * 60000) : null,
        difficultyRating: completed ? Math.floor(Math.random() * 3) + 5 : null,
        wasNegotiated: s.day === -4, // One negotiated workout
      },
    });

    // Log decisions
    await prisma.decision.create({
      data: {
        userId: user.id,
        timestamp: date,
        decisionType: "READINESS_CALC",
        inputData: JSON.stringify({
          sleepHours: s.sleep,
          sleepQuality: s.sleepQ,
          energyLevel: s.energy,
          stressLevel: s.stress,
          muscleSoreness: s.soreness,
          mood: s.mood,
        }),
        agentReasoning: `Sleep: ${s.sleep}h (quality ${s.sleepQ}/10). Energy at ${s.energy}/10, stress at ${s.stress}/10, soreness at ${s.soreness}/10. Mood: ${s.mood}. Overall readiness computed at ${s.score}/100, recommending ${s.rec}.`,
        confidenceScore: 0.7 + Math.random() * 0.25,
        decision: `${s.rec} (Score: ${s.score})`,
      },
    });

    await prisma.decision.create({
      data: {
        userId: user.id,
        timestamp: new Date(date.getTime() + 1000),
        decisionType: "WORKOUT_GEN",
        inputData: JSON.stringify({ readinessScore: s.score, recommendation: s.rec }),
        agentReasoning: `Generated ${template.title} based on ${s.rec} recommendation. Duration: ${template.duration} min, intensity: ${template.intensity}.`,
        confidenceScore: 0.75 + Math.random() * 0.2,
        decision: template.title,
      },
    });
  }

  // Add one negotiation decision
  await prisma.decision.create({
    data: {
      userId: user.id,
      timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      decisionType: "NEGOTIATION",
      inputData: JSON.stringify({ userRequest: "I want to train harder today" }),
      agentReasoning:
        "User requested higher intensity despite MODERATE recommendation (score 82). Offered compromise: kept strength exercises but reduced volume by 20% and increased rest periods. User accepted compromise.",
      confidenceScore: 0.85,
      decision: "COMPROMISE_OFFERED",
    },
  });

  // Add a detected pattern
  await prisma.pattern.create({
    data: {
      userId: user.id,
      patternType: "SLEEP_IMPACT",
      description: "When you sleep less than 6 hours, your next-day readiness drops by an average of 35 points.",
      evidence: JSON.stringify({ avgDropWithLowSleep: 35, occurrences: 3 }),
      suggestion: "Prioritizing 7+ hours of sleep could significantly improve your training capacity.",
    },
  });

  console.log("Seed complete!");
  console.log(`User ID: ${user.id}`);
  console.log("Store this ID in localStorage as 'userId' to use demo mode.");
}

seed()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
