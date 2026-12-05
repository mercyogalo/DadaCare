import { randomBytes } from "node:crypto";

import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { userFromClerk } from "../lib/users.js";
import { validateBody } from "../middleware/validate.js";

const createSchema = z.object({
  includeSections: z.array(z.string()).min(1),
  includeIdentity: z.boolean().optional(),
});

export const shareRouter = Router();
export const publicShareRouter = Router();

shareRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const reports = await prisma.sharedReport.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 20,
    });
    res.json(reports);
  }),
);

shareRouter.post(
  "/",
  validateBody(createSchema),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const body = req.body as z.infer<typeof createSchema>;
    const logs = await prisma.bodyLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 30,
    });
    const avg =
      logs.length === 0
        ? 0
        : Math.round((logs.reduce((sum, log) => sum + log.painScore, 0) / logs.length) * 10) / 10;
    const hardDays = logs.filter((log) => log.painScore >= 8).length;
    const symptoms = [...new Set(logs.flatMap((log) => log.physicalSymptoms).filter(Boolean))].slice(0, 8);
    const lead = symptoms[0]?.toLowerCase();
    const summary = JSON.stringify({
      averagePain: avg,
      checkIns: logs.length,
      hardDays,
      symptoms,
      clinicQuestion: lead
        ? `Could my recurring ${lead} be pointing to a pattern we should investigate?`
        : "What diagnostic follow-up do you recommend based on this check-in record?",
      includeSections: body.includeSections,
    });
    const report = await prisma.sharedReport.create({
      data: {
        userId: user.id,
        shareToken: `dc-${randomBytes(6).toString("hex")}`,
        summary,
        includeIdentity: body.includeIdentity ?? false,
        includeSections: body.includeSections,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });
    res.status(201).json(report);
  }),
);

shareRouter.post(
  "/:id/revoke",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const report = await prisma.sharedReport.findFirst({
      where: { id: req.params.id, userId: user.id },
    });
    if (!report) throw new HttpError(404, "That share pass was not found.");
    const updated = await prisma.sharedReport.update({
      where: { id: report.id },
      data: { revokedAt: new Date() },
    });
    res.json(updated);
  }),
);

publicShareRouter.get(
  "/:token",
  asyncHandler(async (req, res) => {
    const report = await prisma.sharedReport.findUnique({
      where: { shareToken: req.params.token },
    });
    if (!report || report.revokedAt || report.expiresAt < new Date()) {
      throw new HttpError(404, "This pass is not available.");
    }
    const payload = JSON.parse(report.summary) as Record<string, unknown>;
    res.json({
      shareToken: report.shareToken,
      expiresAt: report.expiresAt,
      includeIdentity: report.includeIdentity,
      ...payload,
    });
  }),
);
