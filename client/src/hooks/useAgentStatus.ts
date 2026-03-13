// forge/client/src/hooks/useAgentStatus.ts

import { useState, useEffect, useCallback } from "react";
import { AgentStatus } from "../types";

const DEFAULT_STATUS: AgentStatus = {
  alive: false,
  running: false,
  model: "—",
  wallet: "—",
  wallet_type: "ETH",
  poll_interval: 10,
  stats: {
    uptime_ms: 0,
    jobs_processed: 0,
    jobs_skipped: 0,
    jobs_failed: 0,
    total_tokens: 0,
    total_cost_usd: 0,
    avg_tokens_per_job: 0,
    avg_cost_per_job: 0,
  },
};

export function useAgentStatus(intervalMs = 3000) {
  const [status, setStatus] = useState<AgentStatus>(DEFAULT_STATUS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetch_ = useCallback(async () => {
    try {
      const res = await fetch("/api/status");
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data: AgentStatus = await res.json();
      setStatus(data);
      setError(null);
    } catch (err) {
      setError((err as Error).message);
      setStatus((prev) => ({ ...prev, alive: false }));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch_();
    const id = setInterval(fetch_, intervalMs);
    return () => clearInterval(id);
  }, [fetch_, intervalMs]);

  return { status, loading, error };
}