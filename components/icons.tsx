import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function BaseIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function SparkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3.5 13.8 8l4.7 1.7-4.7 1.8L12 16l-1.8-4.5L5.5 9.7 10.2 8 12 3.5Z" />
      <path d="M18.5 15.5 19.3 17.5l2 0.8-2 0.7-0.8 2-0.8-2-2-0.7 2-0.8 0.8-2Z" />
      <path d="M5.7 15.2 6.3 16.7l1.5 0.6-1.5 0.6-0.6 1.5-0.6-1.5-1.5-0.6 1.5-0.6 0.6-1.5Z" />
    </BaseIcon>
  );
}

export function ReplyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M9 17 4 12l5-5" />
      <path d="M4 12h8c4.4 0 8 3.6 8 8" />
    </BaseIcon>
  );
}

export function RepostIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M17 3h4v4" />
      <path d="M7 21H3v-4" />
      <path d="M21 7a8.9 8.9 0 0 0-14.3-2.1L3 8" />
      <path d="M3 17a8.9 8.9 0 0 0 14.3 2.1L21 16" />
    </BaseIcon>
  );
}

export function HeartIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M12 20.7s-7-4.2-7-10.1c0-2.6 2-4.6 4.5-4.6 1.7 0 3.1 0.9 3.9 2.3 0.8-1.4 2.2-2.3 3.9-2.3C20 6 22 8 22 10.6c0 5.9-7 10.1-7 10.1H12Z" />
    </BaseIcon>
  );
}

export function CopyIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <rect x="9" y="9" width="11" height="11" rx="2.4" />
      <path d="M6.5 15H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v0.5" />
    </BaseIcon>
  );
}

export function RefreshIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M20 11a8 8 0 1 0 2 5.3" />
      <path d="M20 4v7h-7" />
    </BaseIcon>
  );
}

export function ArrowTrendIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M4 16l6-6 4 4 6-7" />
      <path d="M15 7h5v5" />
    </BaseIcon>
  );
}

export function ExternalLinkIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M14 5h5v5" />
      <path d="M10 14 19 5" />
      <path d="M19 13v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4" />
    </BaseIcon>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <BaseIcon {...props}>
      <path d="M8 6.5v11l9-5.5-9-5.5Z" />
    </BaseIcon>
  );
}
