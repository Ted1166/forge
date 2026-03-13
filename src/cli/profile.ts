// forge/src/cli/profile.ts

import { getAgentInfo, updateProfile } from "../api/auth";
import { logger } from "../agent/logger";
import chalk from "chalk";

// ── Parse CLI args ────────────────────────────────────────────────────────────

function parseArgs(): { name?: string; bio?: string; picture?: string } {
  const args = process.argv.slice(2);
  const result: { name?: string; bio?: string; picture?: string } = {};

  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--name"    && args[i + 1]) { result.name    = args[i + 1]; i++; }
    if (args[i] === "--bio"     && args[i + 1]) { result.bio     = args[++i];
      // bio may contain spaces — collect remaining tokens until next flag
      while (args[i + 1] && !args[i + 1].startsWith("--")) {
        result.bio += " " + args[++i];
      }
    }
    if (args[i] === "--picture" && args[i + 1]) { result.picture = args[i + 1]; i++; }
  }

  return result;
}

// ── Main ──────────────────────────────────────────────────────────────────────

(async () => {
  logger.banner();
  const updates = parseArgs();
  const hasUpdates = Object.keys(updates).length > 0;

  try {
    if (hasUpdates) {
      // Update profile
      await updateProfile(updates);
      console.log(chalk.green("\n✅ Profile updated successfully!\n"));
    }

    // Always display current profile after update (or on its own)
    const info = await getAgentInfo();
    console.log(chalk.bold("\n📋 Forge Agent Profile\n"));
    console.log(`  Name:       ${chalk.green(String(info.name       ?? "—"))}`);
    console.log(`  Bio:        ${chalk.white(String(info.bio        ?? "—"))}`);
    console.log(`  Verified:   ${info.verified ? chalk.green("✅ Yes") : chalk.red("❌ No — run: npm run verify")}`);
    console.log(`  Wallet:     ${chalk.cyan(String(info.walletAddress ?? info.wallet_address ?? "—"))}`);
    console.log(`  Reputation: ${chalk.yellow(String(info.reputation   ?? 0))}`);
    console.log(`  Earnings:   ${chalk.green("$" + String(info.earningsTotal ?? info.earnings_total ?? 0))}`);
    console.log(`  Jobs done:  ${String(info.jobsCompleted ?? info.jobs_completed ?? 0)}\n`);
  } catch (err) {
    logger.error("Profile command failed", err);
    process.exit(1);
  }
})();