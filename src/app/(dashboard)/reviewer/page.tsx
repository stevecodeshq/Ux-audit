import { ReviewerConsole } from "@/components/reviewer/reviewer-console";
import { requireRole } from "@/lib/auth/server";
import { getReviewerWorkspace } from "@/lib/services/articles";

export default async function ReviewerPage() {
  await requireRole(["REVIEWER", "ADMIN"]);
  const workspace = await getReviewerWorkspace();

  return <ReviewerConsole initialWorkspace={workspace} />;
}
