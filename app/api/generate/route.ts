import { NextResponse } from "next/server";

import { generateContentBundle } from "@/lib/gemini";
import type { GenerationApiRequest } from "@/types/generation";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Partial<GenerationApiRequest>;

    if (!body.selectedPost) {
      return NextResponse.json(
        { error: "Please select a post before generating." },
        { status: 400 },
      );
    }

    if (!body.tone || !body.language || !body.length) {
      return NextResponse.json(
        { error: "Missing generation settings." },
        { status: 400 },
      );
    }

    const response = await generateContentBundle(body as GenerationApiRequest);

    return NextResponse.json(response);
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Something went wrong while generating content.";

    return NextResponse.json(
      {
        error:
          message === "Missing GEMINI_API_KEY environment variable."
            ? "Server is missing GEMINI_API_KEY. Add it to your environment and restart the app."
            : message.includes("API key not valid") ||
                message.includes("API_KEY_INVALID")
              ? "Gemini rejected the API key. Update GEMINI_API_KEY in .env.local and restart the app."
            : "Generation failed. Please try again in a moment.",
      },
      { status: 500 },
    );
  }
}
