import bcrypt from "bcryptjs";
import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { storeUserSession } from "@/lib/auth/server";
import { findUserByEmail } from "@/lib/repositories/users";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8)
});

export async function POST(request: Request) {
  const payload = await request.json().catch(() => null);
  const parsed = loginSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Enter a valid email and password.", 422);
  }

  const user = await findUserByEmail(parsed.data.email);

  if (!user) {
    return jsonError("Invalid email or password.", 401);
  }

  const passwordMatches = await bcrypt.compare(
    parsed.data.password,
    user.passwordHash
  );

  if (!passwordMatches) {
    return jsonError("Invalid email or password.", 401);
  }

  await storeUserSession({
    userId: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  });

  return jsonSuccess({
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role
    }
  });
}
