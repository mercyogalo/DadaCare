import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { publicUser } from "../lib/serialize.js";
import { userFromClerk } from "../lib/users.js";
import { prisma } from "../lib/prisma.js";
import { validateBody } from "../middleware/validate.js";

const patchSchema = z.object({
  handle: z
    .string()
    .min(3)
    .max(24)
    .regex(/^[a-zA-Z0-9_]+$/)
    .optional(),
  city: z.string().max(80).optional(),
  conditionTags: z.array(z.string()).max(8).optional(),
  trustedContactPhone: z.string().max(40).optional().nullable(),
});

export const meRouter = Router();

meRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    res.json(publicUser(user));
  }),
);

meRouter.patch(
  "/",
  validateBody(patchSchema),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const body = req.body as z.infer<typeof patchSchema>;
    if (body.handle) {
      const handleTaken = await prisma.user.findFirst({
        where: { handle: body.handle, NOT: { id: user.id } },
      });
      if (handleTaken) {
        res.status(409).json({ error: { status: 409, message: "That handle is already taken." } });
        return;
      }
    }
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        handle: body.handle ?? user.handle,
        city: body.city ?? user.city,
        conditionTags: body.conditionTags ?? user.conditionTags,
        trustedContactPhone: body.trustedContactPhone ?? user.trustedContactPhone,
        onboardedAt: user.onboardedAt ?? new Date(),
      },
    });
    res.json(publicUser(updated));
  }),
);
