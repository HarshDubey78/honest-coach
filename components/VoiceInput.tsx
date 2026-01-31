"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Mic } from "lucide-react";

interface VoiceInputProps {
  onResult: (transcript: string) => void;
  placeholder?: string;
  className?: string;
}

export default function VoiceInput({
  onResult,
  placeholder = "Tap to speak...",
  className = "",
}: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState("");
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  const stableOnResult = useCallback(onResult, [onResult]);

  useEffect(() => {
    const SR =
      typeof window !== "undefined"
        ? window.SpeechRecognition || window.webkitSpeechRecognition
        : null;

    if (!SR) return;
    setIsSupported(true);

    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = "en-US";

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = "";
      let finalTranscript = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t;
        } else {
          interimTranscript += t;
        }
      }

      if (interimTranscript) {
        setTranscript(interimTranscript);
      }

      if (finalTranscript) {
        setTranscript(finalTranscript);
        stableOnResult(finalTranscript);
        setIsListening(false);
      }
    };

    recognition.onerror = () => {
      setIsListening(false);
      setTranscript("");
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;

    return () => {
      recognition.abort();
    };
  }, [stableOnResult]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
      setIsListening(false);
    } else {
      setTranscript("");
      recognitionRef.current.start();
      setIsListening(true);
    }
  };

  if (!isSupported) return null;

  return (
    <div className={`relative ${className}`}>
      <button
        onClick={toggleListening}
        type="button"
        className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl font-medium transition-all duration-200 ${
          isListening
            ? "bg-red-500 text-white shadow-lg shadow-red-500/30 scale-105"
            : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white"
        }`}
      >
        {isListening ? (
          <>
            <div className="relative">
              <Mic className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-white rounded-full animate-ping" />
            </div>
            <span>Listening...</span>
          </>
        ) : (
          <>
            <Mic className="w-5 h-5" />
            <span>{placeholder}</span>
          </>
        )}
      </button>

      {isListening && transcript && (
        <div className="absolute top-full left-0 right-0 mt-2 p-3 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 text-sm z-10">
          <span className="text-zinc-500">Heard: </span>
          {transcript}
        </div>
      )}
    </div>
  );
}
