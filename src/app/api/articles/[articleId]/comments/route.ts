import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { getArticleForApi, addReviewComment } from "@/lib/services/articles";

const commentSchema = z.object({
  body: z.string().min(1)
});

export async function POST(
  request: Request,
  context: { params: Promise<{ articleId: string }> }
) {
  const session = await requireApiRole(["WRITER", "REVIEWER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const { articleId } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = commentSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Comment text is required.", 422);
  }

  const article = await getArticleForApi(articleId);
  if (!article) {
    return jsonError("Article not found.", 404);
  }

  if (session.role === "WRITER" && article.author.id !== session.userId) {
    return jsonError("You do not have access to this article.", 403);
  }

  const comment = await addReviewComment(articleId, session.userId, parsed.data.body);
  return jsonSuccess(comment, { status: 201 });
}
