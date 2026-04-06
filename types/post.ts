export interface FeedMedia {
  type: "photo" | "video" | "animated_gif";
  previewUrl: string;
  url?: string;
  width?: number;
  height?: number;
  altText?: string;
  durationMillis?: number;
  videoUrl?: string;
}

export interface FeedArticle {
  title: string;
  previewText?: string;
  url?: string;
  coverImageUrl?: string;
  coverImageWidth?: number;
  coverImageHeight?: number;
}

export interface QuotedPost {
  id: string;
  accountName: string;
  handle: string;
  avatarUrl?: string;
  content: string;
  url?: string;
  media?: FeedMedia[];
  article?: FeedArticle;
}

export interface FeedPost {
  id: string;
  accountName: string;
  handle: string;
  avatarUrl?: string;
  content: string;
  createdAt: string;
  likes?: number;
  replies?: number;
  reposts?: number;
  url?: string;
  media?: FeedMedia[];
  article?: FeedArticle;
  quotedPost?: QuotedPost;
}
