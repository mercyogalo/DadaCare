import http from "node:http";

import { createApp } from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { ensureDefaults } from "./lib/seed.js";
import { attachSocket } from "./lib/socket.js";

const app = createApp();
const server = http.createServer(app);
attachSocket(server);

server.listen(env.PORT, "0.0.0.0", () => {
  logger.info({ port: env.PORT }, "api listening");
  ensureDefaults().catch((error) => {
    logger.error({ err: error }, "failed to seed defaults");
  });
});

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
