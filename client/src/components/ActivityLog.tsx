// forge/client/src/components/ActivityLog.tsx

import { useEffect, useRef } from "react";
import { AgentEvent } from "../types";

interface Props {
  events: AgentEvent[];
}

const TYPE_STYLES: Record<string, string> = {
  started:             "text-forge-green",
  polling:             "text-forge-muted",
  job_found:           "text-forge-amber",
  job_skipped:         "text-forge-muted",
  job_processing:      "text-yellow-400",
  job_completed:       "text-forge-green",
  job_failed:          "text-forge-red",
  submission_sent:     "text-blue-400",
  submission_accepted: "text-forge-green",
  error:               "text-forge-red",
  stopped:             "text-forge-red",
};

const TYPE_PREFIX: Record<string, string> = {
  started:             "▶ START",
  polling:             "· POLL ",
  job_found:           "◆ JOB  ",
  job_skipped:         "· SKIP ",
  job_processing:      "⚙ PROC ",
  job_completed:       "✓ DONE ",
  job_failed:          "✗ FAIL ",
  submission_sent:     "↑ SEND ",
  submission_accepted: "★ WIN  ",
  error:               "! ERR  ",
  stopped:             "■ STOP ",
};

function formatTime(ts: string): string {
  const d = new Date(ts);
  return d.toTimeString().slice(0, 8);
}

export default function ActivityLog({ events }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [events]);

  return (
    <div className="flex flex-col gap-4 h-full">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-2xl tracking-wider text-forge-text">
          ACTIVITY LOG
        </h2>
        <span className="font-mono text-xs text-forge-muted">
          {events.length} events
        </span>
      </div>

      <div className="flex-1 border border-forge-border bg-forge-surface overflow-y-auto min-h-0 max-h-[400px]">
        {events.length === 0 ? (
          <div className="flex items-center justify-center h-32">
            <span className="font-mono text-xs text-forge-muted cursor">
              Waiting for activity
            </span>
          </div>
        ) : (
          <div className="p-3 space-y-0.5">
            {events.map((event) => (
              <div
                key={event.id}
                className="flex gap-3 font-mono text-xs leading-5 animate-fade-in"
              >
                <span className="text-forge-muted shrink-0 tabular-nums">
                  {formatTime(event.timestamp)}
                </span>
                <span
                  className={`shrink-0 ${
                    TYPE_STYLES[event.type] ?? "text-forge-muted"
                  }`}
                >
                  {TYPE_PREFIX[event.type] ?? "· -----"}
                </span>
                <span className="text-forge-text truncate">{event.message}</span>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>
    </div>
  );
}