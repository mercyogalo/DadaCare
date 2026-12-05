"use client";

import { useUser } from "@clerk/nextjs";

import { clerkDisplayName } from "@/lib/profile";
import { cn } from "@/lib/cn";

export function UserAvatar({
  size = 40,
  className,
}: {
  size?: number;
  className?: string;
}) {
  const { user } = useUser();
  const name = clerkDisplayName(user);
  const initial = name.slice(0, 1).toUpperCase();

  if (user?.imageUrl) {
    return (
      // Clerk-hosted profile photos are already cropped to a circle.
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={user.imageUrl}
        alt={name}
        width={size}
        height={size}
        className={cn("rounded-full object-cover", className)}
        style={{ width: size, height: size }}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-primary font-semibold text-on-primary",
        className,
      )}
      style={{ width: size, height: size, fontSize: size * 0.42 }}
      aria-hidden="true"
    >
      {initial}
    </span>
  );
}
