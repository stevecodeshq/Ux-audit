import { jsonSuccess } from "@/lib/api";
import { clearUserSession } from "@/lib/auth/server";

export async function POST() {
  await clearUserSession();
  return jsonSuccess({ ok: true });
}
