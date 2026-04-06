import { AccountAvatar } from "@/components/account-avatar";
import {
  ExternalLinkIcon,
  HeartIcon,
  ReplyIcon,
  RepostIcon,
} from "@/components/icons";
import { PostAttachments } from "@/components/post-attachments";
import { QuotedPostCard } from "@/components/quoted-post-card";
import { formatCompactNumber, formatTimestamp } from "@/lib/utils";
import type { FeedPost } from "@/types/post";

interface PostCardProps {
  post: FeedPost;
  isSelected: boolean;
  onSelect: (post: FeedPost) => void;
}

export function PostCard({ post, isSelected, onSelect }: PostCardProps) {
  const postUrl =
    post.url ?? `https://x.com/${post.handle.replace(/^@/, "")}/status/${post.id}`;

  return (
    <article
      className={`group cursor-pointer rounded-[30px] border px-5 py-4 transition-all duration-200 ${
        isSelected
          ? "border-brand/45 bg-brand/[0.07] shadow-[0_14px_34px_rgba(29,155,240,0.12)]"
          : "border-border bg-white/80 hover:-translate-y-0.5 hover:border-border-strong hover:bg-white"
      }`}
      onClick={() => onSelect(post)}
      role="button"
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(post);
        }
      }}
    >
      <div className="flex items-start gap-3.5">
        <AccountAvatar name={post.accountName} avatarUrl={post.avatarUrl} />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <p className="truncate text-[15px] font-semibold text-text-strong">
                  {post.accountName}
                </p>
                <span className="truncate text-[14px] text-text-soft">
                  {post.handle}
                </span>
                <span className="text-[14px] text-text-soft">·</span>
                <p className="text-[13px] text-text-soft">
                  {formatTimestamp(post.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <a
                href={postUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-2 text-[13px] font-semibold text-text-strong transition hover:border-border-strong hover:bg-surface-muted"
                onClick={(event) => {
                  event.stopPropagation();
                }}
              >
                <ExternalLinkIcon className="h-4 w-4" />
                Open on X
              </a>
              <button
                type="button"
                className={`shrink-0 rounded-full px-4 py-2 text-[13px] font-semibold transition ${
                  isSelected
                    ? "bg-brand text-white"
                    : "bg-slate-950 text-white group-hover:bg-slate-800"
                }`}
                onClick={(event) => {
                  event.stopPropagation();
                  onSelect(post);
                }}
              >
                Use this
              </button>
            </div>
          </div>

          {post.content ? (
            <p className="mt-3 text-[15px] leading-7 text-text-strong">{post.content}</p>
          ) : null}

          <QuotedPostCard quotedPost={post.quotedPost} />
          <PostAttachments article={post.article} media={post.media} />

          <div className="mt-5 flex items-center gap-4 text-[13px] text-text-soft">
            <div className="flex items-center gap-1.5">
              <ReplyIcon className="h-4 w-4" />
              <span>{formatCompactNumber(post.replies)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <RepostIcon className="h-4 w-4" />
              <span>{formatCompactNumber(post.reposts)}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <HeartIcon className="h-4 w-4" />
              <span>{formatCompactNumber(post.likes)}</span>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
