"use client";

import { Clock, Flame, Dumbbell, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import Badge from "./ui/Badge";
import type { WorkoutPlan } from "@/lib/store/appStore";

interface WorkoutCardProps {
  workout: WorkoutPlan;
  showExercises?: boolean;
}

export default function WorkoutCard({ workout, showExercises = true }: WorkoutCardProps) {
  const [expanded, setExpanded] = useState(showExercises);

  const intensityBadge: Record<string, "success" | "warning" | "danger" | "info"> = {
    high: "danger",
    moderate: "warning",
    low: "info",
    recovery: "success",
  };

  const typeBadge: Record<string, "success" | "warning" | "danger" | "info"> = {
    strength: "danger",
    cardio: "warning",
    mobility: "info",
    rest: "success",
  };

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      {/* Header */}
      <div className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="text-lg font-bold text-zinc-100">{workout.title}</h3>
            <div className="flex items-center gap-3 mt-1.5">
              <span className="flex items-center gap-1 text-sm text-zinc-400">
                <Clock className="w-3.5 h-3.5" />
                {workout.duration} min
              </span>
              <Badge variant={typeBadge[workout.type] || "default"} size="sm">
                {workout.type}
              </Badge>
              <Badge variant={intensityBadge[workout.intensity] || "default"} size="sm">
                {workout.intensity}
              </Badge>
            </div>
          </div>
          <Dumbbell className="w-6 h-6 text-zinc-600" />
        </div>

        {workout.coachNote && (
          <p className="text-sm text-zinc-400 italic mt-2">
            &ldquo;{workout.coachNote}&rdquo;
          </p>
        )}
      </div>

      {/* Exercises toggle */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full px-5 py-2.5 flex items-center justify-between border-t border-zinc-800 hover:bg-zinc-800/50 transition-colors"
      >
        <span className="text-sm font-medium text-zinc-300">
          {workout.mainWorkout.length} exercises
        </span>
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-zinc-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-500" />
        )}
      </button>

      {expanded && (
        <div className="px-5 pb-5 space-y-4">
          {/* Warmup */}
          {workout.warmup.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                Warmup
              </h4>
              {workout.warmup.map((w, i) => (
                <div key={i} className="flex justify-between py-1.5 text-sm">
                  <span className="text-zinc-300">{w.exercise}</span>
                  <span className="text-zinc-500">{w.duration}</span>
                </div>
              ))}
            </div>
          )}

          {/* Main Workout */}
          <div>
            <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
              Main Workout
            </h4>
            <div className="space-y-2">
              {workout.mainWorkout.map((ex, i) => (
                <div
                  key={i}
                  className="bg-zinc-800/50 rounded-xl p-3 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-400">
                      {i + 1}
                    </span>
                    <div>
                      <p className="text-sm font-medium text-zinc-200">{ex.exercise}</p>
                      {ex.notes && (
                        <p className="text-xs text-zinc-500 mt-0.5">{ex.notes}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right text-xs text-zinc-400">
                    <p>{ex.sets} x {ex.reps}</p>
                    <p className="text-zinc-500">Rest: {ex.rest}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Cooldown */}
          {workout.cooldown.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider mb-2">
                Cooldown
              </h4>
              {workout.cooldown.map((c, i) => (
                <div key={i} className="flex justify-between py-1.5 text-sm">
                  <span className="text-zinc-300">{c.exercise}</span>
                  <span className="text-zinc-500">{c.duration}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
