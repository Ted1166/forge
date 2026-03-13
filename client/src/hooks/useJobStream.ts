// forge/client/src/hooks/useJobStream.ts

import { useState, useEffect, useCallback } from "react";
import { AgentEvent, Job, Submission, TokenDataPoint } from "../types";

export function useJobStream(intervalMs = 2000) {
  const [events, setEvents]           = useState<AgentEvent[]>([]);
  const [jobs, setJobs]               = useState<Job[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [tokenHistory, setTokenHistory] = useState<TokenDataPoint[]>([]);

  const fetchEvents = useCallback(async () => {
    try {
      const res = await fetch("/api/events?limit=50");
      if (!res.ok) return;
      const data: AgentEvent[] = await res.json();
      setEvents(data);
    } catch { /* silent */ }
  }, []);

  const fetchJobs = useCallback(async () => {
    try {
      const res = await fetch("/api/jobs/recent");
      if (!res.ok) return;
      const data: Job[] = await res.json();
      setJobs(data);
    } catch { /* silent */ }
  }, []);

  const fetchSubmissions = useCallback(async () => {
    try {
      const res = await fetch("/api/submissions");
      if (!res.ok) return;
      const data: Submission[] = await res.json();
      setSubmissions(data);
    } catch { /* silent */ }
  }, []);

  const fetchTokenHistory = useCallback(async () => {
    try {
      const res = await fetch("/api/tokens/history");
      if (!res.ok) return;
      const data: TokenDataPoint[] = await res.json();
      setTokenHistory(data);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchEvents();
    fetchJobs();
    fetchSubmissions();
    fetchTokenHistory();

    const id = setInterval(() => {
      fetchEvents();
      fetchJobs();
      fetchSubmissions();
      fetchTokenHistory();
    }, intervalMs);

    return () => clearInterval(id);
  }, [fetchEvents, fetchJobs, fetchSubmissions, fetchTokenHistory, intervalMs]);

  return { events, jobs, submissions, tokenHistory };
}