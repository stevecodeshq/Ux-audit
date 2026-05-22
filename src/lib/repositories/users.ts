import { db } from "@/lib/db";
import type { UserSummaryDto } from "@/lib/types/dto";

export function toUserSummary(user: {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "WRITER" | "REVIEWER";
}): UserSummaryDto {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  };
}

export async function findUserByEmail(email: string) {
  return db.user.findUnique({
    where: { email }
  });
}

export async function listUsers() {
  const users = await db.user.findMany({
    orderBy: { createdAt: "asc" }
  });

  return users.map(toUserSummary);
}

export async function createUser(input: {
  email: string;
  name: string;
  role: "ADMIN" | "WRITER" | "REVIEWER";
  passwordHash: string;
}) {
  const user = await db.user.create({
    data: input
  });

  return toUserSummary(user);
}
