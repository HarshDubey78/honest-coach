import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

export const geminiModel = genAI.getGenerativeModel({
  model: "gemini-2.0-flash-lite",
  generationConfig: {
    temperature: 0.7,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 2048,
  },
});

export async function generateJSON<T>(
  prompt: string,
  systemPrompt: string
): Promise<T> {
  const fullPrompt = `${systemPrompt}\n\n---\n\nUser Input:\n${prompt}\n\n---\n\nRespond ONLY with valid JSON. No markdown, no code blocks, no explanation.`;

  const result = await geminiModel.generateContent(fullPrompt);
  const response = result.response;
  const text = response.text();

  const cleanedText = text.replace(/```json\n?|\n?```/g, "").trim();

  return JSON.parse(cleanedText) as T;
}

export async function generateText(
  prompt: string,
  systemPrompt: string
): Promise<string> {
  const fullPrompt = `${systemPrompt}\n\n---\n\n${prompt}`;

  const result = await geminiModel.generateContent(fullPrompt);
  const response = result.response;
  return response.text();
}
