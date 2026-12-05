import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { getMainCircle } from "../lib/circle.js";
import { HttpError } from "../lib/http-error.js";
import { liveMessagesAfter, liveNotificationsAfter, sleep } from "../lib/live-text.js";
import { prisma } from "../lib/prisma.js";
import { displayHandle, serializeMessage } from "../lib/serialize.js";
import { upload } from "../lib/uploads.js";
import { userFromClerk } from "../lib/users.js";
import { validateBody } from "../middleware/validate.js";

const groupSchema = z.object({
  name: z.string().min(2).max(80),
  topic: z.string().max(160).optional(),
  category: z
    .enum(["endometriosis", "pcos", "fibroids", "adenomyosis", "siku_ngumu", "general"])
    .default("general"),
});

export const circleRouter = Router();

circleRouter.get(
  "/room",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const group = await getMainCircle();
    const membership = await prisma.circleMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId: user.id } },
      update: {},
      create: { groupId: group.id, userId: user.id, lastReadAt: new Date() },
    });
    const [memberCount, last, unreadCount] = await Promise.all([
      prisma.circleMember.count({ where: { groupId: group.id } }),
      prisma.circleMessage.findFirst({
        where: { groupId: group.id },
        orderBy: { createdAt: "desc" },
        include: { user: { select: { handle: true } } },
      }),
      prisma.circleMessage.count({
        where: {
          groupId: group.id,
          createdAt: { gt: membership.lastReadAt ?? membership.joinedAt },
          NOT: { userId: user.id },
        },
      }),
    ]);
    res.json({
      id: group.id,
      name: group.name,
      topic: group.topic,
      category: group.category,
      isDefault: group.isDefault,
      joined: true,
      memberCount,
      unreadCount,
      lastMessage: last
        ? {
            body: last.body,
            createdAt: last.createdAt,
            handle: displayHandle(last.user.handle),
          }
        : null,
    });
  }),
);

circleRouter.get(
  "/groups",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const groups = await prisma.circleGroup.findMany({
      include: {
        members: { where: { userId: user.id } },
        _count: { select: { members: true } },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          include: { user: { select: { handle: true } } },
        },
      },
      orderBy: { createdAt: "asc" },
    });

    const payload = await Promise.all(
      groups.map(async (group) => {
        const membership = group.members[0];
        const last = group.messages[0];
        const unreadCount = membership
          ? await prisma.circleMessage.count({
              where: {
                groupId: group.id,
                createdAt: { gt: membership.lastReadAt ?? membership.joinedAt },
                NOT: { userId: user.id },
              },
            })
          : 0;
        return {
          id: group.id,
          name: group.name,
          topic: group.topic,
          category: group.category,
          isDefault: group.isDefault,
          joined: Boolean(membership),
          memberCount: group._count.members,
          unreadCount,
          lastMessage: last
            ? {
                body: last.body,
                createdAt: last.createdAt,
                handle: displayHandle(last.user.handle),
              }
            : null,
        };
      }),
    );
    res.json(payload);
  }),
);

circleRouter.post(
  "/groups",
  validateBody(groupSchema),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const body = req.body as z.infer<typeof groupSchema>;
    const group = await prisma.circleGroup.create({
      data: {
        name: body.name,
        topic: body.topic,
        category: body.category,
        createdById: user.id,
        members: { create: { userId: user.id, lastReadAt: new Date() } },
      },
    });
    res.status(201).json(group);
  }),
);

circleRouter.post(
  "/groups/:id/join",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const group = await prisma.circleGroup.findUnique({ where: { id: req.params.id } });
    if (!group) throw new HttpError(404, "That circle was not found.");
    await prisma.circleMember.upsert({
      where: { groupId_userId: { groupId: group.id, userId: user.id } },
      update: {},
      create: { groupId: group.id, userId: user.id, lastReadAt: new Date() },
    });
    res.json({ ok: true, groupId: group.id });
  }),
);

circleRouter.get(
  "/groups/:id/messages",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const membership = await prisma.circleMember.findUnique({
      where: { groupId_userId: { groupId: req.params.id, userId: user.id } },
    });
    if (!membership) throw new HttpError(403, "Join this circle to read messages.");
    const messages = await prisma.circleMessage.findMany({
      where: { groupId: req.params.id },
      orderBy: { createdAt: "asc" },
      take: 200,
      include: {
        user: { select: { handle: true } },
        reactions: { select: { userId: true, emoji: true } },
      },
    });
    await prisma.circleMember.update({
      where: { id: membership.id },
      data: { lastReadAt: new Date() },
    });
    res.json(messages.map((message) => serializeMessage(message, user.id)));
  }),
);

