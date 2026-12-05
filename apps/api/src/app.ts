import { clerkMiddleware } from "@clerk/express";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import { pinoHttp } from "pino-http";

import { env, webOrigins } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { uploadDir } from "./lib/uploads.js";
import { errorHandler } from "./middleware/error-handler.js";
import { notFound } from "./middleware/not-found.js";
import { requireAuth } from "./middleware/require-auth.js";
import { bodyLogsRouter } from "./routes/body-logs.js";
import { circleRouter } from "./routes/circle.js";
import { companionRouter } from "./routes/companion.js";
import { directoryRouter } from "./routes/directory.js";
import { healthRouter } from "./routes/health.js";
import { kuelewaRouter } from "./routes/kuelewa.js";
import { meRouter } from "./routes/me.js";
import { publicShareRouter, shareRouter } from "./routes/share.js";
import { clerkWebhookRouter } from "./routes/webhooks.js";

export function createApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" },
    }),
  );
  app.use(
    cors({
      origin: webOrigins(),
      credentials: true,
    }),
  );
  app.use(cookieParser());
  app.use("/webhooks/clerk", express.raw({ type: "application/json" }), clerkWebhookRouter);
  app.use("/uploads", express.static(uploadDir));
  app.use(express.json({ limit: "2mb" }));
  app.use(
    pinoHttp({
      logger,
      autoLogging: {
        ignore: (req) => req.url === "/health",
      },
    }),
  );
  app.use(
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 600,
      standardHeaders: "draft-8",
      legacyHeaders: false,
    }),
  );

  app.use("/health", healthRouter);
  app.use("/public/share", publicShareRouter);

  if (env.CLERK_SECRET_KEY && env.CLERK_PUBLISHABLE_KEY) {
    app.use(clerkMiddleware());
  }

  app.use("/me", requireAuth, meRouter);
  app.use("/body-logs", requireAuth, bodyLogsRouter);
  app.use("/kuelewa", requireAuth, kuelewaRouter);
  app.use("/share-reports", requireAuth, shareRouter);
  app.use("/companion", requireAuth, companionRouter);
  app.use("/directory", requireAuth, directoryRouter);
  app.use("/circle", requireAuth, circleRouter);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
