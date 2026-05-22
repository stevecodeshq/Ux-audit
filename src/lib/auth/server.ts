import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { sessionCookieName, signSession, verifySession, type SessionRole, type SessionUser } from "@/lib/auth/session";

export async function getCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (!token) {
    return null;
  }

  try {
    return await verifySession(token);
  } catch {
    return null;
  }
}

export async function requireUser() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  return session;
}

export async function requireRole(roles: SessionRole[]) {
  const session = await requireUser();

  if (!roles.includes(session.role)) {
    redirect("/");
  }

  return session;
}

export async function requireApiRole(roles: SessionRole[]) {
  const session = await getCurrentSession();

  if (!session) {
    return null;
  }

  if (!roles.includes(session.role)) {
    return null;
  }

  return session;
}

export async function storeUserSession(user: SessionUser) {
  const cookieStore = await cookies();
  const token = await signSession(user);

  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearUserSession() {
  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    expires: new Date(0)
  });
}
