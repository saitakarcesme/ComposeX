import type { FeedPost } from "@/types/post";

export type Tone = "Professional" | "Witty" | "Sharp" | "Informative" | "Contrarian";
export type Language = "English" | "Turkish";
export type Length = "Short" | "Medium" | "Long";
export type OutputType = "reply" | "originalPost";
export type OutputRefinement = "regenerate" | "shorten" | "bolder" | "natural";

export interface GenerationRequest {
  selectedPost: FeedPost;
  tone: Tone;
  language: Language;
  length: Length;
}

export interface GenerationResponse {
  reply: string;
  originalPost: string;
}

export interface GenerationApiRequest extends GenerationRequest {
  target?: OutputType | "both";
  action?: OutputRefinement;
  currentOutputs?: Partial<GenerationResponse>;
  currentText?: string;
}
