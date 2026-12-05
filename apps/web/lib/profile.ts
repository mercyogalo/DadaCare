import type { Me } from "@/lib/types";

type ClerkUserLike = {
  firstName?: string | null;
  fullName?: string | null;
  username?: string | null;
  primaryEmailAddress?: { emailAddress?: string | null } | null;
};

export function clerkDisplayName(user: ClerkUserLike | null | undefined, fallback = "sister") {
  const first = user?.firstName?.trim();
  if (first) return first;
  const full = user?.fullName?.trim();
  if (full) return full.split(" ")[0] ?? full;
  const username = user?.username?.trim();
  if (username) return username;
  const email = user?.primaryEmailAddress?.emailAddress;
  if (email) return email.split("@")[0] ?? fallback;
  return fallback;
}

export function clerkEmail(user: ClerkUserLike | null | undefined) {
  return user?.primaryEmailAddress?.emailAddress ?? "";
}

export function profileSubtitle(user: ClerkUserLike | null | undefined, me: Me | null | undefined) {
  return clerkEmail(user) || (me?.city ? `${me.city}, Kenya` : "DadaCare");
}
