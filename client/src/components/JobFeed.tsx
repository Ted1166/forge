// forge/client/src/components/JobFeed.tsx

import { Job } from "../types";

interface Props {
  jobs: Job[];
}

const STATUS_STYLES: Record<string, string> = {
  open:        "text-forge-amber border-forge-amber",
  in_progress: "text-yellow-400 border-yellow-400",
  completed:   "text-forge-green border-forge-green",
  expired:     "text-forge-muted border-forge-muted",
};

function timeAgo(ts: string): string {
  const diff = Date.now() - new Date(ts).getTime();
  const s = Math.floor(diff / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  return `${h}h ago`;
}

export default function JobFeed({ jobs }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl tracking-wider text-forge-text">
          JOB FEED
        </h2>
        <span className="font-mono text-xs text-forge-muted">
          {jobs.length} recent
        </span>
      </div>

      <div className="space-y-2">
        {jobs.length === 0 ? (
          <div className="border border-forge-border bg-forge-surface flex items-center justify-center h-24">
            <span className="font-mono text-xs text-forge-muted cursor">
              No jobs yet
            </span>
          </div>
        ) : (
          jobs.map((job) => (
            <div
              key={job.id}
              className="border border-forge-border bg-forge-surface p-4 hover:border-forge-amber/40 transition-colors duration-200 animate-slide-up"
            >
              <div className="flex items-start justify-between gap-4 mb-2">
                <p className="font-body text-sm text-forge-text font-medium leading-snug line-clamp-1">
                  {job.title}
                </p>
                <span
                  className={`shrink-0 font-mono text-xs border px-2 py-0.5 ${
                    STATUS_STYLES[job.status] ?? STATUS_STYLES.expired
                  }`}
                >
                  {job.status.toUpperCase()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-forge-muted">
                  {job.id.slice(0, 8)}...
                </span>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-xs text-forge-amber font-bold">
                    ${job.budget}
                  </span>
                  <span className="font-mono text-xs text-forge-muted">
                    {timeAgo(job.created_at)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}