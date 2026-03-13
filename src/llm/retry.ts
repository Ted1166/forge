// forge/src/llm/retry.ts

import { env } from "../config/env";
import { logger } from "../agent/logger";

// ── Exponential backoff with jitter ──────────────────────────────────────────

export async function withRetry<T>(
  fn: () => Promise<T>,
  context = "operation"
): Promise<T> {
  let attempt = 0;

  while (attempt < env.LLM_RETRY_MAX_ATTEMPTS) {
    try {
      return await fn();
    } catch (err: unknown) {
      attempt++;
      const isRetryable = isRetryableError(err);

      if (!isRetryable || attempt >= env.LLM_RETRY_MAX_ATTEMPTS) {
        logger.error(`${context} failed after ${attempt} attempt(s)`, err);
        throw err;
      }

      const delay = calcDelay(attempt);
      logger.warn(
        `${context} attempt ${attempt} failed — retrying in ${delay}ms...`
      );
      await sleep(delay);
    }
  }

  throw new Error(`${context} exhausted all retries`);
}

// ── Determine if error warrants a retry ──────────────────────────────────────

function isRetryableError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;

  const retryablePatterns = [
    "rate limit",
    "timeout",
    "network",
    "ECONNRESET",
    "ENOTFOUND",
    "503",
    "502",
    "429",
    "JSONParseError",
    "InvalidToolArguments",
  ];

  return retryablePatterns.some((pattern) =>
    err.message.toLowerCase().includes(pattern.toLowerCase())
  );
}

// ── Calculate delay with jitter ───────────────────────────────────────────────

function calcDelay(attempt: number): number {
  const base = env.LLM_RETRY_BASE_DELAY_MS;
  const max = env.LLM_RETRY_MAX_DELAY_MS;
  const exponential = base * Math.pow(2, attempt - 1);
  const jitter = Math.random() * 500;
  return Math.min(exponential + jitter, max);
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}