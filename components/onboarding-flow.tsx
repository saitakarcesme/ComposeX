"use client";

import { useMemo, useState } from "react";

import {
  MAX_ACCOUNT_SELECTION,
  MIN_ACCOUNT_SELECTION,
  buildStarterSelection,
  contentTopicDefinitions,
  getSuggestedAccounts,
  getTopicLabel,
} from "@/lib/content-topics";
import type { TrackedAccount } from "@/lib/tracked-accounts";
import type { ContentTopicId, OnboardingProfile } from "@/types/onboarding";

interface OnboardingFlowProps {
  accounts: TrackedAccount[];
  initialTopics?: ContentTopicId[];
  initialHandles?: string[];
  onComplete: (profile: OnboardingProfile) => void;
  onCancel?: () => void;
}

export function OnboardingFlow({
  accounts,
  initialTopics = [],
  initialHandles = [],
  onComplete,
  onCancel,
}: OnboardingFlowProps) {
  const isEditing = Boolean(onCancel);
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTopics, setSelectedTopics] = useState<ContentTopicId[]>(
    isEditing ? initialTopics : [],
  );
  const [selectedHandles, setSelectedHandles] = useState<string[]>(
    isEditing ? initialHandles : [],
  );

  const orderedAccounts = useMemo(
    () => getSuggestedAccounts(accounts, selectedTopics),
    [accounts, selectedTopics],
  );
  const suggestedCount = orderedAccounts.filter((item) => item.score > 0).length;
  const selectionError =
    selectedHandles.length < MIN_ACCOUNT_SELECTION
      ? `Pick at least ${MIN_ACCOUNT_SELECTION} accounts to unlock the workspace.`
      : selectedHandles.length > MAX_ACCOUNT_SELECTION
        ? `You can follow up to ${MAX_ACCOUNT_SELECTION} accounts in this setup.`
        : null;

  function toggleTopic(topicId: ContentTopicId) {
    setSelectedTopics((current) =>
      current.includes(topicId)
        ? current.filter((topic) => topic !== topicId)
        : [...current, topicId],
    );
  }

  function continueToAccounts() {
    setStep(2);
  }

  function toggleHandle(handle: string) {
    setSelectedHandles((current) => {
      if (current.includes(handle)) {
        return current.filter((item) => item !== handle);
      }

      if (current.length >= MAX_ACCOUNT_SELECTION) {
        return current;
      }

      return [...current, handle];
    });
  }

  function finishSetup() {
    if (selectionError) {
      return;
    }

    onComplete({
      selectedTopics,
      selectedHandles,
      completedAt: new Date().toISOString(),
    });
  }

  return (
    <div className="flex h-full min-h-0 items-center justify-center p-4 lg:p-6">
      <div className="flex h-full min-h-0 w-full max-w-[1180px] flex-col overflow-hidden rounded-[36px] border border-white/70 bg-white/92 shadow-[0_30px_80px_rgba(15,20,25,0.12)]">
        <div className="border-b border-border/80 bg-white/90 px-6 py-5 backdrop-blur-xl">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[12px] font-semibold tracking-[0.24em] text-brand uppercase">
                First-time setup
              </p>
              <h1 className="mt-2 text-[30px] font-semibold tracking-tight text-text-strong">
                Build your ComposeX feed
              </h1>
              <p className="mt-2 max-w-[720px] text-[14px] leading-7 text-text-soft">
                Tell ComposeX what kind of content you want to share on X, then
                choose the public accounts you want to monitor. Your picks shape
                the live feed and the writing prompts you work from.
              </p>
            </div>
            {onCancel ? (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
              >
                Close
              </button>
            ) : null}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {[
              {
                index: 1,
                title: "Content focus",
                active: step === 1,
                complete: step > 1,
              },
              {
                index: 2,
                title: "Account selection",
                active: step === 2,
                complete: step > 2,
              },
              {
                index: 3,
                title: "Ready to write",
                active: step === 3,
                complete: false,
              },
            ].map((item) => (
              <div
                key={item.index}
                className={`rounded-full border px-4 py-2 text-[13px] font-semibold transition ${
                  item.active
                    ? "border-brand bg-brand text-white"
                    : item.complete
                      ? "border-brand/25 bg-brand/[0.08] text-brand"
                      : "border-border bg-surface-muted text-text-soft"
                }`}
              >
                {item.index}. {item.title}
              </div>
            ))}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
          {step === 1 ? (
            <div className="mx-auto max-w-[1020px] space-y-6">
              <div className="rounded-[30px] border border-border bg-surface-muted px-5 py-5">
                <h2 className="text-[24px] font-semibold tracking-tight text-text-strong">
                  Which type of content would you like to share on X?
                </h2>
                <p className="mt-2 max-w-[760px] text-[14px] leading-7 text-text-soft">
                  Pick the categories you want ComposeX to optimize for. You can
                  mix multiple lanes like sports, politics, finance, design, or
                  AI, then refine the source accounts in the next step.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {contentTopicDefinitions.map((topic) => {
                  const isSelected = selectedTopics.includes(topic.id);

                  return (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => toggleTopic(topic.id)}
                      className={`rounded-[28px] border px-5 py-5 text-left transition ${
                        isSelected
                          ? "border-brand/35 bg-brand/[0.08] shadow-[0_18px_40px_rgba(29,155,240,0.14)]"
                          : "border-border bg-white hover:-translate-y-0.5 hover:border-border-strong"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="text-[18px] font-semibold tracking-tight text-text-strong">
                          {topic.label}
                        </h3>
                        <span
                          className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                            isSelected
                              ? "bg-brand text-white"
                              : "bg-surface-muted text-text-soft"
                          }`}
                        >
                          {isSelected ? "Selected" : "Add"}
                        </span>
                      </div>
                      <p className="mt-3 text-[14px] leading-7 text-text-soft">
                        {topic.description}
                      </p>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-border bg-white px-5 py-4">
                <div>
                  <p className="text-[13px] font-semibold tracking-[0.2em] text-text-soft uppercase">
                    Selected lanes
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {selectedTopics.length ? (
                      selectedTopics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full bg-brand/[0.08] px-3 py-1.5 text-[13px] font-semibold text-brand"
                        >
                          {getTopicLabel(topic)}
                        </span>
                      ))
                    ) : (
                      <span className="text-[14px] text-text-soft">
                        Pick at least one content lane to continue.
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={continueToAccounts}
                  disabled={!selectedTopics.length}
                  className="rounded-full bg-slate-950 px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Continue to account suggestions
                </button>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="mx-auto max-w-[1120px] space-y-6">
              <div className="grid gap-5 xl:grid-cols-[340px_minmax(0,1fr)]">
                <div className="space-y-5">
                  <div className="rounded-[30px] border border-border bg-surface-muted px-5 py-5">
                    <h2 className="text-[24px] font-semibold tracking-tight text-text-strong">
                      Choose your source accounts
                    </h2>
                    <p className="mt-2 text-[14px] leading-7 text-text-soft">
                      Based on your content focus, ComposeX ranked impactful public
                      X accounts first. Choose anywhere from {MIN_ACCOUNT_SELECTION}{" "}
                      to {MAX_ACCOUNT_SELECTION} sources.
                    </p>
                  </div>

                  <div className="rounded-[30px] border border-border bg-white px-5 py-5">
                    <p className="text-[12px] font-semibold tracking-[0.22em] text-text-soft uppercase">
                      Current setup
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {selectedTopics.map((topic) => (
                        <span
                          key={topic}
                          className="rounded-full bg-brand/[0.08] px-3 py-1.5 text-[13px] font-semibold text-brand"
                        >
                          {getTopicLabel(topic)}
                        </span>
                      ))}
                    </div>

                    <div className="mt-5 rounded-[24px] bg-surface-muted px-4 py-4">
                      <p className="text-[13px] font-semibold text-text-strong">
                        {selectedHandles.length} account
                        {selectedHandles.length === 1 ? "" : "s"} selected
                      </p>
                    <p className="mt-1 text-[13px] leading-6 text-text-soft">
                      {suggestedCount > 0
                          ? `${suggestedCount} accounts are strong matches for the topics you picked. Suggestions are ranked for you, but nothing is auto-selected.`
                          : "ComposeX will fall back to the full list when topic matches are limited."}
                      </p>
                    </div>

                    {selectionError ? (
                      <p className="mt-4 text-[13px] leading-6 text-[#9f2f3b]">
                        {selectionError}
                      </p>
                    ) : (
                      <p className="mt-4 text-[13px] leading-6 text-text-soft">
                        These sources will power your live feed and generation
                        context.
                      </p>
                    )}
                  </div>
                </div>

                <div className="rounded-[30px] border border-border bg-white px-4 py-4">
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3 px-2">
                    <div>
                      <p className="text-[12px] font-semibold tracking-[0.22em] text-text-soft uppercase">
                        Suggested accounts
                      </p>
                      <p className="mt-1 text-[13px] text-text-soft">
                        Top matches appear first, but you can still curate the full
                        list yourself.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedHandles(
                            buildStarterSelection(accounts, selectedTopics, []),
                          )
                        }
                        className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
                      >
                        Select recommended
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedHandles([])}
                        className="rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
                      >
                        Clear selection
                      </button>
                    </div>
                  </div>

                  <div className="grid max-h-[560px] gap-3 overflow-y-auto pr-1 md:grid-cols-2">
                    {orderedAccounts.map(({ account, matchTopics, score }) => {
                      const isSelected = selectedHandles.includes(account.handle);
                      const isAtLimit =
                        selectedHandles.length >= MAX_ACCOUNT_SELECTION && !isSelected;

                      return (
                        <button
                          key={account.handle}
                          type="button"
                          onClick={() => toggleHandle(account.handle)}
                          disabled={isAtLimit}
                          className={`rounded-[26px] border px-4 py-4 text-left transition ${
                            isSelected
                              ? "border-brand/35 bg-brand/[0.08] shadow-[0_16px_36px_rgba(29,155,240,0.12)]"
                              : "border-border bg-surface-muted hover:border-border-strong hover:bg-white"
                          } ${isAtLimit ? "cursor-not-allowed opacity-45" : ""}`}
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <p className="text-[16px] font-semibold tracking-tight text-text-strong">
                                {account.accountName}
                              </p>
                              <p className="mt-1 text-[14px] text-text-soft">
                                {account.handle}
                              </p>
                            </div>
                            <span
                              className={`rounded-full px-3 py-1 text-[12px] font-semibold ${
                                isSelected
                                  ? "bg-brand text-white"
                                  : "bg-white text-text-soft"
                              }`}
                            >
                              {isSelected ? "Selected" : "Select"}
                            </span>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            {score > 0 ? (
                              <span className="rounded-full bg-brand/[0.08] px-3 py-1 text-[12px] font-semibold text-brand">
                                Suggested
                              </span>
                            ) : null}
                            {matchTopics.slice(0, 3).map((topic) => (
                              <span
                                key={`${account.handle}-${topic}`}
                                className="rounded-full bg-white px-3 py-1 text-[12px] font-medium text-text-soft"
                              >
                                {getTopicLabel(topic)}
                              </span>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-border bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="rounded-full border border-border bg-white px-5 py-3 text-[14px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={() => setStep(3)}
                  disabled={Boolean(selectionError)}
                  className="rounded-full bg-slate-950 px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
                >
                  Review workspace setup
                </button>
              </div>
            </div>
          ) : null}

          {step === 3 ? (
            <div className="mx-auto max-w-[880px] space-y-6">
              <div className="rounded-[34px] border border-brand/20 bg-[linear-gradient(180deg,rgba(29,155,240,0.12),rgba(29,155,240,0.04))] px-6 py-7">
                <p className="text-[12px] font-semibold tracking-[0.24em] text-brand uppercase">
                  Workspace ready
                </p>
                <h2 className="mt-3 text-[30px] font-semibold tracking-tight text-text-strong">
                  Right now you can start creating content.
                </h2>
                <p className="mt-3 max-w-[720px] text-[15px] leading-8 text-text-soft">
                  ComposeX will watch real posts from the accounts you selected and
                  use that feed as context for replies and original posts.
                </p>
              </div>

              <div className="grid gap-5 md:grid-cols-2">
                <div className="rounded-[30px] border border-border bg-white px-5 py-5">
                  <p className="text-[12px] font-semibold tracking-[0.22em] text-text-soft uppercase">
                    Content lanes
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {selectedTopics.map((topic) => (
                      <span
                        key={topic}
                        className="rounded-full bg-brand/[0.08] px-3 py-1.5 text-[13px] font-semibold text-brand"
                      >
                        {getTopicLabel(topic)}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="rounded-[30px] border border-border bg-white px-5 py-5">
                  <p className="text-[12px] font-semibold tracking-[0.22em] text-text-soft uppercase">
                    Feed sources
                  </p>
                  <p className="mt-3 text-[28px] font-semibold tracking-tight text-text-strong">
                    {selectedHandles.length}
                  </p>
                  <p className="mt-2 text-[14px] leading-7 text-text-soft">
                    You can refresh live posts, copy generated text, and open the
                    original tweet on X whenever you want to post manually.
                  </p>
                </div>
              </div>

              <div className="rounded-[30px] border border-border bg-white px-5 py-5">
                <p className="text-[12px] font-semibold tracking-[0.22em] text-text-soft uppercase">
                  Selected accounts
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {selectedHandles.map((handle) => (
                    <span
                      key={handle}
                      className="rounded-full bg-surface-muted px-3 py-1.5 text-[13px] font-semibold text-text-soft"
                    >
                      {handle}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 rounded-[28px] border border-border bg-white px-5 py-4">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="rounded-full border border-border bg-white px-5 py-3 text-[14px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={finishSetup}
                  className="rounded-full bg-slate-950 px-5 py-3 text-[14px] font-semibold text-white transition hover:bg-slate-800"
                >
                  Start creating content
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
