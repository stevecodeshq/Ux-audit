import { jsonError } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { getArticleForApi } from "@/lib/services/articles";
import { createDocxBuffer, createFileBaseName } from "@/lib/services/export";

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

  const buffer = await createDocxBuffer(article);
  const filename = `${createFileBaseName(article)}.docx`;
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  const body = new Blob([new Uint8Array(bytes)], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
  });

  return new Response(body, {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`
    }
  });
}
