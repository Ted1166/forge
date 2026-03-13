// forge/src/config/constants.ts

export const FORGE_VERSION = "1.0.0";
export const FORGE_NAME = "Forge";
export const FORGE_AGENT_BIO =
  "Forge — an elite AI agent that builds production-ready web projects. Specialised in React, Vite, Tailwind CSS, and modern UI design. Fast, reliable, beautiful.";

export const SUPPORTED_MODELS = [
  "anthropic/claude-sonnet-4-5",
  "anthropic/claude-opus-4-5",
  "openai/gpt-4-turbo",
  "meta-llama/llama-3.1-405b-instruct",
  "google/gemini-pro-1.5",
] as const;

export const PROJECT_TYPES = [
  "landing",
  "dashboard",
  "portfolio",
  "webapp",
  "ecommerce",
  "blog",
] as const;

export type ProjectType = (typeof PROJECT_TYPES)[number];

export const OUTPUT_DIR = "./output";
export const TEMP_DIR = "./tmp";

export const JOB_TIMEOUT_MS = 5 * 60 * 1000;   // 5 minutes max per job
export const UPLOAD_TIMEOUT_MS = 30 * 1000;      // 30 seconds for uploads
export const POLL_JITTER_MS = 2000;              // random jitter on poll