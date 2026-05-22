import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth/server";

export default async function HomePage() {
  const session = await getCurrentSession();

  if (!session) {
    redirect("/login");
  }

  if (session.role === "ADMIN") {
    redirect("/admin");
  }

  if (session.role === "REVIEWER") {
    redirect("/reviewer");
  }

  redirect("/writer");
}
