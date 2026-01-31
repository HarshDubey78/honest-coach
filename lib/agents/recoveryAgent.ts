import { generateJSON } from "../gemini";
import { RECOVERY_AGENT_PROMPT } from "../prompts/systemPrompts";

export interface RecoveryInput {
  sleepHours: number;
  sleepQuality: number;
  hrvScore?: number | null;
  restingHR?: number | null;
  energyLevel: number;
  stressLevel: number;
  muscleSoreness: number;
  mood: string;
  recentWorkouts: Array<{
    date: string;
    type: string;
    intensity: string;
    completed: boolean;
  }>;
  userBaseline?: {
    avgSleep: number;
    avgHRV?: number;
    avgRestingHR?: number;
  } | null;
}

export interface RecoveryOutput {
  readinessScore: number;
  recommendation: "TRAIN_HARD" | "MODERATE" | "LIGHT" | "REST";
  primaryFactors: string[];
  concerns: string[];
  reasoning: string;
  confidence: number;
}

export async function analyzeRecovery(
  input: RecoveryInput
): Promise<RecoveryOutput> {
  try {
    const result = await generateJSON<RecoveryOutput>(
      JSON.stringify(input, null, 2),
      RECOVERY_AGENT_PROMPT
    );
    // Clamp values
    result.readinessScore = Math.max(0, Math.min(100, Math.round(result.readinessScore)));
    result.confidence = Math.max(0, Math.min(1, result.confidence));
    return result;
  } catch (error) {
    console.error("Recovery agent error, using fallback:", error);
    return fallbackRecovery(input);
  }
}

function fallbackRecovery(input: RecoveryInput): RecoveryOutput {
  const moodScores: Record<string, number> = {
    great: 10, good: 8, okay: 5, tired: 3, stressed: 2,
  };

  const sleepFactor = (Math.min(input.sleepHours / 8, 1) * input.sleepQuality) / 10;
  const energyFactor = input.energyLevel / 10;
  const stressFactor = (10 - input.stressLevel) / 10;
  const sorenessFactor = (10 - input.muscleSoreness) / 10;
  const moodFactor = (moodScores[input.mood] || 5) / 10;

  const score = Math.round(
    (sleepFactor * 30 + energyFactor * 20 + moodFactor * 15 + sorenessFactor * 20 + stressFactor * 15)
  );

  const clamped = Math.max(0, Math.min(100, score));
  let recommendation: RecoveryOutput["recommendation"];
  if (clamped >= 80) recommendation = "TRAIN_HARD";
  else if (clamped >= 60) recommendation = "MODERATE";
  else if (clamped >= 40) recommendation = "LIGHT";
  else recommendation = "REST";

  const factors: string[] = [];
  const concerns: string[] = [];

  if (input.sleepHours < 6) concerns.push(`Only ${input.sleepHours}h of sleep`);
  else factors.push(`${input.sleepHours}h sleep (quality: ${input.sleepQuality}/10)`);

  if (input.energyLevel <= 4) concerns.push(`Low energy (${input.energyLevel}/10)`);
  else factors.push(`Energy level: ${input.energyLevel}/10`);

  if (input.muscleSoreness >= 7) concerns.push(`High soreness (${input.muscleSoreness}/10)`);
  if (input.stressLevel >= 7) concerns.push(`Elevated stress (${input.stressLevel}/10)`);

  return {
    readinessScore: clamped,
    recommendation,
    primaryFactors: factors.length > 0 ? factors : ["General recovery assessment"],
    concerns,
    reasoning: `Based on ${input.sleepHours}h of sleep (quality ${input.sleepQuality}/10), energy at ${input.energyLevel}/10, and soreness at ${input.muscleSoreness}/10, your readiness is ${clamped}/100. ${concerns.length > 0 ? "Key concerns: " + concerns.join(", ") + "." : "No major concerns."}`,
    confidence: 0.6,
  };
}
