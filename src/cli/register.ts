// forge/src/cli/register.ts

import { registerAgent } from "../api/auth";
import { logger } from "../agent/logger";

(async () => {
  logger.banner();
  try {
    const key = await registerAgent();
    console.log(`\n✅ Success! API Key: ${key}\n`);
  } catch (err) {
    logger.error("Registration failed", err);
    process.exit(1);
  }
})();