import express from "express";

const port = Number(process.env.PORT ?? 4000);
const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

const server = app.listen(port, "0.0.0.0");

const shutdown = () => {
  server.close(() => process.exit(0));
};

process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
