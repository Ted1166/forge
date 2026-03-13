// forge/src/tools/webSearch.ts

import axios from "axios";
import { env } from "../config/env";
import { logger } from "../agent/logger";

interface SearchResult {
  title: string;
  url: string;
  snippet: string;
}

// ── Tavily search (preferred) ─────────────────────────────────────────────────

async function tavilySearch(query: string): Promise<SearchResult[]> {
  const res = await axios.post(
    "https://api.tavily.com/search",
    {
      api_key: env.TAVILY_API_KEY,
      query,
      max_results: 5,
      search_depth: "basic",
    }
  );

  return (res.data.results ?? []).map((r: Record<string, string>) => ({
    title: r.title,
    url: r.url,
    snippet: r.content,
  }));
}

// ── DuckDuckGo fallback ───────────────────────────────────────────────────────

async function duckDuckGoSearch(query: string): Promise<SearchResult[]> {
  const encoded = encodeURIComponent(query);
  const res = await axios.get(
    `https://api.duckduckgo.com/?q=${encoded}&format=json&no_redirect=1`,
    { timeout: 10_000 }
  );

  const data = res.data;
  const results: SearchResult[] = [];

  if (data.AbstractText) {
    results.push({
      title: data.AbstractSource,
      url: data.AbstractURL,
      snippet: data.AbstractText,
    });
  }

  (data.RelatedTopics ?? []).slice(0, 4).forEach((t: Record<string, string>) => {
    if (t.Text) {
      results.push({
        title: t.Text.split(" - ")[0] ?? "Result",
        url: t.FirstURL ?? "",
        snippet: t.Text,
      });
    }
  });

  return results;
}

// ── Main export ───────────────────────────────────────────────────────────────

export async function webSearch(query: string): Promise<string> {
  if (!env.TOOL_WEB_SEARCH_ENABLED) return "Web search is disabled.";

  logger.debug(`🔍 Searching: ${query}`);

  try {
    const results = env.TAVILY_API_KEY
      ? await tavilySearch(query)
      : await duckDuckGoSearch(query);

    if (results.length === 0) return "No results found.";

    return results
      .map((r, i) => `[${i + 1}] ${r.title}\n${r.snippet}\n${r.url}`)
      .join("\n\n");
  } catch (err) {
    logger.warn("Web search failed", err);
    return "Search unavailable right now.";
  }
}