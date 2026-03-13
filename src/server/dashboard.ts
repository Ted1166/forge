import http from "http";
import { ForgeRunner } from "../agent/runner";

const PORT = 4242;
let eventBuffer: unknown[] = [];
let eventCounter = 0;
const recentJobs: unknown[] = [];
const submissions: unknown[] = [];
const tokenHistory: unknown[] = [];

function pushEvent(raw: unknown) {
  try {
    const e = raw as { type: string; timestamp: unknown; message: string; data?: Record<string, unknown> };
    eventCounter++;
    const stored = {
      id: String(eventCounter),
      type: String(e.type ?? "unknown"),
      timestamp: e.timestamp instanceof Date ? e.timestamp.toISOString() : String(e.timestamp ?? new Date().toISOString()),
      message: String(e.message ?? ""),
      data: e.data,
    };
    eventBuffer.push(stored);
    if (eventBuffer.length > 200) eventBuffer = eventBuffer.slice(-200);
    if (e.type === "job_found" && e.data) {
      recentJobs.unshift({ id: e.data["job_id"], title: stored.message, budget: e.data["budget"], status: "open", created_at: stored.timestamp });
      if (recentJobs.length > 20) recentJobs.pop();
    }
    if (e.type === "submission_sent" && e.data) {
      submissions.unshift({ id: e.data["submission_id"] ?? String(Date.now()), job_id: e.data["job_id"], job_title: stored.message, status: "submitted", created_at: stored.timestamp });
      if (submissions.length > 20) submissions.pop();
    }
  } catch { /* never crash */ }
}

function safeJson(d: unknown): string {
  try { return JSON.stringify(d ?? null); } catch { return '{"error":"serialize failed"}'; }
}

export function startDashboardServer(runner: ForgeRunner): void {
  try { runner.on("event", pushEvent); } catch { /**/ }

  const server = http.createServer((req, res) => {
    res.setHeader("Content-Type", "application/json");
    res.setHeader("Access-Control-Allow-Origin", "*");
    res.setHeader("Cache-Control", "no-cache");
    if (req.method === "OPTIONS") { res.writeHead(204); res.end(); return; }
    const path = (req.url ?? "/").split("?")[0];
    const qs = (req.url ?? "").includes("?") ? new URLSearchParams((req.url ?? "").split("?")[1]) : new URLSearchParams();
    try {
      if (path === "/api/status") {
        const s = runner.stats ?? {};
        res.writeHead(200);
        res.end(safeJson({ alive: true, running: true, model: process.env.OPENROUTER_MODEL ?? "—", wallet: process.env.WALLET_ADDRESS ?? "—", wallet_type: process.env.WALLET_TYPE ?? "ETH", poll_interval: Number(process.env.POLL_INTERVAL ?? 10), stats: { uptime_ms: Number(s.uptime_ms ?? 0), jobs_processed: Number(s.jobs_processed ?? 0), jobs_skipped: Number(s.jobs_skipped ?? 0), jobs_failed: Number(s.jobs_failed ?? 0), total_tokens: Number(s.total_tokens ?? 0), total_cost_usd: Number(s.total_cost_usd ?? 0), avg_tokens_per_job: Number(s.avg_tokens_per_job ?? 0), avg_cost_per_job: Number(s.avg_cost_per_job ?? 0) } }));
      } else if (path === "/api/events") {
        const limit = Math.min(Number(qs.get("limit") ?? 50), 200);
        res.writeHead(200); res.end(safeJson(eventBuffer.slice(-limit)));
      } else if (path === "/api/jobs/recent") {
        res.writeHead(200); res.end(safeJson(recentJobs));
      } else if (path === "/api/submissions") {
        res.writeHead(200); res.end(safeJson(submissions));
      } else if (path === "/api/tokens/history") {
        res.writeHead(200); res.end(safeJson(tokenHistory));
      } else {
        res.writeHead(404); res.end(safeJson({ error: "not found" }));
      }
    } catch (err) {
      try { res.writeHead(500); res.end(safeJson({ error: String(err) })); } catch { /**/ }
    }
  });

  server.on("error", (e: NodeJS.ErrnoException) => { console.error("[dashboard] FAILED TO START:", e.message); if (e.code === 'EADDRINUSE') console.error("[dashboard] Port 4242 already in use — run: fuser -k 4242/tcp"); });
  server.listen(PORT, '127.0.0.1', () => console.log(`\n📊 Dashboard → http://localhost:${PORT}\n`));
}
