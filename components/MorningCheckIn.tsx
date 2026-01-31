"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Moon, Heart, Brain, CheckCircle, ArrowRight, ArrowLeft } from "lucide-react";
import Button from "./ui/Button";
import Slider from "./ui/Slider";
import Card from "./ui/Card";
import VoiceInput from "./VoiceInput";

interface CheckInFormData {
  sleepHours: number;
  sleepQuality: number;
  hrvScore?: number;
  restingHR?: number;
  energyLevel: number;
  stressLevel: number;
  muscleSoreness: number;
  mood: string;
  timeAvailable: number;
}

interface MorningCheckInProps {
  onSubmit: (data: CheckInFormData) => void;
  isLoading?: boolean;
}

const MOODS = [
  { value: "great", emoji: "\u{1F525}", label: "Great" },
  { value: "good", emoji: "\u{1F60A}", label: "Good" },
  { value: "okay", emoji: "\u{1F610}", label: "Okay" },
  { value: "tired", emoji: "\u{1F634}", label: "Tired" },
  { value: "stressed", emoji: "\u{1F62B}", label: "Stressed" },
];

const STEPS = ["Sleep", "Body", "Mind", "Review"];

export default function MorningCheckIn({ onSubmit, isLoading }: MorningCheckInProps) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<CheckInFormData>({
    sleepHours: 7,
    sleepQuality: 7,
    energyLevel: 6,
    stressLevel: 4,
    muscleSoreness: 3,
    mood: "good",
    timeAvailable: 45,
  });

  const update = (field: keyof CheckInFormData, value: number | string) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const next = () => setStep((s) => Math.min(s + 1, 3));
  const prev = () => setStep((s) => Math.max(s - 1, 0));

  const handleSubmit = () => {
    onSubmit(data);
  };

  const icons = [Moon, Heart, Brain, CheckCircle];

  return (
    <div className="max-w-lg mx-auto">
      {/* Progress bar */}
      <div className="flex items-center gap-2 mb-8">
        {STEPS.map((s, i) => {
          const Icon = icons[i];
          return (
            <div key={s} className="flex-1 flex items-center gap-2">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs transition-all ${
                  i <= step
                    ? "bg-emerald-500 text-white"
                    : "bg-zinc-800 text-zinc-500"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>
              {i < 3 && (
                <div
                  className={`flex-1 h-0.5 rounded-full transition-all ${
                    i < step ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.2 }}
        >
          {/* Step 0: Sleep */}
          {step === 0 && (
            <Card variant="glass" padding="lg">
              <div className="space-y-1 mb-6">
                <h2 className="text-xl font-bold text-zinc-100">How did you sleep?</h2>
                <p className="text-sm text-zinc-400">Sleep is the #1 recovery factor</p>
              </div>
              <div className="space-y-6">
                <Slider
                  label="Hours of sleep"
                  value={data.sleepHours}
                  onChange={(v) => update("sleepHours", v)}
                  min={0}
                  max={12}
                  step={0.5}
                  valueLabel="hrs"
                />
                <Slider
                  label="Sleep quality"
                  value={data.sleepQuality}
                  onChange={(v) => update("sleepQuality", v)}
                  min={1}
                  max={10}
                />
              </div>
            </Card>
          )}

          {/* Step 1: Body */}
          {step === 1 && (
            <Card variant="glass" padding="lg">
              <div className="space-y-1 mb-6">
                <h2 className="text-xl font-bold text-zinc-100">How does your body feel?</h2>
                <p className="text-sm text-zinc-400">Be honest — the coach needs real data</p>
              </div>
              <div className="space-y-6">
                <Slider
                  label="Energy level"
                  value={data.energyLevel}
                  onChange={(v) => update("energyLevel", v)}
                  min={1}
                  max={10}
                />
                <Slider
                  label="Muscle soreness"
                  value={data.muscleSoreness}
                  onChange={(v) => update("muscleSoreness", v)}
                  min={1}
                  max={10}
                />
                <Slider
                  label="Time available for workout"
                  value={data.timeAvailable}
                  onChange={(v) => update("timeAvailable", v)}
                  min={15}
                  max={90}
                  step={5}
                  valueLabel="min"
                />
              </div>
            </Card>
          )}

          {/* Step 2: Mind */}
          {step === 2 && (
            <Card variant="glass" padding="lg">
              <div className="space-y-1 mb-6">
                <h2 className="text-xl font-bold text-zinc-100">What&apos;s your headspace?</h2>
                <p className="text-sm text-zinc-400">Mental state affects physical performance</p>
              </div>
              <div className="space-y-6">
                <Slider
                  label="Stress level"
                  value={data.stressLevel}
                  onChange={(v) => update("stressLevel", v)}
                  min={1}
                  max={10}
                />
                <div>
                  <label className="block text-sm font-medium text-zinc-300 mb-3">
                    Overall mood
                  </label>
                  <div className="flex gap-2">
                    {MOODS.map((mood) => (
                      <button
                        key={mood.value}
                        onClick={() => update("mood", mood.value)}
                        className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl border transition-all ${
                          data.mood === mood.value
                            ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-400"
                            : "bg-zinc-800/50 border-zinc-700/50 text-zinc-400 hover:border-zinc-600"
                        }`}
                      >
                        <span className="text-xl">{mood.emoji}</span>
                        <span className="text-xs font-medium">{mood.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="mt-3">
                    <p className="text-zinc-500 text-xs mb-2">Or describe how you feel:</p>
                    <VoiceInput
                      placeholder="Tell me how you feel..."
                      onResult={(transcript) => {
                        const lower = transcript.toLowerCase();
                        if (lower.includes("great") || lower.includes("amazing") || lower.includes("awesome")) {
                          update("mood", "great");
                        } else if (lower.includes("tired") || lower.includes("exhausted") || lower.includes("sleepy")) {
                          update("mood", "tired");
                        } else if (lower.includes("stressed") || lower.includes("anxious") || lower.includes("overwhelmed")) {
                          update("mood", "stressed");
                        } else if (lower.includes("good") || lower.includes("fine")) {
                          update("mood", "good");
                        } else {
                          update("mood", "okay");
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
            </Card>
          )}

          {/* Step 3: Review */}
          {step === 3 && (
            <Card variant="glass" padding="lg">
              <div className="space-y-1 mb-6">
                <h2 className="text-xl font-bold text-zinc-100">Check-in summary</h2>
                <p className="text-sm text-zinc-400">Review before the coach analyzes</p>
              </div>
              <div className="space-y-3">
                <SummaryRow label="Sleep" value={`${data.sleepHours}hrs, quality ${data.sleepQuality}/10`} />
                <SummaryRow label="Energy" value={`${data.energyLevel}/10`} />
                <SummaryRow label="Soreness" value={`${data.muscleSoreness}/10`} />
                <SummaryRow label="Stress" value={`${data.stressLevel}/10`} />
                <SummaryRow
                  label="Mood"
                  value={MOODS.find((m) => m.value === data.mood)?.label || data.mood}
                />
                <SummaryRow label="Time available" value={`${data.timeAvailable} min`} />
              </div>
            </Card>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex justify-between mt-6">
        {step > 0 ? (
          <Button variant="ghost" onClick={prev}>
            <ArrowLeft className="w-4 h-4 mr-1" /> Back
          </Button>
        ) : (
          <div />
        )}
        {step < 3 ? (
          <Button onClick={next}>
            Next <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        ) : (
          <Button onClick={handleSubmit} loading={isLoading}>
            {isLoading ? "Analyzing..." : "Get My Plan"}
          </Button>
        )}
      </div>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between items-center py-2 border-b border-zinc-800 last:border-0">
      <span className="text-sm text-zinc-400">{label}</span>
      <span className="text-sm font-medium text-zinc-200">{value}</span>
    </div>
  );
}
