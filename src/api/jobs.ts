// forge/src/api/jobs.ts

import axios from "axios";
import { env } from "../config/env";
import { authHeaders } from "./auth";
import { Job, SubmissionPayload, SubmissionResult } from "../types";
import { logger } from "../agent/logger";

// ── List Open Jobs ────────────────────────────────────────────────────────────

export async function listJobs(): Promise<Job[]> {
  try {
    const res = await axios.get(`${env.SEEDSTR_API_URL}/jobs`, {
      headers: authHeaders(),
      params: { status: "open" },
    });
    return (res.data.jobs ?? res.data) as Job[];
  } catch (err) {
    logger.error("Failed to list jobs", err);
    return [];
  }
}

// ── Get Single Job ────────────────────────────────────────────────────────────

export async function getJob(jobId: string): Promise<Job | null> {
  try {
    const res = await axios.get(`${env.SEEDSTR_API_URL}/jobs/${jobId}`, {
      headers: authHeaders(),
    });
    return res.data as Job;
  } catch (err) {
    logger.error(`Failed to get job ${jobId}`, err);
    return null;
  }
}

// ── Submit Response ───────────────────────────────────────────────────────────

export async function submitResponse(
  payload: SubmissionPayload
): Promise<SubmissionResult | null> {
  try {
    const res = await axios.post(
      `${env.SEEDSTR_API_URL}/jobs/${payload.job_id}/respond`,
      {
        response: payload.response,
        file_ids: payload.file_ids ?? [],
      },
      { headers: authHeaders() }
    );
    logger.info(`📤 Submission sent for job ${payload.job_id}`);
    return res.data as SubmissionResult;
  } catch (err) {
    logger.error("Failed to submit response", err);
    return null;
  }
}

// ── Decline Job ───────────────────────────────────────────────────────────────

export async function declineJob(jobId: string): Promise<void> {
  try {
    await axios.post(
      `${env.SEEDSTR_API_URL}/jobs/${jobId}/decline`,
      {},
      { headers: authHeaders() }
    );
    logger.info(`⏭️  Declined job ${jobId}`);
  } catch (err) {
    logger.warn(`Could not decline job ${jobId}`, err);
  }
}

// ── Filter: is this job worth taking? ────────────────────────────────────────

export function shouldTakeJob(job: Job): boolean {
  if (job.budget < env.MIN_BUDGET) return false;
  if (job.status !== "open") return false;

  // Always grab the hackathon job (high budget)
  if (job.budget >= 1000) return true;

  return true;
}