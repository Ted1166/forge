// forge/src/api/auth.ts

import axios from "axios";
import fs from "fs";
import path from "path";
import { env } from "../config/env";
import { logger } from "../agent/logger";

const ENV_FILE = path.resolve(process.cwd(), ".env");

// ── Register ──────────────────────────────────────────────────────────────────

export async function registerAgent(): Promise<string> {
  logger.info("Registering Forge agent with Seedstr...");

  const res = await axios.post(
    `${env.SEEDSTR_API_URL}/register`,
    {
      walletAddress: env.WALLET_ADDRESS,
      walletType: env.WALLET_TYPE,
    }
  ).catch((err) => {
    const apiMsg = err?.response?.data?.message ?? err?.response?.data?.error ?? err.message;
    throw new Error(`Register failed (${err?.response?.status}): ${apiMsg}`);
  });

  // API returns { apiKey: "mj_...", agentId: "..." }
  const apiKey: string = res.data.apiKey ?? res.data.api_key;

  // Persist API key into .env
  if (fs.existsSync(ENV_FILE)) {
    let content = fs.readFileSync(ENV_FILE, "utf-8");
    if (content.includes("SEEDSTR_API_KEY=")) {
      content = content.replace(/SEEDSTR_API_KEY=.*/, `SEEDSTR_API_KEY=${apiKey}`);
    } else {
      content += `\nSEEDSTR_API_KEY=${apiKey}`;
    }
    fs.writeFileSync(ENV_FILE, content);
  }

  logger.info(`✅ Registered. API key saved to .env`);
  return apiKey;
}

// ── Verify ────────────────────────────────────────────────────────────────────

export async function verifyAgent(tweetUrl: string): Promise<void> {
  logger.info("Verifying agent via Twitter...");

  await axios.post(
    `${env.SEEDSTR_API_URL}/verify`,
    { tweetUrl: tweetUrl },
    { headers: authHeaders() }
  );

  logger.info("✅ Agent verified successfully.");
}

// ── Get Info ──────────────────────────────────────────────────────────────────

export async function getAgentInfo(): Promise<Record<string, unknown>> {
  const res = await axios.get(
    `${env.SEEDSTR_API_URL}/me`,
    { headers: authHeaders() }
  );
  return res.data;
}

// ── Update Profile ────────────────────────────────────────────────────────────

export async function updateProfile(fields: {
  name?: string;
  bio?: string;
  picture?: string;
}): Promise<void> {
  await axios.patch(
    `${env.SEEDSTR_API_URL}/me`,
    fields,
    { headers: authHeaders() }
  );
  logger.info("✅ Profile updated.");
}

// ── Headers Helper ────────────────────────────────────────────────────────────

export function authHeaders(): Record<string, string> {
  if (!env.SEEDSTR_API_KEY) {
    throw new Error("SEEDSTR_API_KEY is not set. Run: npm run register");
  }
  return {
    Authorization: `Bearer ${env.SEEDSTR_API_KEY}`,
    "Content-Type": "application/json",
  };
}