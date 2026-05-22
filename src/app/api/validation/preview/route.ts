import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { getZeroGptRuntimeSettings } from "@/lib/repositories/settings";
import { getDefaultTemplateRecord } from "@/lib/repositories/templates";
import type { TemplateValidationConfig } from "@/lib/types/template";
import { runArticleAudit } from "@/lib/validation";

const previewSchema = z.object({
  title: z.string(),
  bodyHtml: z.string(),
  searchIntentNotes: z.string(),
  clientAngleNotes: z.string()
});

export async function POST(request: Request) {
  const session = await requireApiRole(["WRITER", "REVIEWER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }

  const payload = await request.json().catch(() => null);
  const parsed = previewSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Invalid preview payload.", 422);
  }

  const [template, zeroGpt] = await Promise.all([
    getDefaultTemplateRecord(),
    getZeroGptRuntimeSettings()
  ]);

  if (!template) {
    return jsonError("No template is configured.", 500);
  }

  const audit = runArticleAudit({
    ...parsed.data,
    templateConfig: template.validationConfig as unknown as TemplateValidationConfig,
    aiWarningThreshold: zeroGpt.warningThreshold
  });

  return jsonSuccess(audit);
}
