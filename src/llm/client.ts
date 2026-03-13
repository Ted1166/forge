// forge/src/llm/client.ts

import axios from "axios";
import { env } from "../config/env";
import { withRetry } from "./retry";
import { SYSTEM_PROMPT } from "./prompt";
import { LLMRequest, LLMResponse } from "../types";
import { logger } from "../agent/logger";

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions";

// ── Tool definitions sent to the LLM ─────────────────────────────────────────

const TOOLS = [
  {
    type: "function",
    function: {
      name: "create_file",
      description:
        "Create a file with the given path and content as part of the project build.",
      parameters: {
        type: "object",
        properties: {
          path: {
            type: "string",
            description: "Relative file path, e.g. src/App.jsx",
          },
          content: {
            type: "string",
            description: "Full content of the file",
          },
        },
        required: ["path", "content"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "finalize_project",
      description:
        "Package all created files into a zip and mark the project as complete.",
      parameters: {
        type: "object",
        properties: {
          project_name: {
            type: "string",
            description: "Name for the zip file (no spaces, use hyphens)",
          },
          summary: {
            type: "string",
            description:
              "Short summary of what was built — included in the submission response",
          },
        },
        required: ["project_name", "summary"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "web_search",
      description: "Search the web for current information, design inspiration, or technical references.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Search query" },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function",
    function: {
      name: "calculator",
      description: "Evaluate a mathematical expression.",
      parameters: {
        type: "object",
        properties: {
          expression: { type: "string", description: "Math expression to evaluate" },
        },
        required: ["expression"],
      },
    },
  },
];

// ── Main LLM call ─────────────────────────────────────────────────────────────

export async function callLLM(req: LLMRequest): Promise<LLMResponse> {
  return withRetry(async () => {
    const payload = {
      model: env.OPENROUTER_MODEL,
      max_tokens: env.MAX_TOKENS,
      temperature: env.TEMPERATURE,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        ...req.messages,
      ],
      tools: req.tools ? TOOLS : undefined,
      tool_choice: req.tools ? "auto" : undefined,
    };

    const res = await axios.post(OPENROUTER_URL, payload, {
      headers: {
        Authorization: `Bearer ${env.OPENROUTER_API_KEY}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://forge-agent.dev",
        "X-Title": "Forge AI Agent",
      },
      timeout: 120_000, // 2 min timeout for large project builds
    });

    const choice = res.data.choices[0];
    const message = choice.message;
    const usage = res.data.usage;

    // Estimate cost (rough — actual depends on model)
    const costPer1kPrompt = 0.003;
    const costPer1kCompletion = 0.015;
    const cost_usd =
      ((usage.prompt_tokens / 1000) * costPer1kPrompt) +
      ((usage.completion_tokens / 1000) * costPer1kCompletion);

    logger.debug(
      `LLM response: ${usage.total_tokens} tokens (~$${cost_usd.toFixed(4)})`
    );

    return {
      content: message.content ?? "",
      tool_calls: message.tool_calls?.map((tc: Record<string, unknown>) => ({
        id: tc.id as string,
        name: (tc.function as Record<string, unknown>).name as string,
        arguments: JSON.parse((tc.function as Record<string, unknown>).arguments as string),
      })),
      usage: {
        prompt_tokens: usage.prompt_tokens,
        completion_tokens: usage.completion_tokens,
        total_tokens: usage.total_tokens,
        cost_usd,
      },
    };
  }, `LLM call (job: ${req.jobId ?? "unknown"})`);
}