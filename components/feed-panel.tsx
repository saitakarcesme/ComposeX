import type { FeedPost } from "@/types/post";

import { RefreshIcon } from "@/components/icons";
import { PostCard } from "@/components/post-card";

interface FeedPanelProps {
  accounts: Array<{
    handle: string;
    accountName: string;
  }>;
  posts: FeedPost[];
  selectedHandle: string;
  selectedPostId: string | null;
  isRefreshing: boolean;
  statusLabel: string;
  feedError: string | null;
  onFilterChange: (handle: string) => void;
  onSelectPost: (post: FeedPost) => void;
  onRefresh: () => void;
}

export function FeedPanel({
  accounts,
  posts,
  selectedHandle,
  selectedPostId,
  isRefreshing,
  statusLabel,
  feedError,
  onFilterChange,
  onSelectPost,
  onRefresh,
}: FeedPanelProps) {
  return (
    <section className="flex min-h-0 flex-col border-r border-border/80 bg-surface-strong">
      <div className="sticky top-0 z-10 border-b border-border/80 bg-white/85 px-6 py-5 backdrop-blur-xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[26px] font-semibold tracking-tight text-text-strong">
              Feed
            </h2>
            <p className="mt-1 text-[13px] text-text-soft">
              Watch selected accounts and pick a post to write from.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="rounded-full border border-border bg-surface-muted px-3 py-1.5 text-[13px] text-text-soft">
              {posts.length} posts
            </div>
            <button
              type="button"
              onClick={onRefresh}
              disabled={isRefreshing}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-2 text-[13px] font-semibold text-text-strong transition hover:border-border-strong hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-55"
            >
              <RefreshIcon className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
              Refresh
            </button>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2 text-[12px] text-text-soft">
          <span className="rounded-full bg-slate-950/[0.06] px-3 py-1 font-medium">
            {statusLabel}
          </span>
          {feedError ? (
            <span className="text-[#9f2f3b]">{feedError}</span>
          ) : (
            <span>
              ComposeX is loading only real visible posts from X for the category
              matched accounts you selected.
            </span>
          )}
        </div>

        <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onFilterChange("All")}
            className={`rounded-full border px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition ${
              selectedHandle === "All"
                ? "border-brand bg-brand text-white"
                : "border-border bg-white text-text-soft hover:border-border-strong hover:text-text-strong"
            }`}
          >
            All Accounts
          </button>
          {accounts.map((account) => (
            <button
              key={account.handle}
              type="button"
              onClick={() => onFilterChange(account.handle)}
              className={`rounded-full border px-4 py-2 text-[13px] font-semibold whitespace-nowrap transition ${
                selectedHandle === account.handle
                  ? "border-brand bg-brand text-white"
                  : "border-border bg-white text-text-soft hover:border-border-strong hover:text-text-strong"
              }`}
            >
              {account.handle}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-scroll min-h-0 flex-1 overflow-y-auto px-5 py-5">
        <div className="space-y-3">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              isSelected={selectedPostId === post.id}
              onSelect={onSelectPost}
            />
          ))}

          {!posts.length ? (
            <div className="rounded-[28px] border border-dashed border-border bg-white/65 px-5 py-10 text-center text-[14px] text-text-soft">
              {isRefreshing
                ? "Loading real posts from X..."
                : feedError
                  ? "Live X posts could not be loaded for this view."
                  : selectedHandle === "All"
                    ? "No real X posts have loaded yet."
                    : "No real posts are loaded for this handle yet. Try refresh again."}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
