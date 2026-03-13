// forge/src/api/files.ts

import axios from "axios";
import fs from "fs";
import FormData from "form-data";
import path from "path";
import { env } from "../config/env";
import { authHeaders } from "./auth";
import { UploadedFile } from "../types";
import { logger } from "../agent/logger";
import { UPLOAD_TIMEOUT_MS } from "../config/constants";

// ── Upload a zip file to Seedstr storage ──────────────────────────────────────

export async function uploadZip(zipPath: string): Promise<UploadedFile | null> {
  const fileName = path.basename(zipPath);
  logger.info(`📦 Uploading ${fileName}...`);

  try {
    const form = new FormData();
    form.append("file", fs.createReadStream(zipPath), {
      filename: fileName,
      contentType: "application/zip",
    });

    const res = await axios.post(
      `${env.SEEDSTR_API_URL}/files/upload`,
      form,
      {
        headers: {
          ...authHeaders(),
          ...form.getHeaders(),
        },
        timeout: UPLOAD_TIMEOUT_MS,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      }
    );

    const uploaded = res.data as UploadedFile;
    logger.info(`✅ Uploaded: ${uploaded.name} (${uploaded.id})`);
    return uploaded;
  } catch (err) {
    logger.error("Failed to upload zip", err);
    return null;
  }
}

// ── Get file size in a human-readable format ──────────────────────────────────

export function humanFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}