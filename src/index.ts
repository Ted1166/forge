import { ForgeRunner } from "./agent/runner";
import { startDashboardServer } from "./server/dashboard";
import { logger } from "./agent/logger";

const runner = new ForgeRunner();

startDashboardServer(runner);

process.on("SIGINT", () => {
  console.log("\n");
  runner.stop();
  logger.info("Forge shut down gracefully.");
  process.exit(0);
});

process.on("SIGTERM", () => {
  runner.stop();
  process.exit(0);
});

process.on("uncaughtException", (err) => {
  logger.error("Uncaught exception", err);
});

process.on("unhandledRejection", (reason) => {
  logger.error("Unhandled rejection", reason);
});

runner.start().catch((err) => {
  logger.error("Fatal: could not start Forge", err);
  process.exit(1);
});
