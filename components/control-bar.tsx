import type { Length, Language, Tone } from "@/types/generation";

interface ControlBarProps {
  tone: Tone;
  language: Language;
  length: Length;
  disabled?: boolean;
  onToneChange: (tone: Tone) => void;
  onLanguageChange: (language: Language) => void;
  onLengthChange: (length: Length) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

const toneOptions: Tone[] = [
  "Professional",
  "Witty",
  "Sharp",
  "Informative",
  "Contrarian",
];

const languageOptions: Language[] = ["English", "Turkish"];
const lengthOptions: Length[] = ["Short", "Medium", "Long"];

interface ChipGroupProps<T extends string> {
  label: string;
  options: T[];
  value: T;
  disabled?: boolean;
  onChange: (value: T) => void;
}

function ChipGroup<T extends string>({
  label,
  options,
  value,
  disabled,
  onChange,
}: ChipGroupProps<T>) {
  return (
    <div>
      <p className="mb-3 text-[12px] font-semibold uppercase tracking-[0.2em] text-text-soft">
        {label}
      </p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <button
            key={option}
            type="button"
            disabled={disabled}
            onClick={() => onChange(option)}
            className={`rounded-full border px-4 py-2 text-[14px] font-semibold transition ${
              value === option
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-border bg-white text-text-soft hover:border-border-strong hover:text-text-strong"
            } disabled:cursor-not-allowed disabled:opacity-55`}
          >
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ControlBar({
  tone,
  language,
  length,
  disabled,
  onToneChange,
  onLanguageChange,
  onLengthChange,
  onGenerate,
  isGenerating,
}: ControlBarProps) {
  return (
    <div className="rounded-[30px] border border-border bg-surface-muted p-5">
      <div className="grid gap-5">
        <ChipGroup
          label="Tone"
          options={toneOptions}
          value={tone}
          disabled={disabled}
          onChange={onToneChange}
        />
        <ChipGroup
          label="Language"
          options={languageOptions}
          value={language}
          disabled={disabled}
          onChange={onLanguageChange}
        />
        <ChipGroup
          label="Length"
          options={lengthOptions}
          value={length}
          disabled={disabled}
          onChange={onLengthChange}
        />
      </div>

      <button
        type="button"
        disabled={disabled || isGenerating}
        onClick={onGenerate}
        className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-brand px-5 py-3 text-[15px] font-semibold text-white transition hover:bg-brand-strong disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {isGenerating ? "Generating..." : "Generate"}
      </button>
    </div>
  );
}
