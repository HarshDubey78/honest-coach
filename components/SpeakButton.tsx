"use client";

import { useState, useEffect } from "react";
import { Volume2 } from "lucide-react";

interface SpeakButtonProps {
  text: string;
  className?: string;
}

export default function SpeakButton({ text, className = "" }: SpeakButtonProps) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported("speechSynthesis" in window);
  }, []);

  const speak = () => {
    if (!supported) return;

    window.speechSynthesis.cancel();

    if (isSpeaking) {
      setIsSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);

    const voices = window.speechSynthesis.getVoices();
    const preferredVoice = voices.find(
      (v) =>
        v.name.includes("Samantha") ||
        v.name.includes("Google") ||
        v.name.includes("Natural") ||
        v.lang.startsWith("en")
    );

    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }

    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  };

  if (!supported) return null;

  return (
    <button
      onClick={speak}
      className={`p-2 rounded-lg transition-all duration-200 ${
        isSpeaking
          ? "bg-emerald-500/20 text-emerald-400"
          : "bg-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-700"
      } ${className}`}
      title={isSpeaking ? "Stop speaking" : "Read aloud"}
    >
      <Volume2 className={`w-4 h-4 ${isSpeaking ? "animate-pulse" : ""}`} />
    </button>
  );
}
