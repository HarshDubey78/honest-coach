"use client";

import { ShieldCheck } from "lucide-react";

export default function SafetyDisclaimer({ compact = false }: { compact?: boolean }) {
  if (compact) {
    return (
      <p className="text-xs text-zinc-600 text-center">
        Not medical advice. Consult a healthcare provider before starting any exercise program.
      </p>
    );
  }

  return (
    <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-4 flex gap-3">
      <ShieldCheck className="w-5 h-5 text-zinc-500 flex-shrink-0 mt-0.5" />
      <div>
        <p className="text-xs text-zinc-400 leading-relaxed">
          <strong className="text-zinc-300">Disclaimer:</strong> The Honest Coach provides
          fitness suggestions based on your self-reported data. This is not medical advice.
          Always consult a healthcare provider before starting any exercise program or if you
          have health concerns. Stop exercising if you experience pain, dizziness, or other
          warning signs.
        </p>
      </div>
    </div>
  );
}
