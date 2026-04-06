import Image from "next/image";

import { getInitials } from "@/lib/utils";

interface AccountAvatarProps {
  name: string;
  avatarUrl?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-10 w-10 text-[12px]",
  md: "h-11 w-11 text-[13px]",
  lg: "h-12 w-12 text-[13px]",
} as const;

export function AccountAvatar({
  name,
  avatarUrl,
  size = "md",
}: AccountAvatarProps) {
  const className = sizeClasses[size];

  if (avatarUrl) {
    return (
      <div className={`relative shrink-0 overflow-hidden rounded-full bg-slate-200 ${className}`}>
        <Image
          src={avatarUrl}
          alt={name}
          fill
          sizes={size === "sm" ? "40px" : size === "md" ? "44px" : "48px"}
          className="object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center rounded-full bg-slate-950 font-bold text-white ${className}`}
    >
      {getInitials(name)}
    </div>
  );
}
