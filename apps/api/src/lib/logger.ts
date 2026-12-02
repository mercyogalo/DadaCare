import pino from "pino";

import { env } from "../config/env.js";

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.body",
      "res.body",
      "*.transcript",
      "*.password",
      "*.token",
      "*.secret",
      "*.apiKey",
      "*.api_key",
    ],
    remove: true,
  },
});
