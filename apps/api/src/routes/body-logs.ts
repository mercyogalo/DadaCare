import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { HttpError } from "../lib/http-error.js";
import { prisma } from "../lib/prisma.js";
import { userFromClerk } from "../lib/users.js";
import { validateBody } from "../middleware/validate.js";
import { interpretCheckIn } from "../services/body-log-service.js";

const createSchema = z.object({
  transcript: z.string().min(3).max(8000),
  language: z.string().max(12).optional(),
});

export const bodyLogsRouter = Router();

bodyLogsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const logs = await prisma.bodyLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 90,
    });
    res.json(logs);
  }),
);

bodyLogsRouter.get(
  "/stats",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const logs = await prisma.bodyLog.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "asc" },
    });
    const thisMonth = logs.filter((log) => {
      const now = new Date();
      return (
        log.createdAt.getMonth() === now.getMonth() && log.createdAt.getFullYear() === now.getFullYear()
      );
    });
    const avg =
      logs.length === 0
        ? 0
        : Math.round((logs.reduce((sum, log) => sum + log.painScore, 0) / logs.length) * 10) / 10;
    const hardDays = logs.filter((log) => log.painScore >= 8).length;
    const counts = new Map<string, number>();
    for (const log of logs) {
      for (const symptom of log.physicalSymptoms) {
        if (!symptom || symptom === "Not specified") continue;
        counts.set(symptom, (counts.get(symptom) ?? 0) + 1);
      }
    }
    const topSymptoms = [...counts.entries()]
      .sort((left, right) => right[1] - left[1])
      .slice(0, 5)
      .map(([label, days]) => ({ label, days }));
    const recentEmotions = [
      ...new Set(
        logs
          .slice(-12)
          .map((log) => log.emotionalState)
          .filter((value) => value && value !== "Not specified"),
      ),
    ];
    res.json({
      checkInsThisMonth: thisMonth.length,
      averagePain: avg,
      hardDays,
      mostFrequentSymptom: topSymptoms[0]?.label ?? "Not enough data yet",
      topSymptoms,
      recentEmotions,
      series: logs.map((log) => ({
        day: log.createdAt.toLocaleDateString("en-KE", { day: "2-digit", month: "short" }),
        pain: log.painScore,
        createdAt: log.createdAt,
      })),
    });
  }),
);

bodyLogsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const log = await prisma.bodyLog.findFirst({
      where: { id: req.params.id, userId: user.id },
    });
    if (!log) throw new HttpError(404, "That check-in was not found.");
    res.json(log);
  }),
);

bodyLogsRouter.post(
  "/",
  validateBody(createSchema),
  asyncHandler(async (req, res) => {
    const user = await userFromClerk(req.clerkUserId!);
    const body = req.body as z.infer<typeof createSchema>;
    const extracted = await interpretCheckIn(body.transcript, body.language ?? "en");
    const log = await prisma.bodyLog.create({
      data: { userId: user.id, ...extracted },
    });
    res.status(201).json(log);
  }),
);
