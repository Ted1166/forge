// forge/src/agent/responder.ts

import { SubmissionResult, BuildResult, UploadedFile } from "../types";
import { logger } from "./logger";

// ── Build the final response text for a submission ───────────────────────────

export function buildSubmissionText(
  jobTitle: string,
  buildResult: BuildResult,
  uploaded: UploadedFile | null
): string {
  const fileCount = buildResult.files.length;
  const fileList = buildResult.files.map((f) => `- \`${f.path}\``).join("\n");

  return `
# ✅ Forge AI Agent — Project Delivered

## ${jobTitle}

${buildResult.summary}

---

## 📦 Deliverables

**${fileCount} files** packaged and ready to deploy:

${fileList}

---

## 🚀 How to Run

\`\`\`bash
npm install
npm run dev
\`\`\`

Open **http://localhost:5173** in your browser.

---

## 🛠️ Tech Stack

- ⚡ React 18 + Vite 5
- 🎨 Tailwind CSS
- 📱 Fully Responsive
- 🌐 Production Ready

${uploaded ? `\n📁 **Download:** ${uploaded.url}` : ""}

---
*Built by Forge — Fast. Functional. Beautiful.*
`.trim();
}

// ── Log submission result ─────────────────────────────────────────────────────

export function logSubmissionResult(result: SubmissionResult | null): void {
  if (!result) {
    logger.error("Submission failed — no result returned");
    return;
  }

  logger.event({
    type: "submission_sent",
    timestamp: new Date(),
    message: `Submission ${result.id} sent (status: ${result.status})`,
    data: { submission_id: result.id, job_id: result.job_id },
  });
}