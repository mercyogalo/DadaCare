import type { CircleMessage, User } from "@prisma/client";

export function publicUser(user: User) {
  return {
    id: user.id,
    clerkId: user.clerkId,
    handle: user.handle,
    city: user.city,
    conditionTags: user.conditionTags,
    trustedContactPhone: user.trustedContactPhone,
    onboardedAt: user.onboardedAt,
  };
}

export function displayHandle(handle: string) {
  return handle.startsWith("@") ? handle : `@${handle}`;
}

export function serializeMessage(
  message: CircleMessage & {
    user: { handle: string };
    reactions: { userId: string; emoji: string }[];
  },
  viewerId: string,
) {
  const likes = message.reactions.filter((reaction) => reaction.emoji === "heart");
  return {
    id: message.id,
    groupId: message.groupId,
    body: message.body,
    kind: message.kind,
    fileUrl: message.fileUrl,
    fileName: message.fileName,
    fileMime: message.fileMime,
    createdAt: message.createdAt,
    authorId: message.userId,
    handle: displayHandle(message.user.handle),
    likeCount: likes.length,
    likedByMe: likes.some((reaction) => reaction.userId === viewerId),
  };
}
