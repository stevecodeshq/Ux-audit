import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { db } from "@/lib/db";
import { getDefaultTemplateRecord, toTemplateDto } from "@/lib/repositories/templates";
import type { TemplateValidationConfig } from "@/lib/types/template";

const templateSchema = z.object({
  name: z.string().min(3),
  clientName: z.string().min(2),
  targetAudience: z.string().min(10),
  mainKeyword: z.string().min(2),
  targetH1: z.string().min(4),
  instructionsMd: z.string().min(10)
});

export async function GET() {
  const session = await requireApiRole(["ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const template = await getDefaultTemplateRecord();

  if (!template) {
    return jsonError("No template found.", 404);
  }

  return jsonSuccess(toTemplateDto(template));
}

export async function PUT(request: Request) {
  const session = await requireApiRole(["ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const template = await getDefaultTemplateRecord();

  if (!template) {
    return jsonError("No template found.", 404);
  }

  const payload = await request.json().catch(() => null);
  const parsed = templateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Invalid template payload.", 422);
  }

  const existingConfig = template.validationConfig as unknown as TemplateValidationConfig;

  const updated = await db.template.update({
    where: { id: template.id },
    data: {
      name: parsed.data.name,
      clientName: parsed.data.clientName,
      targetAudience: parsed.data.targetAudience,
      mainKeyword: parsed.data.mainKeyword,
      targetH1: parsed.data.targetH1,
      instructionsMd: parsed.data.instructionsMd,
      validationConfig: {
        ...existingConfig,
        clientName: parsed.data.clientName,
        targetAudience: parsed.data.targetAudience,
        mainKeyword: parsed.data.mainKeyword,
        targetH1Template: parsed.data.targetH1
      }
    }
  });

  return jsonSuccess(toTemplateDto(updated));
}
