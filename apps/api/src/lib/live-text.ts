import { prisma } from "./prisma.js";
import { serializeMessage } from "./serialize.js";

export function sleep(ms: number) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

export async function liveMessagesAfter(
  groupId: string,
  viewerId: string,
  cursor: { afterId?: string; floor: Date },
) {
  let afterAt = cursor.floor;
  if (cursor.afterId) {
    const last = await prisma.circleMessage.findUnique({
      where: { id: cursor.afterId },
      select: { createdAt: true, groupId: true },
    });
    if (last?.groupId === groupId) afterAt = last.createdAt;
  }

  const rows = await prisma.circleMessage.findMany({
    where: {
      groupId,
      createdAt: { gt: afterAt },
    },
    orderBy: { createdAt: "asc" },
    take: 50,
    include: {
      user: { select: { handle: true } },
      reactions: { select: { userId: true, emoji: true } },
    },
  });

  return rows.map((row) => serializeMessage(row, viewerId));
}

export async function liveNotificationsAfter(
  userId: string,
  cursor: { afterId?: string; floor: Date },
) {
  let afterAt = cursor.floor;
  if (cursor.afterId) {
    const last = await prisma.notification.findUnique({
      where: { id: cursor.afterId },
      select: { createdAt: true, userId: true },
    });
    if (last?.userId === userId) afterAt = last.createdAt;
  }

  return prisma.notification.findMany({
    where: { userId, createdAt: { gt: afterAt } },
    orderBy: { createdAt: "asc" },
    take: 40,
  });
}
