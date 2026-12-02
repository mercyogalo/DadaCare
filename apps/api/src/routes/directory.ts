import type { CareCategory } from "@prisma/client";
import { Router } from "express";

import { asyncHandler } from "../lib/async-handler.js";
import { prisma } from "../lib/prisma.js";

export const directoryRouter = Router();

directoryRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === "string" ? req.query.q : "";
    const city = typeof req.query.city === "string" ? req.query.city : "";
    const category = typeof req.query.category === "string" ? req.query.category : "";
    const sha = req.query.sha === "true";
    const resources = await prisma.careResource.findMany({
      where: {
        ...(q
          ? {
              OR: [
                { name: { contains: q, mode: "insensitive" } },
                { notes: { contains: q, mode: "insensitive" } },
              ],
            }
          : {}),
        ...(city ? { city } : {}),
        ...(category && category !== "all" ? { category: category as CareCategory } : {}),
        ...(sha ? { acceptsSha: true } : {}),
      },
      orderBy: { name: "asc" },
    });
    res.json(
      resources.map((item) => ({
        id: item.id,
        name: item.name,
        category: item.category,
        city: item.city,
        acceptsSha: item.acceptsSha,
        notes: item.notes,
      })),
    );
  }),
);
