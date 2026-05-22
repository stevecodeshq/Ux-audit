import { z } from "zod";
import { jsonError, jsonSuccess } from "@/lib/api";
import { requireApiRole } from "@/lib/auth/server";
import { reviewArticle } from "@/lib/services/articles";

const reviewSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED", "REVISION_REQUESTED"]),
  comment: z.string().optional()
});

export async function POST(
  request: Request,
  context: { params: Promise<{ articleId: string }> }
) {
  const session = await requireApiRole(["REVIEWER", "ADMIN"]);
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const { articleId } = await context.params;
  const payload = await request.json().catch(() => null);
  const parsed = reviewSchema.safeParse(payload);

  if (!parsed.success) {
    return jsonError("Invalid review payload.", 422);
  }

  try {
    const article = await reviewArticle({
      articleId,
      reviewerId: session.userId,
      decision: parsed.data.decision,
      comment: parsed.data.comment
    });

    return jsonSuccess(article);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to review the article.";
    return jsonError(message, 400);
  }
}
