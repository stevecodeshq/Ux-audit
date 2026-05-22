import { PrismaClient } from "@prisma/client";

declare global {
  var __uxauditPrisma__: PrismaClient | undefined;
}

export const db =
  globalThis.__uxauditPrisma__ ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"]
  });

if (process.env.NODE_ENV !== "production") {
  globalThis.__uxauditPrisma__ = db;
}
