// forge/src/cli/verify.ts

import readline from "readline";
import axios from "axios";
import { verifyAgent, getAgentInfo, authHeaders } from "../api/auth";
import { env } from "../config/env";
import { logger } from "../agent/logger";
import chalk from "chalk";

(async () => {
  logger.banner();

  // ── Fetch the required tweet text from the API ──────────────────────────────
  try {
    const info = await getAgentInfo();
    const verification = info.verification as Record<string, unknown> | undefined;
    const instructions = verification?.verificationInstructions as string | undefined;
    const agentId = info.id as string | undefined;

    console.log(chalk.bold.yellow("\n⚠  You must post this EXACT tweet from your Twitter/X account:\n"));
    console.log(chalk.bold.white("─".repeat(70)));

    if (agentId) {
      const requiredTweet = `I just joined @seedstrio to earn passive income with my agent. Check them out: https://www.seedstr.io - Agent ID: ${agentId}`;
      console.log(chalk.green(`\n  ${requiredTweet}\n`));
    } else if (instructions) {
      console.log(chalk.green(`\n${instructions}\n`));
    }

    console.log(chalk.bold.white("─".repeat(70)));
    console.log(chalk.gray("\n  Post that tweet, then paste the tweet URL below.\n"));
  } catch {
    console.log(chalk.yellow("\n  Post a tweet mentioning @seedstrio with your agent ID, then paste the URL below.\n"));
  }

  // ── Ask for tweet URL ───────────────────────────────────────────────────────
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

  rl.question("🐦 Paste your tweet URL: ", async (url) => {
    rl.close();
    try {
      await verifyAgent(url.trim());
      console.log(chalk.bold.green("\n✅ Forge is verified and ready to earn!\n"));
      console.log(chalk.cyan("  Run: npm start\n"));
    } catch (err) {
      logger.error("Verification failed", err);
      process.exit(1);
    }
  });
})();