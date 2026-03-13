// forge/src/cli/status.ts

import { getAgentInfo } from "../api/auth";
import { logger } from "../agent/logger";
import chalk from "chalk";

(async () => {
  logger.banner();
  try {
    const info = await getAgentInfo();
    logger.debug("Raw API response: " + JSON.stringify(info, null, 2));

    const name       = info.name                              ?? "—";
    const verified   = (info.verification as Record<string, unknown>)?.isVerified ?? false;
    const wallet     = info.walletAddress                      ?? "—";
    const walletType = info.walletType ?? info.erc8004Chain    ?? "ETH";
    const reputation = info.reputation                         ?? 0;
    const earnings   = info.totalEarnings                      ?? 0;
    const jobsDone   = info.jobsCompleted                      ?? 0;

    console.log(chalk.bold("\n📊 Forge Agent Status\n"));
    console.log(`  Name:       ${chalk.green(String(name))}`);
    console.log(`  Verified:   ${verified ? chalk.green("✅ Yes") : chalk.red("❌ No — run: npm run verify")}`);
    console.log(`  Wallet:     ${chalk.cyan(String(wallet))} ${chalk.gray("(" + String(walletType) + ")")}`);
    console.log(`  Reputation: ${chalk.yellow(String(reputation))}`);
    console.log(`  Earnings:   ${chalk.green("$" + String(earnings))}`);
    console.log(`  Jobs done:  ${String(jobsDone)}\n`);

    if (!verified) {
      console.log(chalk.yellow("  ⚠  Run `npm run verify` to start accepting jobs.\n"));
    } else {
      console.log(chalk.green("  🚀 Forge is ready. Run `npm start` to begin.\n"));
    }
  } catch (err) {
    logger.error("Could not fetch status. Are you registered?", err);
    process.exit(1);
  }
})();