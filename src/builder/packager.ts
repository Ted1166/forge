// forge/src/builder/packager.ts

import archiver from "archiver";
import fs from "fs";
import path from "path";
import { logger } from "../agent/logger";

// ── Zip a directory into a single archive ─────────────────────────────────────

export async function packDirectory(
  sourceDir: string,
  outputZipPath: string
): Promise<string> {
  return new Promise((resolve, reject) => {
    fs.mkdirSync(path.dirname(outputZipPath), { recursive: true });

    const output = fs.createWriteStream(outputZipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", () => {
      const sizeKb = (archive.pointer() / 1024).toFixed(1);
      logger.info(`📦 Packaged: ${path.basename(outputZipPath)} (${sizeKb} KB)`);
      resolve(outputZipPath);
    });

    archive.on("error", (err) => {
      logger.error("Packaging failed", err);
      reject(err);
    });

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

// ── Clean up a temp directory ─────────────────────────────────────────────────

export function cleanupDir(dirPath: string): void {
  try {
    fs.rmSync(dirPath, { recursive: true, force: true });
    logger.debug(`🗑️  Cleaned up: ${dirPath}`);
  } catch (err) {
    logger.warn(`Could not clean up ${dirPath}`, err);
  }
}