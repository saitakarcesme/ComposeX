import Image from "next/image";

import { ExternalLinkIcon, PlayIcon } from "@/components/icons";
import { formatDurationMillis } from "@/lib/utils";
import type { FeedArticle, FeedMedia } from "@/types/post";

interface PostAttachmentsProps {
  article?: FeedArticle;
  media?: FeedMedia[];
  compact?: boolean;
}

export function PostAttachments({
  article,
  media,
  compact = false,
}: PostAttachmentsProps) {
  const attachmentMedia = media?.slice(0, 4) ?? [];

  if (!article && !attachmentMedia.length) {
    return null;
  }

  return (
    <div className={`space-y-3 ${compact ? "mt-3" : "mt-4"}`}>
      {article ? (
        <div className="overflow-hidden rounded-[24px] border border-border bg-surface-muted">
          {article.coverImageUrl ? (
            <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
              <Image
                src={article.coverImageUrl}
                alt={article.title}
                fill
                sizes="(max-width: 1024px) 100vw, 720px"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="space-y-2 px-4 py-4">
            <div className="flex items-center justify-between gap-3">
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold tracking-[0.18em] text-text-soft uppercase">
                Article
              </span>
              {article.url ? (
                <a
                  href={article.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-text-soft transition hover:text-text-strong"
                >
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                  View
                </a>
              ) : null}
            </div>
            <p className="text-[15px] font-semibold leading-6 text-text-strong">
              {article.title}
            </p>
            {article.previewText ? (
              <p className="text-[13px] leading-6 text-text-soft">
                {article.previewText}
              </p>
            ) : null}
          </div>
        </div>
      ) : null}

      {attachmentMedia.length ? (
        <div
          className={`grid gap-3 ${
            attachmentMedia.length > 1 ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {attachmentMedia.map((item) => {
            const duration = formatDurationMillis(item.durationMillis);
            const aspectRatio =
              item.width && item.height ? `${item.width} / ${item.height}` : "16 / 9";

            if ((item.type === "video" || item.type === "animated_gif") && item.videoUrl) {
              return (
                <div
                  key={`${item.type}-${item.previewUrl}`}
                  className="overflow-hidden rounded-[24px] border border-border bg-slate-950"
                >
                  <div className="relative">
                    <video
                      controls
                      playsInline
                      preload="none"
                      poster={item.previewUrl}
                      className="w-full"
                      style={{ aspectRatio }}
                    >
                      <source src={item.videoUrl} type="video/mp4" />
                    </video>
                    <div className="pointer-events-none absolute left-3 top-3 inline-flex items-center gap-2 rounded-full bg-[rgba(15,20,25,0.72)] px-3 py-1.5 text-[12px] font-semibold text-white">
                      <PlayIcon className="h-3.5 w-3.5" />
                      {item.type === "animated_gif" ? "GIF" : "Video"}
                    </div>
                    {duration ? (
                      <div className="pointer-events-none absolute bottom-3 left-3 rounded-full bg-[rgba(15,20,25,0.72)] px-2.5 py-1 text-[12px] font-semibold text-white">
                        {duration}
                      </div>
                    ) : null}
                  </div>
                </div>
              );
            }

            return (
              <div
                key={`${item.type}-${item.previewUrl}`}
                className="relative overflow-hidden rounded-[24px] border border-border bg-slate-100"
                style={{ aspectRatio }}
              >
                <Image
                  src={item.previewUrl}
                  alt={item.altText ?? "Post media"}
                  fill
                  sizes="(max-width: 1024px) 100vw, 520px"
                  className="object-cover"
                />
              </div>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
