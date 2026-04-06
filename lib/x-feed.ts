import fs from "node:fs";

import puppeteer, { type Browser, type Page } from "puppeteer-core";

import type { TrackedAccount } from "@/lib/tracked-accounts";
import type { FeedPost } from "@/types/post";

const DEFAULT_EXECUTABLE_PATHS = [
  process.env.PUPPETEER_EXECUTABLE_PATH,
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Chromium.app/Contents/MacOS/Chromium",
].filter(Boolean) as string[];

const BOOTSTRAP_URL = "https://x.com/OpenAI";
const BOOTSTRAP_TIMEOUT_MS = 18000;
const MAX_POSTS_PER_ACCOUNT = 1;
const MAX_TOTAL_POSTS = 60;
const REQUEST_CONCURRENCY = 12;
const RETRY_REQUEST_CONCURRENCY = 4;

const X_BEARER_TOKEN =
  "AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA";
const USER_BY_SCREEN_NAME_QUERY_ID = "IGgvgiOx4QZndDHuD3x9TQ";
const USER_TWEETS_QUERY_ID = "x3B_xLqC0yZawOB7WQhaVQ";

interface FeedFetchResult {
  posts: FeedPost[];
  source: "live";
  refreshedAt: string;
  warning?: string;
}

function getExecutablePath() {
  const executablePath = DEFAULT_EXECUTABLE_PATHS.find((path) => fs.existsSync(path));

  if (!executablePath) {
    throw new Error(
      "No Chrome executable found. Set PUPPETEER_EXECUTABLE_PATH to a local Chrome or Chromium binary.",
    );
  }

  return executablePath;
}

async function launchBrowser() {
  return puppeteer.launch({
    executablePath: getExecutablePath(),
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  });
}

function normalizeFeedError(error: unknown) {
  const fallback = new Error("Live X posts could not be loaded right now.");

  if (!(error instanceof Error)) {
    return fallback;
  }

  const normalizedMessage = error.message.trim().toLowerCase();

  if (
    normalizedMessage.includes("connection closed") ||
    normalizedMessage.includes("session closed") ||
    normalizedMessage.includes("target closed") ||
    normalizedMessage.includes("browser has disconnected")
  ) {
    return new Error("Live X connection was interrupted. ComposeX can retry.");
  }

  return error;
}

async function closeQuietly(resource: Page | Browser | null | undefined) {
  if (!resource) {
    return;
  }

  try {
    await resource.close();
  } catch {
    // Ignore cleanup errors from stale browser sessions.
  }
}

async function createBootstrapPage(browser: Browser) {
  const page = await browser.newPage();

  await page.setViewport({ width: 1280, height: 900 });
  await page.setUserAgent(
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/135.0.0.0 Safari/537.36",
  );
  await page.setRequestInterception(true);
  page.on("request", (request) => {
    const resourceType = request.resourceType();

    if (["image", "media", "font"].includes(resourceType)) {
      void request.abort();
      return;
    }

    void request.continue();
  });

  await page.goto(BOOTSTRAP_URL, {
    waitUntil: "domcontentloaded",
    timeout: BOOTSTRAP_TIMEOUT_MS,
  });

  await page.waitForFunction(
    () => {
      return document.cookie.includes("gt=");
    },
    {
      timeout: BOOTSTRAP_TIMEOUT_MS,
    },
  );

  return page;
}

