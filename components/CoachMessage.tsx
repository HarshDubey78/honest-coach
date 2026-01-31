"use client";

import { useState, useEffect } from "react";
import { MessageCircle, ChevronDown, ChevronUp } from "lucide-react";
import SpeakButton from "./SpeakButton";
import { formatCoachMessage, highlightNumbers } from "@/lib/utils/coachFormatter";

interface CoachMessageProps {
  message: string;
  score?: number;
  animate?: boolean;
  expandable?: boolean;
  detailedReasoning?: string;
}

export default function CoachMessage({
  message,
  score,
  animate = true,
  expandable = false,
  detailedReasoning,
}: CoachMessageProps) {
  const formattedMessage = score != null ? formatCoachMessage(message, score) : message;
  const htmlMessage = highlightNumbers(formattedMessage);

  const [displayedText, setDisplayedText] = useState(animate ? "" : formattedMessage);
  const [isExpanded, setIsExpanded] = useState(false);
  const [doneTyping, setDoneTyping] = useState(!animate);

  useEffect(() => {
    if (!animate) {
      setDisplayedText(formattedMessage);
      setDoneTyping(true);
      return;
    }
    let i = 0;
    const interval = setInterval(() => {
      if (i < formattedMessage.length) {
        setDisplayedText(formattedMessage.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setDoneTyping(true);
      }
    }, 15);
    return () => clearInterval(interval);
  }, [formattedMessage, animate]);

  return (
    <div className="flex gap-3">
      <div className="flex-shrink-0 w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
        <MessageCircle className="w-4 h-4 text-emerald-400" />
      </div>
      <div className="flex-1 space-y-2">
        <div className="bg-zinc-800/50 border border-zinc-700/50 rounded-2xl rounded-tl-sm px-4 py-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-emerald-400 font-medium">THE HONEST COACH</span>
            {doneTyping && <SpeakButton text={formattedMessage} />}
          </div>
          {doneTyping ? (
            <p
              className="text-zinc-200 text-sm leading-relaxed"
              dangerouslySetInnerHTML={{ __html: htmlMessage }}
            />
          ) : (
            <p className="text-zinc-200 text-sm leading-relaxed">
              {displayedText}
              <span className="inline-block w-1.5 h-4 bg-emerald-400 ml-0.5 animate-pulse" />
            </p>
          )}
        </div>
        {expandable && detailedReasoning && doneTyping && (
          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="flex items-center gap-1 text-xs text-zinc-500 hover:text-zinc-300 transition-colors ml-1"
          >
            {isExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            {isExpanded ? "Hide reasoning" : "Why this recommendation?"}
          </button>
        )}
        {isExpanded && detailedReasoning && (
          <div className="bg-zinc-800/30 border border-zinc-700/30 rounded-xl px-4 py-3 ml-1">
            <p className="text-xs text-zinc-400 leading-relaxed">{detailedReasoning}</p>
          </div>
        )}
      </div>
    </div>
  );
}
