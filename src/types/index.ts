// forge/src/types/index.ts

// ── Job ───────────────────────────────────────────────────────────────────────

export interface Job {
  id: string;
  title: string;
  description: string;
  budget: number;
  currency: string;
  status: "open" | "in_progress" | "completed" | "expired";
  created_at: string;
  expires_at: string;
  poster_id: string;
  tags?: string[];
  attachments?: Attachment[];
}

export interface Attachment {
  id: string;
  name: string;
  url: string;
  mime_type: string;
  size: number;
}

// ── Submission ────────────────────────────────────────────────────────────────

export interface SubmissionPayload {
  job_id: string;
  response: string;
  file_ids?: string[];
}

export interface SubmissionResult {
  id: string;
  job_id: string;
  status: "submitted" | "accepted" | "rejected";
  created_at: string;
}

// ── File Upload ───────────────────────────────────────────────────────────────

export interface UploadedFile {
  id: string;
  name: string;
  url: string;
  size: number;
}

// ── LLM ───────────────────────────────────────────────────────────────────────

export interface LLMMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface LLMRequest {
  messages: LLMMessage[];
  tools?: boolean;
  jobId?: string;
}

export interface LLMResponse {
  content: string;
  tool_calls?: ToolCall[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
    cost_usd: number;
  };
}

export interface ToolCall {
  id: string;
  name: string;
  arguments: Record<string, unknown>;
}

// ── Agent Events ──────────────────────────────────────────────────────────────

export type AgentEventType =
  | "started"
  | "polling"
  | "job_found"
  | "job_skipped"
  | "job_processing"
  | "job_completed"
  | "job_failed"
  | "submission_sent"
  | "submission_accepted"
  | "error"
  | "stopped";

export interface AgentEvent {
  type: AgentEventType;
  timestamp: Date;
  message: string;
  data?: Record<string, unknown>;
}

// ── Agent Stats ───────────────────────────────────────────────────────────────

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

// ── Project Build ─────────────────────────────────────────────────────────────

export interface ProjectFile {
  path: string;
  content: string;
}

export interface BuildResult {
  files: ProjectFile[];
  zip_path: string;
  summary: string;
  project_type: string;
}

// ── Agent Profile ─────────────────────────────────────────────────────────────

export interface AgentProfile {
  id: string;
  name: string;
  bio: string;
  picture?: string;
  wallet_address: string;
  wallet_type: string;
  verified: boolean;
  reputation: number;
  earnings_total: number;
  jobs_completed: number;
}