export async function fetchTrackedFeed(
  accounts: TrackedAccount[],
): Promise<FeedFetchResult> {
  const refreshedAt = new Date().toISOString();
  let lastError: Error | null = null;

  for (let attempt = 0; attempt < 2; attempt += 1) {
    let browser: Browser | null = null;
    let page: Page | null = null;

    try {
      browser = await launchBrowser();
      page = await createBootstrapPage(browser);
      const result = await page.evaluate(
        async ({
          accounts,
          bearerToken,
          userByScreenNameQueryId,
          userTweetsQueryId,
          requestConcurrency,
          retryRequestConcurrency,
          maxPostsPerAccount,
        }) => {
        type MediaVariant = {
          bitrate?: number;
          content_type?: string;
          url?: string;
        };

        type MediaEntity = {
          type?: "photo" | "video" | "animated_gif";
          media_key?: string;
          media_url_https?: string;
          expanded_url?: string;
          ext_alt_text?: string;
          original_info?: {
            height?: number;
            width?: number;
          };
          video_info?: {
            duration_millis?: number;
            variants?: MediaVariant[];
          };
        };

        type TweetLegacy = {
          created_at?: string;
          full_text?: string;
          reply_count?: number;
          retweet_count?: number;
          favorite_count?: number;
          in_reply_to_status_id_str?: string | null;
          entities?: {
            urls?: Array<{
              expanded_url?: string;
            }>;
            media?: MediaEntity[];
          };
          extended_entities?: {
            media?: MediaEntity[];
          };
        };

        type TweetUserResult = {
          avatar?: {
            image_url?: string;
          };
          core?: {
            name?: string;
            screen_name?: string;
          };
          legacy?: {
            name?: string;
            screen_name?: string;
            profile_image_url_https?: string;
          };
        };

        type TweetPayload = {
          rest_id?: string;
          core?: {
            user_results?: {
              result?: TweetUserResult;
            };
          };
          legacy?: TweetLegacy;
          note_tweet?: {
            note_tweet_results?: {
              result?: {
                text?: string;
              };
            };
          };
          article?: {
            article_results?: {
              result?: {
                title?: string;
                preview_text?: string;
                rest_id?: string;
                cover_media?: {
                  media_info?: {
                    original_img_url?: string;
                    original_img_width?: number;
                    original_img_height?: number;
                  };
                };
              };
            };
          };
          quoted_status_result?: {
            result?: TweetPayload & {
              tweet?: TweetPayload;
            };
          };
        };

        type TimelineEntry = {
          content?: {
            itemContent?: {
              tweet_results?: {
                result?: TweetPayload & {
                  tweet?: TweetPayload;
                };
              };
            };
          };
        };

        const guestToken = document.cookie.match(/(?:^|; )gt=([^;]+)/)?.[1] ?? "";

        if (!guestToken) {
          throw new Error("X guest token could not be initialized.");
        }

        async function xFetch(path: string) {
          const response = await fetch(path, {
            credentials: "include",
            headers: {
              authorization: `Bearer ${bearerToken}`,
              "x-guest-token": guestToken,
              "x-twitter-active-user": "yes",
              "x-twitter-client-language": "en",
            },
          });

          if (!response.ok) {
            throw new Error(`X request failed with ${response.status}.`);
          }

          return response.json();
        }

        function cleanTweetText(text: string | undefined) {
          if (!text) {
            return "";
          }

          return text
            .replace(/https:\/\/t\.co\/[A-Za-z0-9]+(?=\s|$)/g, "")
            .replace(/[ \t]+\n/g, "\n")
            .replace(/\n{3,}/g, "\n\n")
            .trim();
        }

        function getUserMetadata(
          tweet: TweetPayload | undefined,
          fallbackAccount: {
            accountName: string;
            handle: string;
            avatarUrl?: string;
          },
        ) {
          const user = tweet?.core?.user_results?.result;
          const userCore = user?.core;
          const userLegacy = user?.legacy;
          const handle =
            userCore?.screen_name ?? userLegacy?.screen_name ?? fallbackAccount.handle;
          const accountName =
            userCore?.name ?? userLegacy?.name ?? fallbackAccount.accountName;
          const avatarUrl =
            user?.avatar?.image_url ??
            userLegacy?.profile_image_url_https ??
            fallbackAccount.avatarUrl;

          return {
            accountName,
            handle: handle.startsWith("@") ? handle : `@${handle}`,
            avatarUrl,
          };
        }

        function resolveTweetText(tweet: TweetPayload | undefined) {
          const noteText = tweet?.note_tweet?.note_tweet_results?.result?.text;
          const legacyText = tweet?.legacy?.full_text;
          return cleanTweetText(noteText ?? legacyText);
        }

        function pickBestVideoUrl(media: MediaEntity) {
          const variants = media.video_info?.variants ?? [];
          const mp4Variants = variants.filter(
            (variant) =>
              variant.content_type === "video/mp4" && typeof variant.url === "string",
          );

          if (!mp4Variants.length) {
            return undefined;
          }

          return mp4Variants.sort(
            (left, right) => (right.bitrate ?? 0) - (left.bitrate ?? 0),
          )[0]?.url;
        }

        function parseMedia(tweet: TweetPayload | undefined) {
          const mediaEntries =
            tweet?.legacy?.extended_entities?.media ??
            tweet?.legacy?.entities?.media ??
            [];
          const seenMediaKeys = new Set<string>();

          return mediaEntries
            .map((media) => {
              if (!media.media_key || seenMediaKeys.has(media.media_key)) {
                return null;
              }

              seenMediaKeys.add(media.media_key);

              if (!media.media_url_https) {
                return null;
              }

              return {
                type: media.type ?? "photo",
                previewUrl: media.media_url_https,
                url: media.expanded_url,
                width: media.original_info?.width,
                height: media.original_info?.height,
                altText: media.ext_alt_text,
                durationMillis: media.video_info?.duration_millis,
                videoUrl:
                  media.type === "video" || media.type === "animated_gif"
                    ? pickBestVideoUrl(media)
                    : undefined,
              };
            })
            .filter((media) => media !== null);
        }

        function parseArticle(tweet: TweetPayload | undefined) {
          const article = tweet?.article?.article_results?.result;

          if (!article) {
            return undefined;
          }

          const title = article.title?.trim() ?? "";
          const previewText = article.preview_text?.trim() ?? "";

          if (!title && !previewText) {
            return undefined;
          }

          const articleUrl = tweet?.legacy?.entities?.urls?.find((entry) =>
            entry.expanded_url?.includes("/i/article/"),
          )?.expanded_url;
          const normalizedArticleUrl = articleUrl?.replace(/^http:\/\//, "https://");
          const coverMedia = article.cover_media?.media_info;

          return {
            title: title || previewText,
            previewText: previewText || undefined,
            url:
              normalizedArticleUrl ??
              (article.rest_id ? `https://x.com/i/article/${article.rest_id}` : undefined),
            coverImageUrl: coverMedia?.original_img_url,
            coverImageWidth: coverMedia?.original_img_width,
            coverImageHeight: coverMedia?.original_img_height,
          };
        }

        function parseQuotedPost(tweet: TweetPayload | undefined) {
          const quotedResult = tweet?.quoted_status_result?.result;
          const quotedTweet = quotedResult?.tweet ?? quotedResult;

          if (!quotedTweet) {
            return undefined;
          }

          const identity = getUserMetadata(quotedTweet, {
            accountName: "Quoted post",
            handle: "@quoted",
          });
          const article = parseArticle(quotedTweet);
          const media = parseMedia(quotedTweet);
          const content =
            resolveTweetText(quotedTweet) ||
            article?.previewText ||
            article?.title ||
            "";
          const quotedId = quotedTweet.rest_id;

          if (!quotedId && !content && !article && !media.length) {
            return undefined;
          }

          return {
            id:
              quotedId ??
              `${identity.handle}-${identity.accountName}`
                .replace(/[^a-zA-Z0-9_-]+/g, "-")
                .toLowerCase(),
            accountName: identity.accountName,
            handle: identity.handle,
            avatarUrl: identity.avatarUrl,
            content,
            url:
              quotedId && identity.handle
                ? `https://x.com/${identity.handle.replace(/^@/, "")}/status/${quotedId}`
                : undefined,
            media: media.length ? media : undefined,
            article,
          };
        }

        function buildProfileParams(handle: string) {
          const params = new URLSearchParams();

          params.set(
            "variables",
            JSON.stringify({
              screen_name: handle.replace(/^@/, ""),
              withSafetyModeUserFields: true,
            }),
          );
          params.set(
            "features",
            JSON.stringify({
              hidden_profile_likes_enabled: false,
              hidden_profile_subscriptions_enabled: false,
              responsive_web_graphql_exclude_directive_enabled: true,
              verified_phone_label_enabled: false,
              subscriptions_verification_info_is_identity_verified_enabled: false,
              subscriptions_verification_info_verified_since_enabled: true,
              highlights_tweets_tab_ui_enabled: true,
              creator_subscriptions_tweet_preview_api_enabled: true,
              responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
              responsive_web_graphql_timeline_navigation_enabled: true,
            }),
          );
          params.set(
            "fieldToggles",
            JSON.stringify({
              withAuxiliaryUserLabels: false,
            }),
          );

          return params;
        }

        function buildTweetsParams(userId: string) {
          const params = new URLSearchParams();

          params.set(
            "variables",
            JSON.stringify({
              userId,
              count: 5,
              includePromotedContent: false,
              withQuickPromoteEligibilityTweetFields: true,
              withVoice: true,
              withV2Timeline: true,
            }),
          );
          params.set(
            "features",
            JSON.stringify({
              rweb_tipjar_consumption_enabled: true,
              responsive_web_graphql_exclude_directive_enabled: true,
              verified_phone_label_enabled: false,
              creator_subscriptions_tweet_preview_api_enabled: true,
              responsive_web_graphql_timeline_navigation_enabled: true,
              responsive_web_graphql_skip_user_profile_image_extensions_enabled: false,
              communities_web_enable_tweet_community_results_fetch: true,
              c9s_tweet_anatomy_moderator_badge_enabled: true,
              articles_preview_enabled: true,
              responsive_web_edit_tweet_api_enabled: true,
              graphql_is_translatable_rweb_tweet_is_translatable_enabled: true,
              view_counts_everywhere_api_enabled: true,
              longform_notetweets_consumption_enabled: true,
              responsive_web_twitter_article_tweet_consumption_enabled: true,
              tweet_awards_web_tipping_enabled: false,
              creator_subscriptions_quote_tweet_preview_enabled: false,
              freedom_of_speech_not_reach_fetch_enabled: true,
              standardized_nudges_misinfo: true,
              tweet_with_visibility_results_prefer_gql_limited_actions_policy_enabled: true,
              rweb_video_timestamps_enabled: true,
              longform_notetweets_rich_text_read_enabled: true,
              longform_notetweets_inline_media_enabled: true,
              responsive_web_enhance_cards_enabled: false,
            }),
          );
          params.set(
            "fieldToggles",
            JSON.stringify({
              withArticlePlainText: false,
            }),
          );

          return params;
        }

        async function fetchAccountPosts(account: {
          accountName: string;
          handle: string;
        }) {
          const profile = await xFetch(
            `/i/api/graphql/${userByScreenNameQueryId}/UserByScreenName?${buildProfileParams(account.handle).toString()}`,
          );

          const user = profile?.data?.user?.result;
          const userId = user?.rest_id as string | undefined;
          const profileAvatarUrl =
            (user?.avatar?.image_url as string | undefined) ??
            (user?.legacy?.profile_image_url_https as string | undefined);

          if (!userId) {
            return [];
          }

          const timeline = await xFetch(
            `/i/api/graphql/${userTweetsQueryId}/UserTweets?${buildTweetsParams(userId).toString()}`,
          );

          const instructions =
            timeline?.data?.user?.result?.timeline?.timeline?.instructions ?? [];
          const entries = instructions.flatMap(
            (instruction: { entries?: TimelineEntry[] }) => instruction.entries ?? [],
          );

          const posts: Array<{
            id: string;
            accountName: string;
            handle: string;
            avatarUrl?: string;
            content: string;
            createdAt: string;
            replies?: number;
            reposts?: number;
            likes?: number;
            url: string;
            media?: FeedPost["media"];
            article?: FeedPost["article"];
            quotedPost?: FeedPost["quotedPost"];
          }> = [];
          let replyFallback:
            | {
                id: string;
                accountName: string;
                handle: string;
                avatarUrl?: string;
                content: string;
                createdAt: string;
                replies?: number;
                reposts?: number;
                likes?: number;
                url: string;
                media?: FeedPost["media"];
                article?: FeedPost["article"];
                quotedPost?: FeedPost["quotedPost"];
              }
            | null = null;

          for (const entry of entries) {
            const result = entry.content?.itemContent?.tweet_results?.result;
            const tweet = result?.tweet ?? result;
            const legacy = tweet?.legacy;
            const identity = getUserMetadata(tweet, account);
            const handleText = identity.handle;

            if (!legacy?.created_at) {
              continue;
            }

            if (handleText.toLowerCase() !== account.handle.toLowerCase()) {
              continue;
            }

            const restId = (tweet?.rest_id ?? result?.rest_id) as string | undefined;
            const article = parseArticle(tweet);
            const media = parseMedia(tweet);
            const quotedPost = parseQuotedPost(tweet);
            const content = resolveTweetText(tweet);

            if (!restId || (!content && !article && !media.length && !quotedPost)) {
              continue;
            }

            const nextPost = {
              id: restId,
              accountName: identity.accountName,
              handle: handleText,
              avatarUrl: identity.avatarUrl ?? profileAvatarUrl,
              content,
              createdAt: new Date(legacy.created_at).toISOString(),
              replies: legacy.reply_count,
              reposts: legacy.retweet_count,
              likes: legacy.favorite_count,
              url: `https://x.com/${handleText.replace(/^@/, "")}/status/${restId}`,
              media: media.length ? media : undefined,
              article,
              quotedPost,
            };

            if (legacy.full_text?.startsWith("RT @")) {
              continue;
            }

            if (legacy.in_reply_to_status_id_str) {
              replyFallback ??= nextPost;
              continue;
            }

            posts.push(nextPost);

            if (posts.length >= maxPostsPerAccount) {
              break;
            }
          }

          return posts.length > 0 ? posts : replyFallback ? [replyFallback] : [];
        }

        async function collectPosts(
          inputAccounts: Array<{ accountName: string; handle: string }>,
          concurrency: number,
        ) {
          const collectedPosts: FeedPost[] = [];
          const failed: string[] = [];

          for (let index = 0; index < inputAccounts.length; index += concurrency) {
            const batch = inputAccounts.slice(index, index + concurrency);
            const batchResults = await Promise.all(
              batch.map(async (account) => {
                try {
                  return await fetchAccountPosts(account);
                } catch {
                  failed.push(account.handle);
                  return [];
                }
              }),
            );

            collectedPosts.push(...batchResults.flat());
          }

          return {
            posts: collectedPosts,
            failed,
          };
        }

        const initialPass = await collectPosts(accounts, requestConcurrency);
        const retryAccounts = accounts.filter((account) =>
          initialPass.failed.includes(account.handle),
        );
        const retryPass =
          retryAccounts.length > 0
            ? await collectPosts(retryAccounts, retryRequestConcurrency)
            : { posts: [], failed: [] as string[] };

        return {
          posts: [...initialPass.posts, ...retryPass.posts],
          failedHandles: retryPass.failed,
        };
      },
        {
          accounts,
          bearerToken: X_BEARER_TOKEN,
          userByScreenNameQueryId: USER_BY_SCREEN_NAME_QUERY_ID,
          userTweetsQueryId: USER_TWEETS_QUERY_ID,
          requestConcurrency: REQUEST_CONCURRENCY,
          retryRequestConcurrency: RETRY_REQUEST_CONCURRENCY,
          maxPostsPerAccount: MAX_POSTS_PER_ACCOUNT,
        },
      );

      const posts = Array.from(
        new Map(result.posts.map((post) => [post.id, post])).values(),
      )
        .sort(
          (left, right) =>
            new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime(),
        )
        .slice(0, MAX_TOTAL_POSTS);

      if (!posts.length) {
        throw new Error(
          "Live X posts could not be loaded right now. Try refreshing again in a moment.",
        );
      }

      return {
        posts,
        source: "live",
        refreshedAt,
        warning:
          result.failedHandles.length > 0
            ? `Loaded live posts, but ${result.failedHandles.length} account${result.failedHandles.length === 1 ? "" : "s"} could not be read this time.`
            : undefined,
      };
    } catch (error) {
      lastError = normalizeFeedError(error);
    } finally {
      await closeQuietly(page);
      await closeQuietly(browser);
    }
  }

  throw lastError ?? new Error("Live X posts could not be loaded right now.");
}
