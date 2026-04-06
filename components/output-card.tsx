"use client";

import type { OutputRefinement } from "@/types/generation";

import { CopyIcon, RefreshIcon, SparkIcon } from "@/components/icons";

interface OutputCardProps {
  title: string;
  value: string;
  placeholder: string;
  copied: boolean;
  isLoading: boolean;
  disabled?: boolean;
  onCopy: () => void;
  onRegenerate: () => void;
  onRefine: (action: Exclude<OutputRefinement, "regenerate">) => void;
}

const helperActions: Array<Exclude<OutputRefinement, "regenerate">> = [
  "shorten",
  "bolder",
  "natural",
];

const helperLabels: Record<Exclude<OutputRefinement, "regenerate">, string> = {
  shorten: "Shorten",
  bolder: "Make bolder",
  natural: "More natural",
};

export function OutputCard({
  title,
  value,
  placeholder,
  copied,
  isLoading,
  disabled,
  onCopy,
  onRegenerate,
  onRefine,
}: OutputCardProps) {
  return (
    <section className="rounded-[30px] border border-border bg-white p-5 shadow-[0_18px_40px_rgba(15,20,25,0.05)]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-[19px] font-semibold tracking-tight text-text-strong">
            {title}
          </h3>
          <p className="mt-1 text-[13px] text-text-soft">
            Ready to copy and paste into X manually.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={disabled || !value}
            onClick={onCopy}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-strong transition hover:border-border-strong hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <CopyIcon className="h-4 w-4" />
            {copied ? "Copied" : "Copy"}
          </button>
          <button
            type="button"
            disabled={disabled || isLoading}
            onClick={onRegenerate}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-strong transition hover:border-border-strong hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshIcon className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Regenerate
          </button>
        </div>
      </div>

      <div className="mt-4">
        {isLoading && !value ? (
          <div className="space-y-3 rounded-[24px] border border-border bg-surface-muted p-5">
            <div className="h-4 w-11/12 animate-pulse rounded-full bg-slate-200" />
            <div className="h-4 w-10/12 animate-pulse rounded-full bg-slate-200" />
            <div className="h-4 w-7/12 animate-pulse rounded-full bg-slate-200" />
          </div>
        ) : (
          <textarea
            readOnly
            value={value}
            placeholder={placeholder}
            className="min-h-[172px] w-full rounded-[24px] border border-border bg-surface-muted px-4 py-4 text-[15px] leading-7 text-text-strong outline-none"
          />
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        {helperActions.map((action) => (
          <button
            key={action}
            type="button"
            disabled={disabled || isLoading || !value}
            onClick={() => onRefine(action)}
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 py-2 text-[13px] font-semibold text-text-soft transition hover:border-border-strong hover:text-text-strong disabled:cursor-not-allowed disabled:opacity-50"
          >
            <SparkIcon className="h-4 w-4" />
            {helperLabels[action]}
          </button>
        ))}
      </div>
    </section>
  );
}
