// forge/src/builder/scaffolder.ts

import path from "path";
import fs from "fs";
import { ProjectFile, BuildResult } from "../types";
import { TEMP_DIR } from "../config/constants";
import { logger } from "../agent/logger";
import { landingTemplate } from "./templates/landing";

// ── Holds files during a build session ───────────────────────────────────────

const buildSessions: Map<string, ProjectFile[]> = new Map();

// ── Called by tool: create_file ───────────────────────────────────────────────

export function createFile(
  sessionId: string,
  filePath: string,
  content: string
): void {
  if (!buildSessions.has(sessionId)) {
    buildSessions.set(sessionId, []);
  }
  const files = buildSessions.get(sessionId)!;

  // Replace existing file if path matches
  const idx = files.findIndex((f) => f.path === filePath);
  if (idx >= 0) {
    files[idx] = { path: filePath, content };
  } else {
    files.push({ path: filePath, content });
  }

  logger.debug(`📄 File created: ${filePath}`);
}

// ── Detect project type from prompt ──────────────────────────────────────────

export function detectProjectType(description: string): string {
  const lower = description.toLowerCase();
  if (/(dashboard|admin|analytics|stats|metrics)/.test(lower)) return "dashboard";
  if (/(portfolio|personal site|about me|showcase)/.test(lower)) return "portfolio";
  if (/(shop|store|ecommerce|e-commerce|product)/.test(lower)) return "ecommerce";
  if (/(blog|article|post|news|magazine)/.test(lower)) return "blog";
  if (/(app|application|tool|platform|saas)/.test(lower)) return "webapp";
  return "landing";
}

// ── Apply template variables ──────────────────────────────────────────────────

export function applyTemplate(
  template: Record<string, string>,
  vars: Record<string, string>
): ProjectFile[] {
  return Object.entries(template).map(([filePath, content]) => {
    let processed = content;
    for (const [key, value] of Object.entries(vars)) {
      processed = processed.replace(new RegExp(`{{${key}}}`, "g"), value);
    }
    return { path: filePath, content: processed };
  });
}

// ── Seed a session with base template ────────────────────────────────────────

export function seedFromTemplate(
  sessionId: string,
  projectName: string,
  description: string
): void {
  const slug = projectName.toLowerCase().replace(/\s+/g, "-");
  const files = applyTemplate(landingTemplate, {
    PROJECT_NAME: projectName,
    PROJECT_SLUG: slug,
    HEADLINE: projectName,
    SUBHEADLINE: "Reimagined",
    DESCRIPTION: description,
  });

  buildSessions.set(sessionId, files);
  logger.debug(`🌱 Seeded ${files.length} template files for session ${sessionId}`);
}

// ── Write files to disk for packaging ────────────────────────────────────────

export function writeToDisk(sessionId: string, outputDir: string): void {
  const files = buildSessions.get(sessionId) ?? [];
  for (const file of files) {
    const fullPath = path.join(outputDir, file.path);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, file.content, "utf-8");
  }
  logger.debug(`💾 Written ${files.length} files to ${outputDir}`);
}

// ── Get files for a session ───────────────────────────────────────────────────

export function getSessionFiles(sessionId: string): ProjectFile[] {
  return buildSessions.get(sessionId) ?? [];
}

// ── Cleanup ───────────────────────────────────────────────────────────────────

export function clearSession(sessionId: string): void {
  buildSessions.delete(sessionId);
}