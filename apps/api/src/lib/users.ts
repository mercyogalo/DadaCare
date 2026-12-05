import { env } from "../config/env.js";
import { prisma } from "./prisma.js";

export type ClerkUserHint = {
  id?: string;
  first_name?: string | null;
  last_name?: string | null;
  username?: string | null;
  image_url?: string | null;
  email_addresses?: { email_address?: string }[];
};

function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "")
    .slice(0, 20);
  return slug.length >= 3 ? slug : "";
}

function handleFromHint(hint?: ClerkUserHint | null) {
  if (!hint) return "";
  const email = hint.email_addresses?.find((item) => item.email_address)?.email_address ?? "";
  return (
    slugify(hint.first_name ?? "") ||
    slugify(hint.username ?? "") ||
    slugify(email.split("@")[0] ?? "") ||
    ""
  );
}

async function uniqueHandle(base: string, excludeId?: string) {
  let handle = base;
  let attempt = 0;
  while (true) {
    const found = await prisma.user.findUnique({ where: { handle } });
    if (!found || found.id === excludeId) return handle;
    attempt += 1;
    handle = `${base.slice(0, 20)}${attempt}`;
  }
}

async function fetchClerkUser(clerkId: string): Promise<ClerkUserHint | null> {
  if (!env.CLERK_SECRET_KEY) return null;
  try {
    const response = await fetch(`https://api.clerk.com/v1/users/${clerkId}`, {
      headers: { Authorization: `Bearer ${env.CLERK_SECRET_KEY}` },
    });
    if (!response.ok) return null;
    return (await response.json()) as ClerkUserHint;
  } catch {
    return null;
  }
}

export async function ensureUser(clerkId: string, hint?: ClerkUserHint | null) {
  const existing = await prisma.user.findUnique({ where: { clerkId } });
  const needsName = !existing || existing.handle.startsWith("pending_");
  const profile = hint ?? (needsName ? await fetchClerkUser(clerkId) : null);
  const desired = handleFromHint(profile);

  if (existing) {
    const nextHandle =
      desired && existing.handle.startsWith("pending_")
        ? await uniqueHandle(desired, existing.id)
        : existing.handle;
    if (nextHandle !== existing.handle || !existing.onboardedAt) {
      return prisma.user.update({
        where: { id: existing.id },
        data: {
          handle: nextHandle,
          onboardedAt: existing.onboardedAt ?? new Date(),
        },
      });
    }
    return existing;
  }

  const suffix = clerkId.replace(/[^a-zA-Z0-9]/g, "").slice(-8) || "sister";
  const handle = await uniqueHandle(desired || `sister_${suffix}`);
  return prisma.user.create({
    data: { clerkId, handle, onboardedAt: new Date() },
  });
}

export async function userFromClerk(clerkId: string) {
  return ensureUser(clerkId);
}
