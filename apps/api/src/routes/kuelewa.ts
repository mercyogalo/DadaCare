import { Router } from "express";
import { z } from "zod";

import { asyncHandler } from "../lib/async-handler.js";
import { validateBody } from "../middleware/validate.js";
import { explainWithKuelewa } from "../services/kuelewa-service.js";

const askSchema = z.object({
  question: z.string().min(3).max(2000),
});

export const kuelewaRouter = Router();

kuelewaRouter.post(
  "/",
  validateBody(askSchema),
  asyncHandler(async (req, res) => {
    const { question } = req.body as z.infer<typeof askSchema>;
    const answer = await explainWithKuelewa(question);
    res.json({ question, ...answer });
  }),
);
