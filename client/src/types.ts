// forge/client/src/types.ts

export interface AgentStats {
  uptime_ms: number;
  jobs_processed: number;
  jobs_skipped: number;
  jobs_failed: number;
  total_tokens: number;
  total_cost_usd: number;
  avg_tokens_per_job: number;
  avg_cost_per_job: number;
}

export interface AgentStatus {
  alive: boolean;
  running: boolean;
  model: string;
  wallet: string;
  wallet_type: string;
  poll_interval: number;
  stats: AgentStats;
}

export interface AgentEvent {
  id: string;
  type: string;
  timestamp: string;
  message: string;
  data?: Record<string, unknown>;
}

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  currency: string;
  status: string;
  created_at: string;
}

export interface Submission {
  id: string;
  job_id: string;
  job_title: string;
  status: "submitted" | "accepted" | "rejected";
  created_at: string;
  zip_url?: string;
  response_preview?: string;
}

export interface TokenDataPoint {
  time: string;
  tokens: number;
  cost: number;
}