"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FeedPanel } from "@/components/feed-panel";
import { GeneratePanel } from "@/components/generate-panel";
import { OnboardingFlow } from "@/components/onboarding-flow";
import {
  isValidOnboardingProfile,
  onboardingStorageKey,
  resolveAccountsFromHandles,
} from "@/lib/content-topics";
import type { TrackedAccount } from "@/lib/tracked-accounts";
import type {
  GenerationApiRequest,
  GenerationResponse,
  Length,
  Language,
  OutputRefinement,
  OutputType,
  Tone,
} from "@/types/generation";
import type { ContentTopicId, OnboardingProfile } from "@/types/onboarding";
import type { FeedPost } from "@/types/post";

interface ComposeXDashboardProps {
  posts: FeedPost[];
  accounts: TrackedAccount[];
}

type SetupState = "loading" | "needs_onboarding" | "ready";

const initialOutputs: GenerationResponse = {
  reply: "",
  originalPost: "",
};

interface FeedResponse {
  posts: FeedPost[];
  source: "live";
  refreshedAt: string;
  warning?: string;
}

export function ComposeXDashboard({
  posts,
  accounts,
}: ComposeXDashboardProps) {
  const [feedPosts, setFeedPosts] = useState<FeedPost[]>(posts);
  const [selectedHandle, setSelectedHandle] = useState<string>("All");
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [tone, setTone] = useState<Tone>("Sharp");
  const [language, setLanguage] = useState<Language>("English");
  const [length, setLength] = useState<Length>("Medium");
  const [outputs, setOutputs] = useState<GenerationResponse>(initialOutputs);
  const [isGenerating, setIsGenerating] = useState(false);
  const [outputLoading, setOutputLoading] = useState<
    Partial<Record<OutputType, boolean>>
  >({});
  const [copiedOutput, setCopiedOutput] = useState<OutputType | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isRefreshingFeed, setIsRefreshingFeed] = useState(false);
  const [feedError, setFeedError] = useState<string | null>(null);
  const [feedStatusLabel, setFeedStatusLabel] = useState("Loading live X feed...");
  const [setupState, setSetupState] = useState<SetupState>("loading");
  const [selectedTopics, setSelectedTopics] = useState<ContentTopicId[]>([]);
  const [activeAccounts, setActiveAccounts] = useState<TrackedAccount[]>([]);
  const [isSetupOpen, setIsSetupOpen] = useState(false);
  const lastAutoRefreshSignature = useRef<string | null>(null);

  const accountSignature = useMemo(
    () => activeAccounts.map((account) => account.handle).join("|"),
    [activeAccounts],
  );
  const filteredPosts =
    selectedHandle === "All"
      ? feedPosts
      : feedPosts.filter((post) => post.handle === selectedHandle);
  const selectedPost =
    feedPosts.find((post) => post.id === selectedPostId) ?? null;

  useEffect(() => {
    try {
      const rawProfile = window.localStorage.getItem(onboardingStorageKey);

      if (!rawProfile) {
        setSetupState("needs_onboarding");
        return;
      }

      const parsedProfile = JSON.parse(rawProfile) as OnboardingProfile;

      if (!isValidOnboardingProfile(parsedProfile, accounts)) {
        window.localStorage.removeItem(onboardingStorageKey);
        setSetupState("needs_onboarding");
        return;
      }

      setSelectedTopics(parsedProfile.selectedTopics);
      setActiveAccounts(
        resolveAccountsFromHandles(accounts, parsedProfile.selectedHandles),
      );
      setSetupState("ready");
    } catch {
      window.localStorage.removeItem(onboardingStorageKey);
      setSetupState("needs_onboarding");
    }
  }, [accounts]);

  async function requestGeneration({
    target = "both",
    action = "regenerate",
    currentText,
  }: {
    target?: OutputType | "both";
    action?: OutputRefinement;
    currentText?: string;
  } = {}) {
    if (!selectedPost) {
      return;
    }

    setError(null);

    if (target === "both") {
      setIsGenerating(true);
    } else {
      setOutputLoading((current) => ({
        ...current,
        [target]: true,
      }));
    }

    try {
      const payload: GenerationApiRequest = {
        selectedPost,
        tone,
        language,
        length,
        target,
        action,
        currentText,
        currentOutputs: outputs,
      };

      const response = await fetch("/api/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = (await response.json()) as unknown;

      if (!response.ok) {
        const message =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : "Generation failed.";

        throw new Error(message);
      }

      setOutputs(data as GenerationResponse);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Generation failed.",
      );
    } finally {
      if (target === "both") {
        setIsGenerating(false);
      } else {
        setOutputLoading((current) => ({
          ...current,
          [target]: false,
        }));
      }
    }
  }

  const refreshFeed = useCallback(
    async (options?: {
      handle?: string;
      accounts?: TrackedAccount[];
      retryCount?: number;
    }) => {
      const scopedAccounts = options?.accounts ?? activeAccounts;
      const effectiveHandle = options?.handle ?? selectedHandle;
      const retryCount = options?.retryCount ?? 0;

      if (!scopedAccounts.length) {
        return;
      }

      setIsRefreshingFeed(true);
      setFeedError(null);
      setFeedStatusLabel(
        effectiveHandle === "All"
          ? "Loading live X feed..."
          : `Loading ${effectiveHandle} from X...`,
      );

      try {
        const params = new URLSearchParams();

        if (effectiveHandle === "All") {
          if (scopedAccounts.length === 1) {
            params.set("handle", scopedAccounts[0].handle);
          } else {
            params.set(
              "handles",
              scopedAccounts.map((account) => account.handle).join(","),
            );
          }
        } else {
          params.set("handle", effectiveHandle);
        }

        const query = `/api/feed?${params.toString()}`;
        let data: FeedResponse | { error?: string } | null = null;
        let requestError: Error | null = null;

        for (let attempt = 0; attempt < 2; attempt += 1) {
          try {
            const response = await fetch(query, {
              cache: "no-store",
            });

            data = (await response.json()) as FeedResponse | { error?: string };

            if (!response.ok || !("posts" in data)) {
              throw new Error(
                "error" in data && typeof data.error === "string"
                  ? data.error
                  : "Could not refresh the feed.",
              );
            }

            requestError = null;
            break;
          } catch (attemptError) {
            requestError =
              attemptError instanceof Error
                ? attemptError
                : new Error("Could not refresh the feed.");

            if (attempt === 0) {
              await new Promise((resolve) => window.setTimeout(resolve, 1200));
            }
          }
        }

        if (!data || requestError || !("posts" in data)) {
          throw requestError ?? new Error("Could not refresh the feed.");
        }

        const allowedHandles = new Set(
          scopedAccounts.map((account) => account.handle),
        );

        setFeedPosts((currentPosts) => {
          const mergedPosts =
            effectiveHandle === "All"
              ? data.posts
              : [
                  ...currentPosts.filter((post) => post.handle !== effectiveHandle),
                  ...data.posts,
                ].sort(
                  (left, right) =>
                    new Date(right.createdAt).getTime() -
                    new Date(left.createdAt).getTime(),
                );
          const nextPosts = mergedPosts.filter((post) =>
            allowedHandles.has(post.handle),
          );
          const stillExists = selectedPostId
            ? nextPosts.some((post) => post.id === selectedPostId)
            : true;

          if (!stillExists) {
            setSelectedPostId(null);
            setOutputs(initialOutputs);
            setCopiedOutput(null);
          }

          return nextPosts;
        });

        const timestamp = new Intl.DateTimeFormat("en", {
          hour: "numeric",
          minute: "2-digit",
        }).format(new Date(data.refreshedAt));

        setFeedStatusLabel(`Live X feed refreshed at ${timestamp}`);
        setFeedError(data.warning ?? null);
      } catch (refreshError) {
        const message =
          refreshError instanceof Error
            ? refreshError.message
            : "Could not refresh the feed.";
        const isTransientConnectionError =
          /temporarily lost its live x connection|connection was interrupted|connection closed|session closed|target closed/i.test(
            message,
          );

        if (isTransientConnectionError && retryCount < 2) {
          setFeedError(null);
          setFeedStatusLabel("Reconnecting to X...");
          await new Promise((resolve) => window.setTimeout(resolve, 1500));
          return refreshFeed({
            handle: options?.handle,
            accounts: options?.accounts,
            retryCount: retryCount + 1,
          });
        }

        setFeedError(message);
        setFeedStatusLabel("Live X feed unavailable");
      } finally {
        setIsRefreshingFeed(false);
      }
    },
    [activeAccounts, selectedHandle, selectedPostId],
  );

  useEffect(() => {
    if (setupState !== "ready" || !accountSignature) {
      return;
    }

    if (lastAutoRefreshSignature.current === accountSignature) {
      return;
    }

    lastAutoRefreshSignature.current = accountSignature;
    setSelectedHandle("All");
    setFeedPosts([]);
    setSelectedPostId(null);
    setOutputs(initialOutputs);
    setCopiedOutput(null);
    setError(null);
    void refreshFeed({
      handle: "All",
      accounts: activeAccounts,
    });
  }, [setupState, accountSignature, activeAccounts, refreshFeed]);

  function handleSelectPost(post: FeedPost) {
    setSelectedPostId(post.id);
    setOutputs(initialOutputs);
    setCopiedOutput(null);
    setError(null);
  }

  function handleFilterChange(handle: string) {
    setSelectedHandle(handle);

    if (handle !== "All" && selectedPost && selectedPost.handle !== handle) {
      setSelectedPostId(null);
      setOutputs(initialOutputs);
      setError(null);
    }
  }

  function handleCopy(target: OutputType) {
    const value = outputs[target];

    if (!value) {
      return;
    }

    void navigator.clipboard.writeText(value);
    setCopiedOutput(target);

    window.setTimeout(() => {
      setCopiedOutput((current) => (current === target ? null : current));
    }, 1800);
  }

  function handleRegenerate(target: OutputType) {
    void requestGeneration({
      target,
      action: "regenerate",
      currentText: outputs[target],
    });
  }

  function handleRefine(
    target: OutputType,
    action: Exclude<OutputRefinement, "regenerate">,
  ) {
    void requestGeneration({
      target,
      action,
      currentText: outputs[target],
    });
  }

  function handleCompleteSetup(profile: OnboardingProfile) {
    const resolvedAccounts = resolveAccountsFromHandles(
      accounts,
      profile.selectedHandles,
    );

    window.localStorage.setItem(onboardingStorageKey, JSON.stringify(profile));
    setSelectedTopics(profile.selectedTopics);
    setActiveAccounts(resolvedAccounts);
    setSetupState("ready");
    setIsSetupOpen(false);
    setFeedPosts([]);
    setSelectedHandle("All");
    setSelectedPostId(null);
    setOutputs(initialOutputs);
    setCopiedOutput(null);
    setError(null);
    setFeedError(null);
    setFeedStatusLabel("Loading live X feed...");
    lastAutoRefreshSignature.current = null;
  }

  function handleResetSetup() {
    const shouldReset = window.confirm(
      "Start over and clear your saved ComposeX setup?",
    );

    if (!shouldReset) {
      return;
    }

    window.localStorage.removeItem(onboardingStorageKey);
    setSelectedTopics([]);
    setActiveAccounts([]);
    setSetupState("needs_onboarding");
    setIsSetupOpen(false);
    setFeedPosts([]);
    setSelectedHandle("All");
    setSelectedPostId(null);
    setOutputs(initialOutputs);
    setCopiedOutput(null);
    setError(null);
    setFeedError(null);
    setFeedStatusLabel("Loading live X feed...");
    lastAutoRefreshSignature.current = null;
  }

  if (setupState === "loading") {
    return (
      <main className="h-[100dvh] overflow-hidden px-4 py-4 lg:px-6 lg:py-6">
        <div className="mx-auto flex h-full max-w-[1540px] items-center justify-center overflow-hidden rounded-[36px] border border-white/65 panel-surface px-6 text-center">
          <div className="max-w-[540px]">
            <p className="text-[12px] font-semibold tracking-[0.24em] text-brand uppercase">
              ComposeX
            </p>
            <h1 className="mt-3 text-[30px] font-semibold tracking-tight text-text-strong">
              Loading your content setup
            </h1>
            <p className="mt-3 text-[15px] leading-8 text-text-soft">
              Preparing your writing workspace, saved feed preferences, and live
              X account sources.
            </p>
          </div>
        </div>
      </main>
    );
  }

  if (setupState === "needs_onboarding") {
    return (
      <main className="h-[100dvh] overflow-hidden px-4 py-4 lg:px-6 lg:py-6">
        <OnboardingFlow accounts={accounts} onComplete={handleCompleteSetup} />
      </main>
    );
  }

  return (
    <main className="h-[100dvh] overflow-hidden px-4 py-4 lg:px-6 lg:py-6">
      <div className="mx-auto flex h-full max-w-[1540px] flex-col overflow-hidden rounded-[36px] border border-white/65 panel-surface">
        <div className="flex items-center justify-between border-b border-border/80 bg-white/80 px-6 py-4 backdrop-blur-xl">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px] bg-slate-950 text-[17px] font-bold tracking-[-0.03em] text-white">
              CX
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-[22px] font-semibold tracking-tight text-text-strong">
                  ComposeX
                </h1>
                <span className="rounded-full border border-border bg-surface-muted px-2.5 py-1 text-[11px] font-semibold tracking-[0.12em] text-text-soft uppercase">
                  Made by ISA
                </span>
              </div>
              <p className="text-[13px] text-text-soft">
                Human-made X/Twitter writing workspace, without posting automation.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden rounded-full border border-border bg-surface-muted px-4 py-2 text-[13px] font-semibold text-text-soft xl:block">
              {activeAccounts.length} curated source
              {activeAccounts.length === 1 ? "" : "s"}
            </div>
            <button
              type="button"
              onClick={handleResetSetup}
              className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
            >
              Start over
            </button>
            <button
              type="button"
              onClick={() => setIsSetupOpen(true)}
              className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
            >
              Edit setup
            </button>
          </div>
        </div>

        <div className="grid min-h-0 flex-1 xl:grid-cols-[minmax(420px,0.92fr)_minmax(540px,1.08fr)]">
          <FeedPanel
            accounts={activeAccounts}
            posts={filteredPosts}
            selectedHandle={selectedHandle}
            selectedPostId={selectedPostId}
            isRefreshing={isRefreshingFeed}
            statusLabel={feedStatusLabel}
            feedError={feedError}
            onFilterChange={handleFilterChange}
            onSelectPost={handleSelectPost}
            onRefresh={() => void refreshFeed()}
          />
          <GeneratePanel
            selectedPost={selectedPost}
            tone={tone}
            language={language}
            length={length}
            outputs={outputs}
            copiedOutput={copiedOutput}
            error={error}
            isGenerating={isGenerating}
            outputLoading={outputLoading}
            onToneChange={setTone}
            onLanguageChange={setLanguage}
            onLengthChange={setLength}
            onGenerate={() => void requestGeneration()}
            onCopy={handleCopy}
            onRegenerate={handleRegenerate}
            onRefine={handleRefine}
          />
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border/80 bg-white/78 px-6 py-3 text-[12px] text-text-soft backdrop-blur-xl">
          <p>Made by ISA for people who want sharper ideas, not posting bots.</p>
          <p className="hidden sm:block">Copy manually. Publish intentionally.</p>
        </div>
      </div>

      {isSetupOpen ? (
        <div className="fixed inset-0 z-50 bg-[rgba(15,20,25,0.45)] backdrop-blur-[6px]">
          <OnboardingFlow
            key={accountSignature}
            accounts={accounts}
            initialTopics={selectedTopics}
            initialHandles={activeAccounts.map((account) => account.handle)}
            onComplete={handleCompleteSetup}
            onCancel={() => setIsSetupOpen(false)}
          />
        </div>
      ) : null}
    </main>
  );
}
