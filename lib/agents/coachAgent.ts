import { generateText, generateJSON } from "../gemini";
import { COACH_AGENT_PROMPT, NEGOTIATION_PROMPT } from "../prompts/systemPrompts";

export async function explainDecision(context: {
  readinessScore: number;
  recommendation: string;
  factors: string[];
  concerns: string[];
  checkInData: Record<string, unknown>;
  baseline?: { avgSleep?: number; avgReadiness?: number } | null;
  patterns?: Array<{ description: string; suggestion: string }>;
  yesterdayData?: { wasNegotiated: boolean; yesterdayScore: number; scoreChange: number };
}): Promise<string> {
  const baselineContext = context.baseline
    ? `\nUser Baseline (7-day avg): Sleep ${context.baseline.avgSleep?.toFixed(1) ?? "?"}h, Readiness ${context.baseline.avgReadiness?.toFixed(0) ?? "?"}. Compare today's numbers to these and call out significant differences.`
    : "";

  const patternContext = context.patterns && context.patterns.length > 0
    ? `\nDetected Patterns to mention if relevant:\n${context.patterns.map((p) => `- ${p.description}`).join("\n")}`
    : "";

  let yesterdayCallout = "";
  if (context.yesterdayData?.wasNegotiated && context.yesterdayData.scoreChange < -10) {
    yesterdayCallout = `
IMPORTANT CONTEXT: Yesterday the user negotiated to train harder than recommended. Today their readiness dropped by ${Math.abs(context.yesterdayData.scoreChange)} points (from ${context.yesterdayData.yesterdayScore} to ${context.readinessScore}).
You MUST reference this in your message. Be direct but not mean. Example: "Remember yesterday when you wanted to go harder? Your readiness dropped ${Math.abs(context.yesterdayData.scoreChange)} points. The data doesn't lie."`;
  }

  const prompt = `
Generate a coach message for this check-in:

Readiness Score: ${context.readinessScore}/100
Recommendation: ${context.recommendation}
Key Factors: ${context.factors.join(", ")}
Concerns: ${context.concerns.length > 0 ? context.concerns.join(", ") : "None"}
${baselineContext}
${patternContext}
${yesterdayCallout}

Today's Check-in Data:
- Sleep: ${context.checkInData.sleepHours}h (quality ${context.checkInData.sleepQuality}/10)
- Energy: ${context.checkInData.energyLevel}/10
- Stress: ${context.checkInData.stressLevel}/10
- Soreness: ${context.checkInData.muscleSoreness}/10
- Mood: ${context.checkInData.mood}

Write 2-4 sentences in "The Honest Coach" voice. Lead with the key data points. Compare to baseline if available. If yesterday was negotiated and score dropped, call it out. End with what happens if they follow your advice.
`;

  try {
    return await generateText(prompt, COACH_AGENT_PROMPT);
  } catch (error) {
    console.error("Coach agent error, using fallback:", error);
    return fallbackExplanation(context);
  }
}

function fallbackExplanation(context: {
  readinessScore: number;
  recommendation: string;
  factors: string[];
  concerns: string[];
  checkInData: Record<string, unknown>;
}): string {
  const { readinessScore, recommendation, concerns, checkInData } = context;
  const sleep = checkInData.sleepHours as number;
  const energy = checkInData.energyLevel as number;

  if (recommendation === "REST") {
    return `Your readiness is at ${readinessScore}/100 — your body needs a break. ${sleep < 6 ? `Only ${sleep} hours of sleep isn't cutting it.` : ""} ${concerns.length > 0 ? concerns.join(". ") + "." : ""} We're doing active recovery today, and that's non-negotiable.`;
  }
  if (recommendation === "LIGHT") {
    return `Readiness: ${readinessScore}/100. Not terrible, but not great either. ${sleep < 7 ? `${sleep} hours of sleep is below what you need.` : ""} Energy at ${energy}/10 tells me we should keep it light. Movement is medicine — just not heavy lifting today.`;
  }
  if (recommendation === "MODERATE") {
    return `You're at ${readinessScore}/100 — solid but not perfect. ${concerns.length > 0 ? "Watch out for: " + concerns.join(", ") + "." : "No major red flags."} We'll train at moderate intensity. Good work showing up.`;
  }
  return `${readinessScore}/100 — you're locked and loaded. ${sleep >= 7 ? `${sleep} hours of quality sleep,` : ""} energy at ${energy}/10. Time to push. Full intensity today. Let's make it count.`;
}

export interface NegotiationResult {
  coachResponse: string;
  compromiseWorkout: {
    type: string;
    title: string;
    duration: number;
    intensity: string;
    warmup: Array<{ exercise: string; duration: string }>;
    mainWorkout: Array<{
      exercise: string;
      sets: number;
      reps: string;
      rest: string;
      notes: string;
    }>;
    cooldown: Array<{ exercise: string; duration: string }>;
    coachNote: string;
  };
  tradeoffWarning: string;
}

export async function handleNegotiation(context: {
  recommendation: string;
  readinessScore: number;
  concerns: string[];
  userRequest: string;
}): Promise<NegotiationResult> {
  const prompt = NEGOTIATION_PROMPT.replace("{recommendation}", context.recommendation)
    .replace("{readinessScore}", context.readinessScore.toString())
    .replace("{concerns}", context.concerns.length > 0 ? context.concerns.join(", ") : "None noted")
    .replace("{userRequest}", context.userRequest);

  try {
    return await generateJSON<NegotiationResult>(prompt, COACH_AGENT_PROMPT);
  } catch (error) {
    console.error("Negotiation error, using fallback:", error);
    return {
      coachResponse: `I hear you want to ${context.userRequest.toLowerCase()}. Your readiness is ${context.readinessScore}/100 with a ${context.recommendation} recommendation. Here's my compromise: we'll adjust intensity slightly but keep the overall load manageable. Your body will thank you tomorrow.`,
      compromiseWorkout: {
        type: "strength",
        title: "Compromise Session",
        duration: 40,
        intensity: "moderate",
        warmup: [{ exercise: "Light cardio", duration: "5 min" }],
        mainWorkout: [
          { exercise: "Bodyweight squats", sets: 3, reps: "12", rest: "60s", notes: "Controlled tempo" },
          { exercise: "Push-ups", sets: 3, reps: "10", rest: "60s", notes: "Full range" },
          { exercise: "Dumbbell rows", sets: 3, reps: "10 each", rest: "60s", notes: "Light weight" },
        ],
        cooldown: [{ exercise: "Static stretching", duration: "5 min" }],
        coachNote: "Modified plan — a compromise between what you want and what your body needs.",
      },
      tradeoffWarning: "Pushing harder than recommended may slow your recovery for tomorrow's session.",
    };
  }
}
