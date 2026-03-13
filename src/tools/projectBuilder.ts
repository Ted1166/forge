// forge/src/tools/projectBuilder.ts

import path from "path";
import fs from "fs";
import { createFile, writeToDisk, clearSession, getSessionFiles } from "../builder/scaffolder";
import { packDirectory, cleanupDir } from "../builder/packager";
import { uploadZip } from "../api/files";
import { BuildResult, UploadedFile } from "../types";
import { OUTPUT_DIR, TEMP_DIR } from "../config/constants";
import { logger } from "../agent/logger";

// ── Handle: create_file tool call ─────────────────────────────────────────────

export function handleCreateFile(
  sessionId: string,
  filePath: string,
  content: string
): string {
  createFile(sessionId, filePath, content);
  return `✅ File created: ${filePath}`;
}

// ── Handle: finalize_project tool call ───────────────────────────────────────

export async function handleFinalizeProject(
  sessionId: string,
  projectName: string,
  summary: string
): Promise<{ result: BuildResult; uploaded: UploadedFile | null }> {
  const slug = projectName.toLowerCase().replace(/[^a-z0-9]/g, "-");
  const timestamp = Date.now();
  const tempDir = path.join(TEMP_DIR, `${slug}-${timestamp}`);
  const zipPath = path.join(OUTPUT_DIR, `${slug}-${timestamp}.zip`);

  // Write all session files to temp disk
  writeToDisk(sessionId, tempDir);

  const files = getSessionFiles(sessionId);
  logger.info(`📂 Finalizing ${files.length} files → ${path.basename(zipPath)}`);

  // Package into zip
  await packDirectory(tempDir, zipPath);

  // Cleanup temp
  cleanupDir(tempDir);
  clearSession(sessionId);

  const buildResult: BuildResult = {
    files,
    zip_path: zipPath,
    summary,
    project_type: detectTypeFromFiles(files.map((f) => f.path)),
  };

  // Upload to Seedstr
  const uploaded = await uploadZip(zipPath);

  return { result: buildResult, uploaded };
}

// ── Detect project type from file list ───────────────────────────────────────

function detectTypeFromFiles(filePaths: string[]): string {
  const joined = filePaths.join(" ").toLowerCase();
  if (joined.includes("dashboard")) return "dashboard";
  if (joined.includes("portfolio")) return "portfolio";
  if (joined.includes("store") || joined.includes("cart")) return "ecommerce";
  if (joined.includes("blog")) return "blog";
  return "landing";
}

// ── Ensure output directories exist ──────────────────────────────────────────

export function ensureDirectories(): void {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}