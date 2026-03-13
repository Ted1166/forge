// forge/src/agent/logger.ts

import chalk from "chalk";
import { env } from "../config/env";
import { AgentEvent, AgentEventType } from "../types";

const levels = { debug: 0, info: 1, warn: 2, error: 3 };

const icons: Record<AgentEventType, string> = {
  started:            "🟢",
  polling:            "🔄",
  job_found:          "📋",
  job_skipped:        "⏭️ ",
  job_processing:     "⚙️ ",
  job_completed:      "✅",
  job_failed:         "❌",
  submission_sent:    "📤",
  submission_accepted:"💰",
  error:              "🚨",
  stopped:            "🔴",
};

function shouldLog(level: keyof typeof levels): boolean {
  return levels[level] >= levels[env.LOG_LEVEL];
}

function timestamp(): string {
  return chalk.gray(new Date().toISOString());
}

export const logger = {
  debug(msg: string, data?: unknown) {
    if (!shouldLog("debug")) return;
    console.log(`${timestamp()} ${chalk.cyan("[DEBUG]")} ${msg}`, data ?? "");
  },

  info(msg: string, data?: unknown) {
    if (!shouldLog("info")) return;
    console.log(`${timestamp()} ${chalk.blue("[INFO] ")} ${msg}`, data ?? "");
  },

  warn(msg: string, data?: unknown) {
    if (!shouldLog("warn")) return;
    console.warn(`${timestamp()} ${chalk.yellow("[WARN] ")} ${msg}`, data ?? "");
  },

  error(msg: string, data?: unknown) {
    if (!shouldLog("error")) return;
    console.error(`${timestamp()} ${chalk.red("[ERROR]")} ${msg}`, data ?? "");
  },

  event(event: AgentEvent) {
    const icon = icons[event.type] ?? "•";
    const color =
      event.type === "error" || event.type === "job_failed"
        ? chalk.red
        : event.type === "job_completed" || event.type === "submission_accepted"
        ? chalk.green
        : event.type === "job_found" || event.type === "job_processing"
        ? chalk.yellow
        : chalk.white;

    console.log(
      `${timestamp()} ${icon}  ${color(event.message)}`
    );
  },

  banner() {
    console.log(chalk.bold.green(`
  ███████╗ ██████╗ ██████╗  ██████╗ ███████╗
  ██╔════╝██╔═══██╗██╔══██╗██╔════╝ ██╔════╝
  █████╗  ██║   ██║██████╔╝██║  ███╗█████╗  
  ██╔══╝  ██║   ██║██╔══██╗██║   ██║██╔══╝  
  ██║     ╚██████╔╝██║  ██║╚██████╔╝███████╗
  ╚═╝      ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚══════╝
  `));
    console.log(chalk.bold("  Forge AI Agent  ") + chalk.gray("v1.0.0 — Seedstr Hackathon\n"));
  },
};