import { verifyWebhook } from "@clerk/express/webhooks";
import { Router } from "express";

import { env } from "../config/env.js";
import { logger } from "../lib/logger.js";
import { ensureUser, type ClerkUserHint } from "../lib/users.js";

export const clerkWebhookRouter = Router();

clerkWebhookRouter.post("/", async (req, res) => {
  try {
    const event = await verifyWebhook(req, {
      signingSecret: env.CLERK_WEBHOOK_SIGNING_SECRET || env.CLERK_WEBHOOK_SECRET || undefined,
    });
    if (event.type === "user.created" || event.type === "user.updated") {
      const clerkId = event.data.id;
      if (clerkId) await ensureUser(clerkId, event.data as ClerkUserHint);
    }
    res.json({ received: true });
  } catch (error) {
    logger.error({ err: error }, "clerk webhook failed");
    res.status(400).json({ error: { status: 400, message: "Webhook verification failed." } });
  }
});
