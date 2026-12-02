import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { displayHandle } from "../lib/serialize.js";
import { emitToUser } from "../lib/socket.js";
import { userFromClerk } from "../lib/users.js";
import { validateBody } from "../middleware/validate.js";

const createSchema = z.object({
  hospital: z.string().min(2).max(160),
  city: z.string().min(2).max(80),
  meetLocation: z.string().min(2).max(160).default("Hospital lobby"),
  windowStart: z.string(),
  windowEnd: z.string().optional(),
  supportType: z.enum(["waiting_room", "translation", "emotional", "navigation"]).default("waiting_room"),
  note: z.string().max(500).optional(),
});

export const companionRouter = Router();

companionRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    await userFromClerk(req.clerkUserId!);
    const requests = await prisma.companionRequest.findMany({
      orderBy: { createdAt: "desc" },
      include: { requester: { select: { handle: true } } },
      take: 50,
    });
    res.json(
      requests.map((item) => ({
        id: item.id,
        hospital: item.hospital,
        city: item.city,
        meetLocation: item.meetLocation,
        windowStart: item.windowStart,
        windowEnd: item.windowEnd,
        supportType: item.supportType,
        note: item.note,
        status: item.status,
        requesterHandle: displayHandle(item.requester.handle),
      })),
    );
  }),
);

companionRouter.post(
  "/",
  validateBody(createSchema),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const body = req.body as z.infer<typeof createSchema>;
    const start = new Date(body.windowStart);
    if (Number.isNaN(start.getTime())) {
      throw new HttpError(400, "Choose a valid date and time for the visit.");
    }
    const end = body.windowEnd ? new Date(body.windowEnd) : new Date(start.getTime() + 2 * 60 * 60 * 1000);
    const created = await prisma.companionRequest.create({
      data: {
        requesterId: user.id,
        hospital: body.hospital,
        city: body.city,
        meetLocation: body.meetLocation,
        windowStart: start,
        windowEnd: end,
        supportType: body.supportType,
        note: body.note,
        guidelinesAckAt: new Date(),
      },
    });
    res.status(201).json(created);
  }),
);

companionRouter.post(
  "/:id/offer",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const request = await prisma.companionRequest.findUnique({ where: { id: req.params.id } });
    if (!request) throw new HttpError(404, "That companion request was not found.");
    if (request.requesterId === user.id) {
      throw new HttpError(400, "You cannot accompany your own visit.");
    }
    const updated = await prisma.companionRequest.update({
      where: { id: request.id },
      data: { companionId: user.id, status: "matched" },
    });
    await prisma.notification.create({
      data: {
        userId: request.requesterId,
        kind: "companion",
        title: "A sister offered to walk with you",
        body: `${user.handle} offered to meet you in the lobby.`,
      },
    });
    emitToUser(request.requesterId, "notification", {
      title: "A sister offered to walk with you",
      body: `${user.handle} offered to meet you in the lobby.`,
    });
    res.json(updated);
  }),
);
