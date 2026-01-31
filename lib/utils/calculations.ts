export function calculateBaseReadiness(data: {
  sleepHours: number;
  sleepQuality: number;
  energyLevel: number;
  stressLevel: number;
  muscleSoreness: number;
  mood: string;
  hrvScore?: number | null;
  restingHR?: number | null;
}): number {
  const moodScores: Record<string, number> = {
    great: 10,
    good: 8,
    okay: 5,
    tired: 3,
    stressed: 2,
  };

  const sleepScore = Math.min(data.sleepHours / 8, 1) * 10 * 0.15 +
    data.sleepQuality * 0.15;
  const energyMoodScore = (data.energyLevel * 0.075 + (moodScores[data.mood] || 5) * 0.075);
  const sorenessScore = (10 - data.muscleSoreness) * 0.1;
  const stressScore = (10 - data.stressLevel) * 0.05;
  const hrvScore = data.hrvScore ? Math.min(data.hrvScore / 100, 1) * 10 * 0.2 : 0;
  const hrvWeight = data.hrvScore ? 0 : 0.2;

  const rawScore = (sleepScore + energyMoodScore + sorenessScore + stressScore + hrvScore) * 10;
  const adjusted = data.hrvScore ? rawScore : rawScore / (1 - hrvWeight) * 0.85;

  return Math.round(Math.max(0, Math.min(100, adjusted)));
}

export function getRecommendation(score: number): string {
  if (score >= 80) return "TRAIN_HARD";
  if (score >= 60) return "MODERATE";
  if (score >= 40) return "LIGHT";
  return "REST";
}

export function formatDuration(minutes: number): string {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function getIntensityColor(intensity: string): string {
  switch (intensity) {
    case "high": return "text-red-500";
    case "moderate": return "text-yellow-500";
    case "low": return "text-blue-500";
    case "recovery": return "text-green-500";
    default: return "text-gray-500";
  }
}

export function getReadinessColor(score: number): string {
  if (score >= 80) return "#22c55e";
  if (score >= 60) return "#eab308";
  if (score >= 40) return "#f97316";
  return "#ef4444";
}

export function getRecommendationLabel(rec: string): string {
  switch (rec) {
    case "TRAIN_HARD": return "Full Send";
    case "MODERATE": return "Steady State";
    case "LIGHT": return "Easy Does It";
    case "REST": return "Recovery Day";
    default: return rec;
  }
}
