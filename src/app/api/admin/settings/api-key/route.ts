import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { getZeroGptRuntimeSettings, saveZeroGptSettings } from "@/lib/repositories/settings";

const settingsSchema = z.object({
  enabled: z.boolean(),
  warningThreshold: z.number().min(0).max(100),
  apiKey: z.string().optional()
});

export async function POST(request: Request) {
  const session = await requireApiRole(["ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const payload = await request.json().catch(() => null);
  const parsed = settingsSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Invalid ZeroGPT settings payload.", 422);
  }

  await saveZeroGptSettings(parsed.data);
  const saved = await getZeroGptRuntimeSettings();

  return jsonSuccess({
    enabled: saved.enabled,
    warningThreshold: saved.warningThreshold,
    hasStoredKey: saved.hasStoredKey,
    last4: saved.last4
  });
}
