// forge/client/src/components/SubmissionCard.tsx

import { Submission } from "../types";

interface Props {
  submissions: Submission[];
}

const STATUS_CONFIG = {
  submitted: { label: "SUBMITTED", color: "text-blue-400  border-blue-400"  },
  accepted:  { label: "ACCEPTED",  color: "text-forge-green border-forge-green" },
  rejected:  { label: "REJECTED",  color: "text-forge-red  border-forge-red"  },
};

function formatDate(ts: string): string {
  return new Date(ts).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function SubmissionCard({ submissions }: Props) {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl tracking-wider text-forge-text">
          SUBMISSIONS
        </h2>
        <span className="font-mono text-xs text-forge-muted">
          {submissions.filter((s) => s.status === "accepted").length} accepted
        </span>
      </div>

      <div className="space-y-2">
        {submissions.length === 0 ? (
          <div className="border border-forge-border bg-forge-surface flex items-center justify-center h-24">
            <span className="font-mono text-xs text-forge-muted cursor">
              No submissions yet
            </span>
          </div>
        ) : (
          submissions.map((sub) => {
            const cfg = STATUS_CONFIG[sub.status];
            return (
              <div
                key={sub.id}
                className={`border bg-forge-surface p-4 transition-colors duration-200 animate-slide-up ${
                  sub.status === "accepted"
                    ? "border-forge-green/30 glow-amber"
                    : "border-forge-border hover:border-forge-amber/20"
                }`}
              >
                {/* Top row */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <p className="font-body text-sm text-forge-text font-medium line-clamp-1">
                    {sub.job_title}
                  </p>
                  <span
                    className={`shrink-0 font-mono text-xs border px-2 py-0.5 ${cfg.color}`}
                  >
                    {cfg.label}
                  </span>
                </div>

                {/* Preview */}
                {sub.response_preview && (
                  <p className="font-mono text-xs text-forge-muted line-clamp-2 mb-3 leading-relaxed">
                    {sub.response_preview}
                  </p>
                )}

                {/* Bottom row */}
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-forge-muted">
                    {formatDate(sub.created_at)}
                  </span>
                  {sub.zip_url && (
                    <a
                      href={sub.zip_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-mono text-xs text-forge-amber hover:text-forge-amber2 transition-colors flex items-center gap-1"
                    >
                      ↓ ZIP
                    </a>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}