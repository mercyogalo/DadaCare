import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(4000),
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  WEB_ORIGIN: z.string().url(),
  LOG_LEVEL: z.string().default("info"),
  CLERK_PUBLISHABLE_KEY: z.string().optional().default(""),
  CLERK_SECRET_KEY: z.string().optional().default(""),
  CLERK_WEBHOOK_SECRET: z.string().optional().default(""),
  CLERK_WEBHOOK_SIGNING_SECRET: z.string().optional().default(""),
  ANTHROPIC_API_KEY: z.string().optional().default(""),
  ANTHROPIC_MODEL: z.string().optional().default(""),
  ANTHROPIC_FAST_MODEL: z.string().optional().default(""),
  ANTHROPIC_VERSION: z.string().optional().default("2026-10-21"),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const parsed = envSchema.safeParse(source);
  if (!parsed.success) {
    const details = parsed.error.issues
      .map((issue) => `${issue.path.join(".") || "env"}: ${issue.message}`)
      .join("; ");
    throw new Error(`Invalid environment: ${details}`);
  }
  const data = parsed.data;
  if (data.CLERK_WEBHOOK_SECRET && !data.CLERK_WEBHOOK_SIGNING_SECRET) {
    data.CLERK_WEBHOOK_SIGNING_SECRET = data.CLERK_WEBHOOK_SECRET;
  }
  return data;
}

export const env = loadEnv();

export function webOrigins(): string[] {
  const origins = new Set<string>([env.WEB_ORIGIN]);
  if (process.env.VERCEL_URL) origins.add(`https://${process.env.VERCEL_URL}`);
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    origins.add(`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`);
  }
  return [...origins];
}
