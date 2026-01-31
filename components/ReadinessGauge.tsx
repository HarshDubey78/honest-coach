"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { getReadinessColor } from "@/lib/utils/calculations";

interface ReadinessGaugeProps {
  score: number;
  recommendation: string;
  size?: "sm" | "md" | "lg";
}

const personalityMessages: Record<string, { label: string; subtitle: string }> = {
  TRAIN_HARD: { label: "FULL SEND", subtitle: "You're cleared for launch" },
  MODERATE: { label: "STEADY STATE", subtitle: "Smart training today" },
  LIGHT: { label: "EASY DOES IT", subtitle: "Movement is medicine" },
  REST: { label: "RECOVERY MODE", subtitle: "Your body called in a favor" },
};

export default function ReadinessGauge({ score, recommendation, size = "md" }: ReadinessGaugeProps) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const [counting, setCounting] = useState(true);
  const frameRef = useRef<number>(0);
  const color = getReadinessColor(score);
  const personality = personalityMessages[recommendation] || personalityMessages.MODERATE;

  const dimensions: Record<string, { size: number; stroke: number; fontSize: string; labelSize: string }> = {
    sm: { size: 120, stroke: 8, fontSize: "text-2xl", labelSize: "text-xs" },
    md: { size: 180, stroke: 10, fontSize: "text-4xl", labelSize: "text-sm" },
    lg: { size: 220, stroke: 12, fontSize: "text-5xl", labelSize: "text-base" },
  };

  const d = dimensions[size];
  const radius = (d.size - d.stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (animatedScore / 100) * circumference;

  // Animated counter
  useEffect(() => {
    setCounting(true);
    const duration = 1200;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const currentScore = Math.round(eased * score);
      setAnimatedScore(currentScore);

      if (progress < 1) {
        frameRef.current = requestAnimationFrame(animate);
      } else {
        setCounting(false);
      }
    };

    frameRef.current = requestAnimationFrame(animate);
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, [score]);

  const glowIntensity = score >= 80 ? "12px" : score >= 60 ? "8px" : "4px";
  const pulseClass = !counting && score >= 80 ? "animate-pulse" : "";

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: d.size, height: d.size }}>
        {/* Outer glow ring */}
        <div
          className={`absolute inset-0 rounded-full ${pulseClass}`}
          style={{
            boxShadow: `0 0 ${glowIntensity} ${color}40, inset 0 0 ${glowIntensity} ${color}10`,
          }}
        />

        <svg width={d.size} height={d.size} className="-rotate-90">
          {/* Background circle */}
          <circle
            cx={d.size / 2}
            cy={d.size / 2}
            r={radius}
            fill="none"
            stroke="#27272a"
            strokeWidth={d.stroke}
          />
          {/* Score arc */}
          <circle
            cx={d.size / 2}
            cy={d.size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={d.stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000 ease-out"
            style={{
              filter: `drop-shadow(0 0 ${glowIntensity} ${color}60)`,
            }}
          />
        </svg>

        {/* Center text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`${d.fontSize} font-bold tabular-nums`} style={{ color }}>
            {animatedScore}
          </span>
          <span className={`${d.labelSize} text-zinc-500 mt-0.5`}>/ 100</span>
        </div>
      </div>

      {/* Personality label */}
      <motion.div
        className="mt-4 text-center"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.0, duration: 0.4 }}
      >
        <span
          className="inline-block px-4 py-1.5 rounded-full text-sm font-bold tracking-wide uppercase"
          style={{
            backgroundColor: `${color}15`,
            color,
            boxShadow: `0 0 12px ${color}20`,
          }}
        >
          {personality.label}
        </span>
        <p className="text-xs text-zinc-500 mt-2">{personality.subtitle}</p>
      </motion.div>
    </div>
  );
}
