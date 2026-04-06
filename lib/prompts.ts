import type {
  GenerationRequest,
  GenerationResponse,
  OutputRefinement,
  OutputType,
} from "@/types/generation";

const lengthGuide: Record<GenerationRequest["length"], string> = {
  Short: "Keep it tight: roughly 1 sentence or up to 140 characters when possible.",
  Medium: "Keep it concise but developed: around 1 to 3 short sentences.",
  Long: "Keep it substantial but post-ready: around 3 to 5 short sentences max.",
};

const toneGuide: Record<GenerationRequest["tone"], string> = {
  Professional: "Clear, credible, polished, and thoughtful.",
  Witty: "Smart and lightly playful, but never cheesy or try-hard.",
  Sharp: "Direct, punchy, confident, and high-signal.",
  Informative: "Useful, clear, and insight-led.",
  Contrarian: "Respectfully challenges default thinking with a strong point of view.",
};

const languageGuide: Record<GenerationRequest["language"], string> = {
  English: "Write naturally in English.",
  Turkish: "Write naturally in Turkish.",
};

export const generationJsonSchema = {
  type: "object",
  properties: {
    reply: {
      type: "string",
      description: "A natural reply to the selected X/Twitter post.",
    },
    originalPost: {
      type: "string",
      description:
        "A new standalone X/Twitter post inspired by the selected post topic without paraphrasing it.",
    },
  },
  required: ["reply", "originalPost"],
  additionalProperties: false,
} satisfies Record<string, unknown>;

export const systemInstruction = `You are an expert social media writer for X/Twitter.
Write concise, human, natural, post-ready content.
Do not sound generic, corporate, robotic, or AI-generated.
Avoid cheesy engagement bait, excessive emojis, and hashtags unless clearly useful.
The reply must respond to the post directly.
The original post must be inspired by the topic, but should not paraphrase or copy the source post.
Return only the requested JSON.`;

function formatSharedContext(request: GenerationRequest) {
  const { selectedPost, tone, language, length } = request;
  const mediaSummary = selectedPost.media?.length
    ? `${selectedPost.media.length} attached media item${selectedPost.media.length === 1 ? "" : "s"} (${selectedPost.media
        .map((item) => item.type)
        .join(", ")})`
    : null;
  const quoteSummary = selectedPost.quotedPost
    ? [
        `Quoted post: ${selectedPost.quotedPost.accountName} (${selectedPost.quotedPost.handle})`,
        selectedPost.quotedPost.content
          ? `Quoted text: ${selectedPost.quotedPost.content}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : null;
  const articleSummary = selectedPost.article
    ? [
        `Attached article title: ${selectedPost.article.title}`,
        selectedPost.article.previewText
          ? `Attached article preview: ${selectedPost.article.previewText}`
          : null,
      ]
        .filter(Boolean)
        .join("\n")
    : null;

  return [
    "Selected source post:",
    `Account: ${selectedPost.accountName} (${selectedPost.handle})`,
    `Post: ${selectedPost.content || "[No standalone text. Use the attached context below.]"}`,
    articleSummary,
    quoteSummary,
    mediaSummary ? `Attached media: ${mediaSummary}` : null,
    "",
    "Writing settings:",
    `Tone: ${tone} - ${toneGuide[tone]}`,
    `Language: ${language} - ${languageGuide[language]}`,
    `Length: ${length} - ${lengthGuide[length]}`,
    "",
    "Writing rules:",
    "- Sound like a real sharp person posting on X.",
    "- Keep the copy clean and easy to paste.",
    "- Do not mention that you were inspired by another post.",
    "- Avoid repeating the source wording unless a short phrase is necessary.",
  ]
    .filter(Boolean)
    .join("\n");
}

export function buildBundlePrompt(request: GenerationRequest) {
  return [
    formatSharedContext(request),
    "",
    "Generate both fields:",
    "- reply: a direct reply to the selected post",
    "- originalPost: a fresh standalone post with its own angle",
  ].join("\n");
}

export function buildSingleOutputPrompt(params: {
  request: GenerationRequest;
  target: OutputType;
  action: OutputRefinement;
  currentText?: string;
}) {
  const { request, target, action, currentText } = params;
  const targetLabel = target === "reply" ? "reply" : "original post";

  const actionLine =
    action === "regenerate"
      ? `Write a new ${targetLabel} from scratch.`
      : action === "shorten"
        ? `Rewrite the current ${targetLabel} to be shorter, tighter, and cleaner.`
        : action === "bolder"
          ? `Rewrite the current ${targetLabel} to be more opinionated, confident, and punchy while staying natural.`
          : `Rewrite the current ${targetLabel} to sound more human, relaxed, and natural.`;

  return [
    formatSharedContext(request),
    "",
    `Target output: ${targetLabel}`,
    `Requested action: ${action}`,
    actionLine,
    currentText ? `Current text to refine:\n${currentText}` : "",
    "",
    `Return JSON with both reply and originalPost. Only replace the ${targetLabel}; leave the other field as an empty string.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function sanitizeGenerationResponse(
  input: Partial<GenerationResponse> | null | undefined,
) {
  return {
    reply: input?.reply?.trim() ?? "",
    originalPost: input?.originalPost?.trim() ?? "",
  } satisfies GenerationResponse;
}
