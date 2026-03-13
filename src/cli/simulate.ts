// forge/src/cli/simulate.ts

import { processJob } from "../agent/processor";
import { ensureDirectories } from "../tools/projectBuilder";
import { logger } from "../agent/logger";
import { Job } from "../types";

const MOCK_JOB: Job = {
  id: "simulate-001",
  title: "Build a SaaS landing page for a project management tool",
  description: `
    Build a stunning, production-ready landing page for "TaskFlow" — a SaaS project management tool.

    Requirements:
    - Modern hero section with a bold headline and CTA
    - Features section (at least 6 features with icons)
    - Pricing section (3 tiers: Starter, Pro, Enterprise)
    - Testimonials section (3 fake testimonials)
    - FAQ accordion section
    - Final CTA section
    - Professional footer

    Style: Dark theme, purple/violet gradient accents, glassmorphism cards.
    Stack: React + Vite + Tailwind CSS.
    Must be mobile responsive and immediately deployable.
  `,
  budget: 50,
  currency: "USD",
  status: "open",
  created_at: new Date().toISOString(),
  expires_at: new Date(Date.now() + 86400000).toISOString(),
  poster_id: "simulation",
};

(async () => {
  logger.banner();
  logger.info("🧪 Running job simulation...\n");
  ensureDirectories();

  try {
    const result = await processJob(MOCK_JOB);
    if (result) {
      logger.info("✅ Simulation complete. Check /output for the zip.");
    } else {
      logger.warn("Simulation finished but no submission result.");
    }
  } catch (err) {
    logger.error("Simulation failed", err);
  }
})();