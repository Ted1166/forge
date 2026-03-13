// forge/client/src/App.tsx

import { useAgentStatus } from "./hooks/useAgentStatus";
import { useJobStream }   from "./hooks/useJobStream";
import StatusPanel        from "./components/StatusPanel";
import ActivityLog        from "./components/ActivityLog";
import TokenTracker       from "./components/TokenTracker";
import JobFeed            from "./components/JobFeed";
import SubmissionCard     from "./components/SubmissionCard";

export default function App() {
  const { status, loading, error } = useAgentStatus(3000);
  const { events, jobs, submissions, tokenHistory } = useJobStream(2000);

  return (
    <div className="scanlines min-h-screen bg-forge-bg grid-bg text-forge-text font-body">

      {/* ── Top Bar ───────────────────────────────────────── */}
      <header className="border-b border-forge-border bg-forge-bg/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-display text-3xl tracking-widest text-forge-amber">
              FORGE
            </span>
            <span className="hidden sm:block font-mono text-xs text-forge-muted border border-forge-border px-2 py-0.5">
              AGENT DASHBOARD
            </span>
          </div>

          <div className="flex items-center gap-6">
            {error && (
              <span className="font-mono text-xs text-forge-red">
                ⚠ {error}
              </span>
            )}
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full ${
                  status.alive
                    ? "bg-forge-green status-dot-live"
                    : "bg-forge-red"
                }`}
              />
              <span className="font-mono text-xs text-forge-muted uppercase tracking-widest">
                {status.alive ? "CONNECTED" : "DISCONNECTED"}
              </span>
            </div>
            <span className="font-mono text-xs text-forge-muted">
              {new Date().toLocaleTimeString()}
            </span>
          </div>
        </div>
      </header>

      {/* ── Main Grid ──────────────────────────────────────── */}
      <main className="max-w-[1600px] mx-auto px-6 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr_300px] gap-6">

          {/* Left column */}
          <aside className="space-y-6">
            <StatusPanel status={status} loading={loading} />
          </aside>

          {/* Centre column */}
          <div className="space-y-6 min-w-0">
            <TokenTracker data={tokenHistory} />
            <ActivityLog events={events} />
          </div>

          {/* Right column */}
          <aside className="space-y-6">
            <JobFeed jobs={jobs} />
            <SubmissionCard submissions={submissions} />
          </aside>
        </div>
      </main>

      {/* ── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-forge-border mt-12">
        <div className="max-w-[1600px] mx-auto px-6 h-10 flex items-center justify-between">
          <span className="font-mono text-xs text-forge-muted">
            FORGE v1.0.0 — Seedstr Hackathon 2026
          </span>
          <span className="font-mono text-xs text-forge-muted">
            polling every {status.poll_interval}s
          </span>
        </div>
      </footer>
    </div>
  );
}