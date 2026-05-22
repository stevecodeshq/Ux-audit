import { SignJWT, jwtVerify } from "jose";
import { env, requireEnv } from "@/lib/env";

export const sessionCookieName = "uxaudit_session";

export type SessionRole = "ADMIN" | "WRITER" | "REVIEWER";

export type SessionUser = {
  userId: string;
  email: string;
  name: string;
  role: SessionRole;
};

function getSecret() {
  return new TextEncoder().encode(requireEnv(env.sessionSecret, "SESSION_SECRET"));
}

export async function signSession(user: SessionUser) {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecret());
}

export async function verifySession(token: string) {
  const result = await jwtVerify(token, getSecret());
  return result.payload as unknown as SessionUser;
}
