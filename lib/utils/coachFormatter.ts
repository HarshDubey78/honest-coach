/**
 * Post-processes coach messages to ensure they hit the right tone.
 * Use AFTER getting the Gemini response.
 */

export function formatCoachMessage(rawMessage: string, score: number): string {
  let message = rawMessage;

  const replacements: [RegExp, string][] = [
    [/Based on your data,?\s*/gi, ""],
    [/I would recommend/gi, "Here's the plan:"],
    [/It is recommended that/gi, ""],
    [/You should consider/gi, ""],
    [/It appears that/gi, ""],
    [/I suggest/gi, ""],
    [/Perhaps you could/gi, ""],
    [/It might be beneficial/gi, ""],
    [/optimal/gi, "best"],
    [/utilize/gi, "use"],
    [/implement/gi, "do"],
    [/sufficient/gi, "enough"],
    [/insufficient/gi, "not enough"],
    [/elevated/gi, "high"],
    [/diminished/gi, "low"],
    [/indicates/gi, "shows"],
    [/consequently/gi, "so"],
    [/however/gi, "but"],
    [/therefore/gi, "so"],
    [/additionally/gi, "also"],
    [/furthermore/gi, "plus"],
  ];

  for (const [pattern, replacement] of replacements) {
    message = message.replace(pattern, replacement);
  }

  // Ensure it starts strong
  if (message.match(/^(Your|Based|The|According)/i)) {
    const scorePrefix = getScorePrefix(score);
    message = `${scorePrefix} ${message}`;
  }

  message = message.trim();

  // Ensure it ends with confidence
  if (message.endsWith("?") || message.match(/(maybe|perhaps|might|could be)\s*\.?$/i)) {
    message = message.replace(/[?.]\s*$/, ".");
  }

  return message;
}

function getScorePrefix(score: number): string {
  if (score >= 85) return `${score}. Let's go.`;
  if (score >= 70) return `${score}. Solid.`;
  if (score >= 50) return `${score}. Okay, here's the deal.`;
  if (score >= 30) return `${score}. We need to talk.`;
  return `${score}. Full stop.`;
}

/**
 * Formats numbers in the message to be visually distinct.
 * Returns HTML-safe string with spans for styling.
 */
export function highlightNumbers(message: string): string {
  return message.replace(
    /(\d+\.?\d*)\s*(hours?|hrs?|h\b|%|points?|pts?|\/10|\/100)?/gi,
    '<span class="font-semibold text-white">$1$2</span>'
  );
}
