import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { getArticleForApi, saveArticleDraft, submitArticle } from "@/lib/services/articles";

const articleUpdateSchema = z.object({
  action: z.enum(["save-draft", "submit"]),
  title: z.string(),
  bodyHtml: z.string(),
  searchIntentNotes: z.string(),
  clientAngleNotes: z.string()
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ articleId: string }> }
) {
  const session = await requireApiRole(["WRITER", "REVIEWER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const { articleId } = await context.params;
  const article = await getArticleForApi(articleId);

  if (!article) {
    return jsonError("Article not found.", 404);
  }

  if (session.role === "WRITER" && article.author.id !== session.userId) {
    return jsonError("You do not have access to this article.", 403);
  }

  return jsonSuccess(article);
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ articleId: string }> }
) {
  const session = await requireApiRole(["WRITER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const { articleId } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = articleUpdateSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Invalid article payload.", 422);
  }

  try {
    const { action, ...articleInput } = parsed.data;
    const article =
      action === "submit"
        ? await submitArticle(session.userId, {
            articleId,
            ...articleInput
          })
        : await saveArticleDraft(session.userId, {
            articleId,
            ...articleInput
          });

    return jsonSuccess(article);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to save the article.";
    return jsonError(message, 400);
  }
}
