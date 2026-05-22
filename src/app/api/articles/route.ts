import { jsonSuccess } from "@/lib/api";
import { jsonError } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { createDraftArticle, getReviewerWorkspace, getWriterWorkspace } from "@/lib/services/articles";

export async function GET(request: Request) {
  const session = await requireApiRole(["WRITER", "REVIEWER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const { searchParams } = new URL(request.url);
  const articleId = searchParams.get("articleId");

  if (session.role === "WRITER") {
    return jsonSuccess(await getWriterWorkspace(session.userId, articleId));
  }

  return jsonSuccess(await getReviewerWorkspace(articleId));
}

export async function POST() {
  const session = await requireApiRole(["WRITER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const article = await createDraftArticle(session.userId);
  return jsonSuccess(article, { status: 201 });
}
