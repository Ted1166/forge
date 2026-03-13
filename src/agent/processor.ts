// forge/src/agent/processor.ts

import { v4 as uuidv4 } from "uuid";
import { callLLM } from "../llm/client";
import { buildUserPrompt } from "../llm/prompt";
import { webSearch } from "../tools/webSearch";
import { calculator } from "../tools/calculator";
import { handleCreateFile, handleFinalizeProject } from "../tools/projectBuilder";
import { submitResponse } from "../api/jobs";
import { Job, LLMMessage, SubmissionResult } from "../types";
import { logger } from "./logger";

const MAX_TOOL_ROUNDS = 30; // allow many file creations

// ── Process a job end-to-end ──────────────────────────────────────────────────

export async function processJob(job: Job): Promise<SubmissionResult | null> {
  const sessionId = uuidv4();
  logger.info(`⚙️  Processing job: "${job.title}" (${job.id})`);

  const messages: LLMMessage[] = [
    {
      role: "user",
      content: buildUserPrompt(job.description),
    },
  ];

  let submissionText = "";
  let fileIds: string[] = [];

  // ── Agentic loop ─────────────────────────────────────────────────────────

  for (let round = 0; round < MAX_TOOL_ROUNDS; round++) {
    const response = await callLLM({ messages, tools: true, jobId: job.id });

    // Accumulate text
    if (response.content) {
      submissionText = response.content;
    }

    // No tool calls → agent is done
    if (!response.tool_calls || response.tool_calls.length === 0) {
      logger.debug(`Agent completed in ${round + 1} rounds`);
      break;
    }

    // Execute each tool call
    for (const toolCall of response.tool_calls) {
      const toolResult = await executeTool(toolCall.name, toolCall.arguments as Record<string, string>, sessionId);

      // If finalize_project was called, capture the file ID
      if (
        toolCall.name === "finalize_project" &&
        typeof toolResult === "object" &&
        toolResult !== null &&
        "fileId" in toolResult
      ) {
        const result = toolResult as { fileId: string; summary: string };
        fileIds = [result.fileId];
        submissionText = result.summary;
      }

      // Feed result back to conversation
      messages.push({
        role: "assistant",
        content: JSON.stringify({ tool_call_id: toolCall.id, result: toolResult }),
      });
    }

    // If we got a final file, stop the loop
    if (fileIds.length > 0) break;
  }

  // ── Submit ────────────────────────────────────────────────────────────────

  if (!submissionText) {
    submissionText = `Forge Agent completed job: ${job.title}`;
  }

  const submission = await submitResponse({
    job_id: job.id,
    response: submissionText,
    file_ids: fileIds,
  });

  return submission;
}

// ── Route tool calls to implementations ──────────────────────────────────────

async function executeTool(
  name: string,
  args: Record<string, string>,
  sessionId: string
): Promise<unknown> {
  logger.debug(`🔧 Tool call: ${name}`);

  switch (name) {
    case "create_file":
      return handleCreateFile(sessionId, args.path, args.content);

    case "finalize_project": {
      const { result, uploaded } = await handleFinalizeProject(
        sessionId,
        args.project_name,
        args.summary
      );
      if (uploaded) {
        return { fileId: uploaded.id, summary: args.summary, zip_url: uploaded.url };
      }
      return { error: "Upload failed", summary: args.summary };
    }

    case "web_search":
      return webSearch(args.query);

    case "calculator":
      return calculator(args.expression);

    default:
      return `Unknown tool: ${name}`;
  }
}