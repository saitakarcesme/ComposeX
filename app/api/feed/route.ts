import { NextResponse } from "next/server";

import { fetchTrackedFeed } from "@/lib/x-feed";
import { trackedAccounts } from "@/lib/tracked-accounts";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const FEED_CACHE_TTL_MS = 15 * 60 * 1000;

type FeedResponse = Awaited<ReturnType<typeof fetchTrackedFeed>>;

const feedCache = new Map<
  string,
  {
    data: FeedResponse;
    cachedAt: number;
  }
>();

function normalizeHandle(handle: string) {
  return (handle.startsWith("@") ? handle : `@${handle}`).toLowerCase();
}

function getFriendlyFeedError(error: unknown) {
  const message =
    error instanceof Error ? error.message.toLowerCase() : "unknown error";

  if (
    message.includes("connection closed") ||
    message.includes("live x connection was interrupted") ||
    message.includes("session closed") ||
    message.includes("target closed")
  ) {
    return "ComposeX temporarily lost its live X connection. Please try refresh again.";
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "Live X posts could not be loaded right now.";
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const handle = searchParams.get("handle");
  const handlesParam = searchParams.get("handles");
  const normalizedHandles = handlesParam
    ? Array.from(
        new Set(
          handlesParam
            .split(",")
            .map((value) => value.trim())
            .filter(Boolean)
            .map(normalizeHandle),
        ),
      )
    : handle
      ? [normalizeHandle(handle)]
      : [];
  const cacheKey = normalizedHandles.length
    ? normalizedHandles.slice().sort().join(",")
    : "__all__";

  try {
    const accounts = normalizedHandles.length
      ? trackedAccounts.filter(
          (account) => normalizedHandles.includes(account.handle.toLowerCase()),
        )
      : trackedAccounts;

    if (!accounts.length) {
      return NextResponse.json(
        { error: "Tracked account not found." },
        { status: 404 },
      );
    }

    const feed = await fetchTrackedFeed(accounts);

    feedCache.set(cacheKey, {
      data: feed,
      cachedAt: Date.now(),
    });

    for (const post of feed.posts) {
      feedCache.set(post.handle.toLowerCase(), {
        data: {
          ...feed,
          posts: [post],
        },
        cachedAt: Date.now(),
      });
    }

    return NextResponse.json(feed, {
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    const cachedEntry = feedCache.get(cacheKey);
    const isCacheFresh =
      cachedEntry && Date.now() - cachedEntry.cachedAt < FEED_CACHE_TTL_MS;

    if (isCacheFresh && cachedEntry) {
      return NextResponse.json(
        {
          ...cachedEntry.data,
          warning:
            "X is temporarily unavailable. Showing the last successful live refresh.",
        },
        {
          headers: {
            "Cache-Control": "no-store",
          },
        },
      );
    }

    return NextResponse.json(
      {
        error: getFriendlyFeedError(error),
      },
      { status: 502 },
    );
  }
}
