import { jsonError } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { createDocBuffer, createFileBaseName } from "@/lib/services/export";
import { getArticleForApi } from "@/lib/services/articles";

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
    return jsonError("You do not have access to this export.", 403);
  }

  const buffer = createDocBuffer(article);
  const filename = `${createFileBaseName(article)}.doc`;

  return new Response(buffer, {
    headers: {
      "Content-Type": "application/msword; charset=utf-8",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