circleRouter.post(
  "/groups/:id/messages",
  upload.single("file"),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const membership = await prisma.circleMember.findUnique({
      where: { groupId_userId: { groupId: req.params.id, userId: user.id } },
    });
    if (!membership) throw new HttpError(403, "Join this circle before sending.");

    const file = req.file;
    const bodyText =
      typeof req.body?.body === "string" && req.body.body.trim()
        ? req.body.body.trim()
        : file
          ? file.originalname
          : "";
    if (!bodyText) throw new HttpError(400, "Write a message or attach a file.");

    const message = await prisma.circleMessage.create({
      data: {
        groupId: req.params.id,
        userId: user.id,
        body: bodyText,
        kind: file ? "file" : "text",
        fileUrl: file ? `/uploads/${file.filename}` : null,
        fileName: file?.originalname,
        fileMime: file?.mimetype,
      },
      include: {
        user: { select: { handle: true } },
        reactions: { select: { userId: true, emoji: true } },
      },
    });

    const payload = serializeMessage(message, user.id);

    const others = await prisma.circleMember.findMany({
      where: { groupId: req.params.id, NOT: { userId: user.id } },
    });
    const preview = bodyText.slice(0, 80);
    await prisma.notification.createMany({
      data: others.map((member) => ({
        userId: member.userId,
        kind: "message" as const,
        title: displayHandle(user.handle),
        body: preview,
        groupId: req.params.id,
        messageId: message.id,
      })),
    });

    res.status(201).json(payload);
  }),
);

circleRouter.post(
  "/messages/:id/like",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const message = await prisma.circleMessage.findUnique({
      where: { id: req.params.id },
      include: { user: { select: { handle: true } } },
    });
    if (!message) throw new HttpError(404, "That message was not found.");
    const membership = await prisma.circleMember.findUnique({
      where: { groupId_userId: { groupId: message.groupId, userId: user.id } },
    });
    if (!membership) throw new HttpError(403, "Join this circle first.");

    const existing = await prisma.circleReaction.findUnique({
      where: {
        messageId_userId_emoji: { messageId: message.id, userId: user.id, emoji: "heart" },
      },
    });
    if (existing) {
      await prisma.circleReaction.delete({ where: { id: existing.id } });
    } else {
      await prisma.circleReaction.create({
        data: { messageId: message.id, userId: user.id, emoji: "heart" },
      });
      if (message.userId !== user.id) {
        await prisma.notification.create({
          data: {
            userId: message.userId,
            kind: "reaction",
            title: displayHandle(user.handle),
            body: "liked your message",
            groupId: message.groupId,
            messageId: message.id,
          },
        });
      }
    }

    const reactions = await prisma.circleReaction.findMany({
      where: { messageId: message.id, emoji: "heart" },
    });
    const payload = {
      messageId: message.id,
      groupId: message.groupId,
      likeCount: reactions.length,
      likedByMe: reactions.some((reaction) => reaction.userId === user.id),
    };
    res.json(payload);
  }),
);

circleRouter.get(
  "/live",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const groupId = typeof req.query.groupId === "string" ? req.query.groupId : "";
    const afterMessage = typeof req.query.afterMessage === "string" ? req.query.afterMessage : "";
    const afterNotification =
      typeof req.query.afterNotification === "string" ? req.query.afterNotification : "";
    const waitMs = Math.min(Math.max(Number(req.query.wait ?? 20000) || 0, 0), 25000);

    if (groupId) {
      const membership = await prisma.circleMember.findUnique({
        where: { groupId_userId: { groupId, userId: user.id } },
      });
      if (!membership) throw new HttpError(403, "Join this circle to follow messages.");
    }

    req.setTimeout(waitMs + 5000);
    res.setTimeout(waitMs + 5000);

    const floor = new Date();
    const started = Date.now();
    let closed = false;
    req.on("close", () => {
      closed = true;
    });

    while (!closed) {
      const [messages, notifications] = await Promise.all([
        groupId
          ? liveMessagesAfter(groupId, user.id, { afterId: afterMessage || undefined, floor })
          : Promise.resolve([]),
        liveNotificationsAfter(user.id, { afterId: afterNotification || undefined, floor }),
      ]);
      if (messages.length || notifications.length || Date.now() - started >= waitMs) {
        if (closed || res.writableEnded) return;
        res.json({ messages, notifications });
        return;
      }
      await sleep(1000);
    }
  }),
);

circleRouter.get(
  "/notifications",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const items = await prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 40,
    });
    res.json(items);
  }),
);

circleRouter.post(
  "/notifications/read",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    await prisma.notification.updateMany({
      where: { userId: user.id, readAt: null },
      data: { readAt: new Date() },
    });
    res.json({ ok: true });
  }),
);
