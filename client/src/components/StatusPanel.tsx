// forge/client/src/components/StatusPanel.tsx

import { AgentStatus } from "../types";

interface Props {
  status: AgentStatus;
  loading: boolean;
}

function formatUptime(ms: number): string {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m ${sec}s`;
  if (m > 0) return `${m}m ${sec}s`;
  return `${sec}s`;
}

function StatBox({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  return (
    <div className="border border-forge-border bg-forge-surface p-4 flex flex-col gap-1">
      <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
        {label}
      </span>
      <span
        className={`font-mono text-2xl font-bold counter ${
          accent ? "text-forge-amber" : "text-forge-text"
        }`}
      >
        {value}
      </span>
    </div>
  );
}

export default function StatusPanel({ status, loading }: Props) {
  const isLive = status.alive && status.running;

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl tracking-wider text-forge-text">
          AGENT STATUS
        </h2>
        <div className="flex items-center gap-2">
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              loading
                ? "bg-forge-muted"
                : isLive
                ? "bg-forge-green status-dot-live"
                : "bg-forge-red"
            }`}
          />
          <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
            {loading ? "connecting" : isLive ? "live" : "offline"}
          </span>
        </div>
      </div>

      {/* Model + Wallet */}
      <div className="border border-forge-border bg-forge-surface p-4 space-y-3">
        <div className="flex justify-between items-center">
          <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
            Model
          </span>
          <span className="font-mono text-sm text-forge-amber truncate max-w-[200px]">
            {status.model}
          </span>
        </div>
        <div className="h-px bg-forge-border" />
        <div className="flex justify-between items-center">
          <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
            Wallet
          </span>
          <span className="font-mono text-xs text-forge-text">
            {status.wallet !== "—"
              ? `${status.wallet.slice(0, 6)}...${status.wallet.slice(-4)}`
              : "—"}
            {" "}
            <span className="text-forge-muted">({status.wallet_type})</span>
          </span>
        </div>
        <div className="h-px bg-forge-border" />
        <div className="flex justify-between items-center">
          <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
            Poll Interval
          </span>
          <span className="font-mono text-sm text-forge-text">
            {status.poll_interval}s
          </span>
        </div>
        <div className="h-px bg-forge-border" />
        <div className="flex justify-between items-center">
          <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
            Uptime
          </span>
          <span className="font-mono text-sm text-forge-text">
            {formatUptime(status.stats.uptime_ms)}
          </span>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-2">
        <StatBox
          label="Jobs Done"
          value={status.stats.jobs_processed}
          accent
        />
        <StatBox label="Skipped" value={status.stats.jobs_skipped} />
        <StatBox label="Failed" value={status.stats.jobs_failed} />
        <StatBox
          label="Total Cost"
          value={`$${status.stats.total_cost_usd.toFixed(4)}`}
          accent
        />
      </div>

      {/* Token summary */}
      <div className="border border-forge-border bg-forge-surface p-4 space-y-2">
        <span className="font-mono text-xs text-forge-muted uppercase tracking-widest block mb-3">
          Token Usage
        </span>
        <div className="flex justify-between">
          <span className="font-mono text-xs text-forge-muted">Total tokens</span>
          <span className="font-mono text-xs text-forge-text counter">
            {status.stats.total_tokens.toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-mono text-xs text-forge-muted">Avg / job</span>
          <span className="font-mono text-xs text-forge-text counter">
            {Math.round(status.stats.avg_tokens_per_job).toLocaleString()}
          </span>
        </div>
        <div className="flex justify-between">
          <span className="font-mono text-xs text-forge-muted">Avg cost / job</span>
          <span className="font-mono text-xs text-forge-amber counter">
            ${status.stats.avg_cost_per_job.toFixed(4)}
          </span>
        </div>
      </div>
    </div>
  );
}