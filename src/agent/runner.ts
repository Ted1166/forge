// forge/src/agent/runner.ts

import { EventEmitter } from "events";
import { listJobs, shouldTakeJob } from "../api/jobs";
import { processJob } from "./processor";
import { logSubmissionResult } from "./responder";
import { ensureDirectories } from "../tools/projectBuilder";
import { env } from "../config/env";
import { POLL_JITTER_MS } from "../config/constants";
import { AgentEvent, AgentStats, Job } from "../types";
import { logger } from "./logger";

// ── Forge Agent Runner ────────────────────────────────────────────────────────

export class ForgeRunner extends EventEmitter {
  private running = false;
  private startTime = Date.now();
  private activeJobs = new Set<string>();

  stats: AgentStats = {
    uptime_ms: 0,
    jobs_processed: 0,
    jobs_skipped: 0,
    jobs_failed: 0,
    total_tokens: 0,
    total_cost_usd: 0,
    avg_tokens_per_job: 0,
    avg_cost_per_job: 0,
  };

  // ── Start ───────────────────────────────────────────────────────────────────

  async start(): Promise<void> {
    ensureDirectories();
    this.running = true;
    this.startTime = Date.now();

    this.emit("event", {
      type: "started",
      timestamp: new Date(),
      message: "Forge agent started — listening for jobs",
    } as AgentEvent);

    logger.banner();
    logger.event({ type: "started", timestamp: new Date(), message: "Forge is live 🚀" });

    await this.loop();
  }

  // ── Stop ────────────────────────────────────────────────────────────────────

  stop(): void {
    this.running = false;
    this.emit("event", {
      type: "stopped",
      timestamp: new Date(),
      message: "Forge agent stopped",
    } as AgentEvent);
    logger.event({ type: "stopped", timestamp: new Date(), message: "Forge stopped." });
  }

  // ── Main Poll Loop ──────────────────────────────────────────────────────────

  private async loop(): Promise<void> {
    while (this.running) {
      this.stats.uptime_ms = Date.now() - this.startTime;

      await this.poll();

      // Wait with jitter to avoid thundering herd
      const jitter = Math.random() * POLL_JITTER_MS;
      await this.sleep(env.POLL_INTERVAL * 1000 + jitter);
    }
  }

  // ── Poll for jobs ───────────────────────────────────────────────────────────

  private async poll(): Promise<void> {
    this.emit("event", {
      type: "polling",
      timestamp: new Date(),
      message: "Polling for new jobs...",
    } as AgentEvent);

    logger.debug("🔄 Polling...");

    try {
      const jobs = await listJobs();
      const eligible = jobs.filter(
        (j) => shouldTakeJob(j) && !this.activeJobs.has(j.id)
      );

      if (eligible.length === 0) {
        logger.debug("No eligible jobs found");
        return;
      }

      logger.info(`📋 Found ${eligible.length} eligible job(s)`);

      // Process up to MAX_CONCURRENT_JOBS at once
      const batch = eligible.slice(0, env.MAX_CONCURRENT_JOBS);
      await Promise.all(batch.map((job) => this.handleJob(job)));
    } catch (err) {
      logger.error("Poll error", err);
      this.emit("event", {
        type: "error",
        timestamp: new Date(),
        message: `Poll failed: ${(err as Error).message}`,
      } as AgentEvent);
    }
  }

  // ── Handle a single job ─────────────────────────────────────────────────────

  private async handleJob(job: Job): Promise<void> {
    this.activeJobs.add(job.id);

    this.emit("event", {
      type: "job_found",
      timestamp: new Date(),
      message: `Job found: "${job.title}" ($${job.budget})`,
      data: { job_id: job.id, budget: job.budget },
    } as AgentEvent);

    logger.event({
      type: "job_processing",
      timestamp: new Date(),
      message: `Processing: "${job.title}" — $${job.budget}`,
    });

    try {
      const result = await processJob(job);
      logSubmissionResult(result);

      this.stats.jobs_processed++;

      this.emit("event", {
        type: "job_completed",
        timestamp: new Date(),
        message: `Job completed: ${job.id}`,
        data: { job_id: job.id },
      } as AgentEvent);
    } catch (err) {
      logger.error(`Job ${job.id} failed`, err);
      this.stats.jobs_failed++;

      this.emit("event", {
        type: "job_failed",
        timestamp: new Date(),
        message: `Job failed: ${(err as Error).message}`,
        data: { job_id: job.id },
      } as AgentEvent);
    } finally {
      this.activeJobs.delete(job.id);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((res) => setTimeout(res, ms));
  }
}