import { AccountAvatar } from "@/components/account-avatar";
import type {
  GenerationResponse,
  Length,
  Language,
  OutputRefinement,
  OutputType,
  Tone,
} from "@/types/generation";
import type { FeedPost } from "@/types/post";

import { ArrowTrendIcon, ExternalLinkIcon, SparkIcon } from "@/components/icons";
import { ControlBar } from "@/components/control-bar";
import { OutputCard } from "@/components/output-card";
import { PostAttachments } from "@/components/post-attachments";
import { QuotedPostCard } from "@/components/quoted-post-card";
import { formatTimestamp } from "@/lib/utils";

interface GeneratePanelProps {
  selectedPost: FeedPost | null;
  tone: Tone;
  language: Language;
  length: Length;
  outputs: GenerationResponse;
  copiedOutput: OutputType | null;
  error: string | null;
  isGenerating: boolean;
  outputLoading: Partial<Record<OutputType, boolean>>;
  onToneChange: (tone: Tone) => void;
  onLanguageChange: (language: Language) => void;
  onLengthChange: (length: Length) => void;
  onGenerate: () => void;
  onCopy: (target: OutputType) => void;
  onRegenerate: (target: OutputType) => void;
  onRefine: (
    target: OutputType,
    action: Exclude<OutputRefinement, "regenerate">,
  ) => void;
}

export function GeneratePanel({
  selectedPost,
  tone,
  language,
  length,
  outputs,
  copiedOutput,
  error,
  isGenerating,
  outputLoading,
  onToneChange,
  onLanguageChange,
  onLengthChange,
  onGenerate,
  onCopy,
  onRegenerate,
  onRefine,
}: GeneratePanelProps) {
  const selectedPostUrl = selectedPost
    ? selectedPost.url ??
      `https://x.com/${selectedPost.handle.replace(/^@/, "")}/status/${selectedPost.id}`
    : null;

  return (
    <section className="flex min-h-0 flex-col bg-white/80">
      <div className="sticky top-0 z-10 border-b border-border/80 bg-white/85 px-6 py-5 backdrop-blur-xl">
        <h2 className="text-[26px] font-semibold tracking-tight text-text-strong">
          Generate
        </h2>
        <p className="mt-1 text-[13px] text-text-soft">
          Turn the selected post into a reply and an original post.
        </p>
      </div>

      <div className="panel-scroll subtle-grid min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="mx-auto max-w-[860px] space-y-5">
          <div className="rounded-[32px] border border-border bg-white px-5 py-5 shadow-[0_20px_50px_rgba(15,20,25,0.05)]">
            <div className="flex items-start gap-4">
              {selectedPost ? (
                <AccountAvatar
                  name={selectedPost.accountName}
                  avatarUrl={selectedPost.avatarUrl}
                  size="lg"
                />
              ) : (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-950 text-white">
                  <ArrowTrendIcon className="h-5 w-5" />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-[19px] font-semibold tracking-tight text-text-strong">
                    Selected context
                  </h3>
                  {selectedPost ? (
                    <>
                      <span className="rounded-full bg-brand/[0.1] px-3 py-1 text-[12px] font-semibold text-brand">
                        {selectedPost.handle}
                      </span>
                      <span className="text-[13px] text-text-soft">
                        {formatTimestamp(selectedPost.createdAt)}
                      </span>
                    </>
                  ) : null}
                </div>
                {selectedPost ? (
                  <>
                    {selectedPost.content ? (
                      <p className="mt-3 text-[15px] leading-7 text-text-strong">
                        {selectedPost.content}
                      </p>
                    ) : null}
                    <div className="mt-3 flex flex-wrap items-center gap-3">
                      <p className="text-[13px] text-text-soft">
                        {selectedPost.accountName}
                      </p>
                      {selectedPostUrl ? (
                        <a
                          href={selectedPostUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-2 text-[13px] font-semibold text-text-strong transition hover:border-border-strong hover:bg-surface-muted"
                        >
                          <ExternalLinkIcon className="h-4 w-4" />
                          Open on X
                        </a>
                      ) : null}
                    </div>
                    <QuotedPostCard quotedPost={selectedPost.quotedPost} compact />
                    <PostAttachments
                      article={selectedPost.article}
                      media={selectedPost.media}
                      compact
                    />
                  </>
                ) : (
                  <div className="mt-4 rounded-[24px] border border-dashed border-border bg-surface-muted px-4 py-5 text-[14px] leading-7 text-text-soft">
                    Pick a post from the feed to unlock reply and original post generation.
                  </div>
                )}
              </div>
            </div>
          </div>

          <ControlBar
            tone={tone}
            language={language}
            length={length}
            disabled={!selectedPost}
            onToneChange={onToneChange}
            onLanguageChange={onLanguageChange}
            onLengthChange={onLengthChange}
            onGenerate={onGenerate}
            isGenerating={isGenerating}
          />

          {error ? (
            <div className="rounded-[24px] border border-[rgba(216,76,87,0.28)] bg-[rgba(216,76,87,0.08)] px-4 py-3 text-[14px] text-[#9f2f3b]">
              {error}
            </div>
          ) : null}

          <div className="grid gap-5 xl:grid-cols-2">
            <OutputCard
              title="Reply"
              value={outputs.reply}
              placeholder="Your generated reply will appear here."
              copied={copiedOutput === "reply"}
              isLoading={Boolean(outputLoading.reply) || isGenerating}
              disabled={!selectedPost}
              onCopy={() => onCopy("reply")}
              onRegenerate={() => onRegenerate("reply")}
              onRefine={(action) => onRefine("reply", action)}
            />
            <OutputCard
              title="Original Post"
              value={outputs.originalPost}
              placeholder="Your generated original post will appear here."
              copied={copiedOutput === "originalPost"}
              isLoading={Boolean(outputLoading.originalPost) || isGenerating}
              disabled={!selectedPost}
              onCopy={() => onCopy("originalPost")}
              onRegenerate={() => onRegenerate("originalPost")}
              onRefine={(action) => onRefine("originalPost", action)}
            />
          </div>

          <div className="flex items-center gap-3 rounded-[28px] border border-border bg-white px-5 py-4 text-[14px] text-text-soft shadow-[0_16px_40px_rgba(15,20,25,0.05)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand/[0.1] text-brand">
              <SparkIcon className="h-5 w-5" />
            </div>
            <p className="leading-6">
              ComposeX is a writing copilot. Copy what you like and publish it on X
              manually. No posting API, no automation, no scheduling. Made by ISA.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
