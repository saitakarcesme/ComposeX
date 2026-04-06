import { GoogleGenAI } from "@google/genai";

import {
  buildBundlePrompt,
  buildSingleOutputPrompt,
  generationJsonSchema,
  sanitizeGenerationResponse,
  systemInstruction,
} from "@/lib/prompts";
import type {
  GenerationApiRequest,
  GenerationResponse,
  OutputType,
} from "@/types/generation";

const MODEL_NAME = "gemini-2.5-flash";

function getClient() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("Missing GEMINI_API_KEY environment variable.");
  }

  return new GoogleGenAI({ apiKey });
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text) as Partial<GenerationResponse>;
  } catch {
    const cleaned = text.replace(/^```json\s*|\s*```$/g, "");
    return JSON.parse(cleaned) as Partial<GenerationResponse>;
  }
}

export async function generateContentBundle(
  request: GenerationApiRequest,
): Promise<GenerationResponse> {
  const client = getClient();
  const target = request.target ?? "both";

  const prompt =
    target === "both"
      ? buildBundlePrompt(request)
      : buildSingleOutputPrompt({
          request,
          target: target as OutputType,
          action: request.action ?? "regenerate",
          currentText: request.currentText,
        });

  const response = await client.models.generateContent({
    model: MODEL_NAME,
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.85,
      topP: 0.95,
      responseMimeType: "application/json",
      responseJsonSchema: generationJsonSchema,
    },
  });

  const parsed = sanitizeGenerationResponse(safeJsonParse(response.text ?? "{}"));

  if (target === "both") {
    return parsed;
  }

  return {
    reply:
      target === "reply"
        ? parsed.reply
        : request.currentOutputs?.reply?.trim() ?? "",
    originalPost:
      target === "originalPost"
        ? parsed.originalPost
        : request.currentOutputs?.originalPost?.trim() ?? "",
  };
}
