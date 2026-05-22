import bcrypt from "bcryptjs";
import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { createUser, listUsers } from "@/lib/repositories/users";

const createUserSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  role: z.enum(["ADMIN", "WRITER", "REVIEWER"]),
  password: z.string().min(8)
});

export async function GET() {
  const session = await requireApiRole(["ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  return jsonSuccess(await listUsers());
}

export async function POST(request: Request) {
  const session = await requireApiRole(["ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const payload = await request.json().catch(() => null);
  const parsed = createUserSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Provide a valid user name, email, role, and password.", 422);
  }

  const passwordHash = await bcrypt.hash(parsed.data.password, 10);
  const user = await createUser({
    email: parsed.data.email,
    name: parsed.data.name,
    role: parsed.data.role,
    passwordHash
  });

  return jsonSuccess(user, { status: 201 });
}
