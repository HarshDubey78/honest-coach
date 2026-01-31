import { generateJSON } from "../gemini";
import { PLANNER_AGENT_PROMPT } from "../prompts/systemPrompts";

export interface PlannerInput {
  readinessScore: number;
  recommendation: string;
  userProfile: { fitnessLevel: string; goals: string[] };
  recentWorkouts: Array<{ muscleGroups: string[]; date: string }>;
  timeAvailable: number;
}

export interface Exercise {
  exercise: string;
  sets: number;
  reps: string;
  rest: string;
  notes: string;
}

export interface WorkoutPlan {
  type: "strength" | "cardio" | "mobility" | "rest";
  title: string;
  duration: number;
  intensity: "high" | "moderate" | "low" | "recovery";
  warmup: Array<{ exercise: string; duration: string }>;
  mainWorkout: Exercise[];
  cooldown: Array<{ exercise: string; duration: string }>;
  coachNote: string;
}

export async function generateWorkoutPlan(
  input: PlannerInput
): Promise<WorkoutPlan> {
  try {
    return await generateJSON<WorkoutPlan>(
      JSON.stringify(input, null, 2),
      PLANNER_AGENT_PROMPT
    );
  } catch (error) {
    console.error("Planner agent error, using fallback:", error);
    return fallbackWorkout(input);
  }
}

function fallbackWorkout(input: PlannerInput): WorkoutPlan {
  if (input.recommendation === "REST") {
    return {
      type: "rest",
      title: "Active Recovery Session",
      duration: Math.min(input.timeAvailable, 30),
      intensity: "recovery",
      warmup: [{ exercise: "Light walking", duration: "5 min" }],
      mainWorkout: [
        { exercise: "Foam rolling - full body", sets: 1, reps: "10 min", rest: "0", notes: "Focus on tight areas" },
        { exercise: "Cat-cow stretches", sets: 2, reps: "10", rest: "30s", notes: "Slow and controlled" },
        { exercise: "Hip 90/90 stretch", sets: 2, reps: "30s each side", rest: "15s", notes: "Gentle pressure" },
      ],
      cooldown: [{ exercise: "Deep breathing", duration: "3 min" }],
      coachNote: "Your body needs recovery today. This session focuses on mobility and blood flow without adding training stress.",
    };
  }

  if (input.recommendation === "LIGHT") {
    return {
      type: "mobility",
      title: "Light Movement Flow",
      duration: Math.min(input.timeAvailable, 35),
      intensity: "low",
      warmup: [{ exercise: "Joint circles", duration: "3 min" }],
      mainWorkout: [
        { exercise: "Bodyweight squats", sets: 2, reps: "12", rest: "60s", notes: "Easy tempo" },
        { exercise: "Push-ups (or knee push-ups)", sets: 2, reps: "8", rest: "60s", notes: "Controlled" },
        { exercise: "Band pull-aparts", sets: 2, reps: "15", rest: "45s", notes: "Light tension" },
        { exercise: "Walking lunges", sets: 2, reps: "10 each leg", rest: "60s", notes: "Short steps" },
      ],
      cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
      coachNote: "Keeping it light today. Just enough to get blood flowing and maintain movement quality.",
    };
  }

  if (input.recommendation === "MODERATE") {
    return {
      type: "strength",
      title: "Moderate Strength Session",
      duration: Math.min(input.timeAvailable, 45),
      intensity: "moderate",
      warmup: [
        { exercise: "Light cardio", duration: "5 min" },
        { exercise: "Dynamic stretching", duration: "3 min" },
      ],
      mainWorkout: [
        { exercise: "Goblet squats", sets: 3, reps: "10", rest: "90s", notes: "Moderate weight" },
        { exercise: "Dumbbell rows", sets: 3, reps: "10 each", rest: "60s", notes: "Controlled" },
        { exercise: "Dumbbell shoulder press", sets: 3, reps: "10", rest: "60s", notes: "Moderate weight" },
        { exercise: "Romanian deadlifts", sets: 3, reps: "10", rest: "90s", notes: "Focus on hamstring stretch" },
        { exercise: "Plank hold", sets: 3, reps: "30s", rest: "30s", notes: "Engage core fully" },
      ],
      cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
      coachNote: "Solid session at moderate intensity. Good volume without pushing recovery limits.",
    };
  }

  return {
    type: "strength",
    title: "Full Intensity Training",
    duration: Math.min(input.timeAvailable, 55),
    intensity: "high",
    warmup: [
      { exercise: "Light cardio", duration: "5 min" },
      { exercise: "Dynamic stretching", duration: "5 min" },
    ],
    mainWorkout: [
      { exercise: "Barbell back squats", sets: 4, reps: "6", rest: "120s", notes: "Heavy, controlled descent" },
      { exercise: "Bench press", sets: 4, reps: "6", rest: "120s", notes: "Full range of motion" },
      { exercise: "Barbell rows", sets: 4, reps: "8", rest: "90s", notes: "Squeeze at top" },
      { exercise: "Overhead press", sets: 3, reps: "8", rest: "90s", notes: "Strict form" },
      { exercise: "Weighted lunges", sets: 3, reps: "10 each leg", rest: "90s", notes: "Challenge yourself" },
      { exercise: "Hanging leg raises", sets: 3, reps: "12", rest: "60s", notes: "Controlled" },
    ],
    cooldown: [
      { exercise: "Light walking", duration: "3 min" },
      { exercise: "Static stretching", duration: "5 min" },
    ],
    coachNote: "You're fully recovered - time to push hard. Full volume, heavy loads. Let's make this count.",
  };
}
