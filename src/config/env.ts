// forge/src/config/env.ts

import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

const envSchema = z.object({
  // ── Required ──────────────────────────────────────
  OPENROUTER_API_KEY: z.string().min(1, "OPENROUTER_API_KEY is required"),
  WALLET_ADDRESS: z.string().min(1, "WALLET_ADDRESS is required"),
  WALLET_TYPE: z.enum(["ETH", "SOL"]).default("ETH"),

  // ── Seedstr ───────────────────────────────────────
  SEEDSTR_API_URL: z
    .string()
    .url()
    .default("https://www.seedstr.io/api/v2"),
  SEEDSTR_API_KEY: z.string().optional(),

  // ── LLM ───────────────────────────────────────────
  OPENROUTER_MODEL: z
    .string()
    .default("anthropic/claude-sonnet-4-5"),
  MAX_TOKENS: z.coerce.number().default(8192),
  TEMPERATURE: z.coerce.number().min(0).max(2).default(0.3),

  // ── Agent Behavior ────────────────────────────────
  MIN_BUDGET: z.coerce.number().default(0),
  POLL_INTERVAL: z.coerce.number().default(10),
  MAX_CONCURRENT_JOBS: z.coerce.number().default(1),

  // ── Tools ─────────────────────────────────────────
  TAVILY_API_KEY: z.string().optional(),
  TOOL_WEB_SEARCH_ENABLED: z.coerce.boolean().default(true),
  TOOL_CALCULATOR_ENABLED: z.coerce.boolean().default(true),
  TOOL_CODE_INTERPRETER_ENABLED: z.coerce.boolean().default(true),

  // ── Retry Logic ───────────────────────────────────
  LLM_RETRY_MAX_ATTEMPTS: z.coerce.number().default(5),
  LLM_RETRY_BASE_DELAY_MS: z.coerce.number().default(1000),
  LLM_RETRY_MAX_DELAY_MS: z.coerce.number().default(10000),
  LLM_RETRY_FALLBACK_NO_TOOLS: z.coerce.boolean().default(false),

  // ── Logging ───────────────────────────────────────
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error("❌ Invalid environment variables:");
  parsed.error.issues.forEach((issue) => {
    console.error(`   ${issue.path.join(".")}: ${issue.message}`);
  });
  process.exit(1);
}

export const env = parsed.data;
export type Env = typeof env;