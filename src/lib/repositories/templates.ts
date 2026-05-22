import { db } from "@/lib/db";
import type { TemplateDto } from "@/lib/types/dto";

export async function getDefaultTemplateRecord() {
  return db.template.findFirst({
    orderBy: { createdAt: "asc" }
  });
}

export function toTemplateDto(template: {
  id: string;
  slug: string;
  name: string;
  clientName: string;
  targetAudience: string;
  mainKeyword: string;
  targetH1: string;
  instructionsMd: string;
  validationConfig: unknown;
}): TemplateDto {
  return {
    id: template.id,
    slug: template.slug,
    name: template.name,
    clientName: template.clientName,
    targetAudience: template.targetAudience,
    mainKeyword: template.mainKeyword,
    targetH1: template.targetH1,
    instructionsMd: template.instructionsMd,
    validationConfig: template.validationConfig as Record<string, unknown>
  };
}
