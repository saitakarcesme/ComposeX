import { AccountAvatar } from "@/components/account-avatar";
import { ExternalLinkIcon } from "@/components/icons";
import { PostAttachments } from "@/components/post-attachments";
import type { QuotedPost } from "@/types/post";

interface QuotedPostCardProps {
  quotedPost?: QuotedPost;
  compact?: boolean;
}

export function QuotedPostCard({
  quotedPost,
  compact = false,
}: QuotedPostCardProps) {
  if (!quotedPost) {
    return null;
  }

  return (
    <div
      className={`rounded-[24px] border border-border bg-surface-muted px-4 py-4 ${
        compact ? "mt-3" : "mt-4"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <AccountAvatar
            name={quotedPost.accountName}
            avatarUrl={quotedPost.avatarUrl}
            size="sm"
          />
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-text-soft uppercase">
              Quoted post
            </p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <p className="text-[14px] font-semibold text-text-strong">
                {quotedPost.accountName}
              </p>
              <span className="text-[13px] text-text-soft">{quotedPost.handle}</span>
            </div>
          </div>
        </div>
        {quotedPost.url ? (
          <a
            href={quotedPost.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-text-soft transition hover:text-text-strong"
          >
            <ExternalLinkIcon className="h-3.5 w-3.5" />
            Open
          </a>
        ) : null}
      </div>

      {quotedPost.content ? (
        <p className="mt-3 text-[14px] leading-6 text-text-strong">
          {quotedPost.content}
        </p>
      ) : null}

      <PostAttachments
        article={quotedPost.article}
        media={quotedPost.media}
        compact
      />
    </div>
  );
}
