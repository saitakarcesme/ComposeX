export type ContentTopicId =
  | "ai"
  | "tech"
  | "startups"
  | "business"
  | "finance"
  | "politics"
  | "sports"
  | "gaming"
  | "crypto"
  | "design"
  | "marketing"
  | "entertainment"
  | "science"
  | "health"
  | "education";

export interface OnboardingProfile {
  selectedTopics: ContentTopicId[];
  selectedHandles: string[];
  completedAt: string;
}
