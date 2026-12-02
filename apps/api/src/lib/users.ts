import { prisma } from "./prisma.js";

export async function ensureUser(clerkId: string) {
  const existing = await prisma.user.findUnique({ where: { clerkId } });
  if (existing) return existing;

  const suffix = clerkId.replace(/[^a-zA-Z0-9]/g, "").slice(-8) || "sister";
  let handle = `pending_${suffix}`;
  let attempt = 0;
  while (await prisma.user.findUnique({ where: { handle } })) {
    attempt += 1;
    handle = `pending_${suffix}${attempt}`;
  }

  return prisma.user.create({
    data: { clerkId, handle },
  });
}

export async function userFromClerk(clerkId: string) {
  return ensureUser(clerkId);
}
