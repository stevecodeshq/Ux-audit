import { db } from "@/lib/db";
import {
  getArticleById,
  listArticlesForReview,
  listArticlesForWriter,
  toArticleDto
} from "@/lib/repositories/articles";
import { getZeroGptRuntimeSettings } from "@/lib/repositories/settings";
import { getDefaultTemplateRecord, toTemplateDto } from "@/lib/repositories/templates";
import { htmlToPlainText } from "@/lib/services/text";
import { detectAiProbability } from "@/lib/services/zerogpt";
import type {
  ArticleDto,
  ReviewerWorkspaceDto,
  WriterWorkspaceDto
} from "@/lib/types/dto";
import type { TemplateValidationConfig } from "@/lib/types/template";
import { runArticleAudit } from "@/lib/validation";

type ArticleMutationInput = {
  articleId?: string;
  title: string;
  bodyHtml: string;
  searchIntentNotes: string;
  clientAngleNotes: string;
};

async function getValidationConfig() {
  const template = await getDefaultTemplateRecord();

  if (!template) {
    throw new Error("No template found.");
  }

  return {
    template,
    config: template.validationConfig as unknown as TemplateValidationConfig
  };
}

function buildAuditPayload(
  input: ArticleMutationInput,
  config: TemplateValidationConfig,
  aiProbability: number | null,
  warningThreshold: number
) {
  return runArticleAudit({
    title: input.title,
    bodyHtml: input.bodyHtml,
    searchIntentNotes: input.searchIntentNotes,
    clientAngleNotes: input.clientAngleNotes,
    templateConfig: config,
    aiProbability,
    aiWarningThreshold: warningThreshold
  });
}

async function runAiIfNeeded(bodyHtml: string) {
  return detectAiProbability(htmlToPlainText(bodyHtml));
}

export async function getWriterWorkspace(
  userId: string,
  articleId?: string | null
): Promise<WriterWorkspaceDto> {
  const [template, articles, settings] = await Promise.all([
    getDefaultTemplateRecord(),
    listArticlesForWriter(userId),
    getZeroGptRuntimeSettings()
  ]);

  if (!template) {
    throw new Error("No template available.");
  }

  const fallbackArticleId = articleId || articles[0]?.id || null;
  const activeArticleRecord = fallbackArticleId
    ? await getArticleById(fallbackArticleId)
    : null;
  const activeArticle =
    activeArticleRecord && activeArticleRecord.authorId === userId
      ? toArticleDto(activeArticleRecord)
      : null;

  return {
    template: toTemplateDto(template),
    articles,
    activeArticle,
    aiWarningThreshold: settings.warningThreshold
  };
}

export async function getReviewerWorkspace(
  articleId?: string | null
): Promise<ReviewerWorkspaceDto> {
  const [articles, settings] = await Promise.all([
    listArticlesForReview(),
    getZeroGptRuntimeSettings()
  ]);

  const fallbackArticleId = articleId || articles[0]?.id || null;
  const activeArticleRecord = fallbackArticleId
    ? await getArticleById(fallbackArticleId)
    : null;

  return {
    articles,
    activeArticle: activeArticleRecord ? toArticleDto(activeArticleRecord) : null,
    aiWarningThreshold: settings.warningThreshold
  };
}

export async function createDraftArticle(userId: string) {
  const template = await getDefaultTemplateRecord();

  if (!template) {
    throw new Error("No template available.");
  }

  const article = await db.article.create({
    data: {
      templateId: template.id,
      authorId: userId,
      title: "",
      mainKeyword: template.mainKeyword,
      searchIntentNotes: "",
      clientAngleNotes: "",
      bodyHtml: "<p></p>",
      bodyText: "",
      status: "DRAFT"
    },
    include: {
      author: true,
      reviewer: true,
      template: true,
      comments: {
        include: { author: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  return toArticleDto(article);
}

async function persistArticleVersion(
  tx: any,
  input: {
    articleId: string;
    createdById: string;
    source: "PREVIEW" | "DRAFT_SAVE" | "SUBMISSION" | "REVIEW";
    titleSnapshot: string;
    htmlSnapshot: string;
    textSnapshot: string;
    auditSnapshot: object | null;
    aiProbability: number | null;
  }
) {
  await tx.articleVersion.create({
    data: {
      ...input,
      auditSnapshot: input.auditSnapshot ?? null
    }
  });
}

export async function saveArticleDraft(
  userId: string,
  input: ArticleMutationInput
): Promise<ArticleDto> {
  const [{ template, config }, settings, aiResult] = await Promise.all([
    getValidationConfig(),
    getZeroGptRuntimeSettings(),
    runAiIfNeeded(input.bodyHtml)
  ]);

  const aiProbability = aiResult.probability;
  const audit = buildAuditPayload(
    input,
    config,
    aiProbability,
    settings.warningThreshold
  );
  const bodyText = htmlToPlainText(input.bodyHtml);

  const result = await db.$transaction(async (tx: any) => {
    const article =
      input.articleId &&
      (await tx.article.findUnique({
        where: { id: input.articleId }
      }));

    if (article && article.authorId !== userId) {
      throw new Error("You do not have permission to update this article.");
    }

    const saved = article
      ? await tx.article.update({
          where: { id: article.id },
          data: {
            title: input.title,
            mainKeyword: template.mainKeyword,
            searchIntentNotes: input.searchIntentNotes,
            clientAngleNotes: input.clientAngleNotes,
            bodyHtml: input.bodyHtml,
            bodyText,
            status: "DRAFT",
            aiProbability,
            aiConfidence: aiResult.confidence,
            aiLabel: aiResult.label,
            aiRaw: aiResult.raw as any,
            lastAudit: audit as any
          },
          include: {
            author: true,
            reviewer: true,
            template: true,
            comments: {
              include: { author: true },
              orderBy: { createdAt: "desc" }
            }
          }
        })
      : await tx.article.create({
          data: {
            templateId: template.id,
            authorId: userId,
            title: input.title,
            mainKeyword: template.mainKeyword,
            searchIntentNotes: input.searchIntentNotes,
            clientAngleNotes: input.clientAngleNotes,
            bodyHtml: input.bodyHtml,
            bodyText,
            status: "DRAFT",
            aiProbability,
            aiConfidence: aiResult.confidence,
            aiLabel: aiResult.label,
            aiRaw: aiResult.raw as any,
            lastAudit: audit as any
          },
          include: {
            author: true,
            reviewer: true,
            template: true,
            comments: {
              include: { author: true },
              orderBy: { createdAt: "desc" }
            }
          }
        });

    await tx.auditRun.create({
      data: {
        articleId: saved.id,
        triggeredById: userId,
        source: "DRAFT_SAVE",
        complianceRate: audit.complianceRate,
        report: audit as any,
        aiProbability
      }
    });

    await persistArticleVersion(tx, {
      articleId: saved.id,
      createdById: userId,
      source: "DRAFT_SAVE",
      titleSnapshot: saved.title,
      htmlSnapshot: saved.bodyHtml,
      textSnapshot: saved.bodyText,
      auditSnapshot: audit,
      aiProbability
    });

    return saved;
  });

  return toArticleDto(result);
}

export async function submitArticle(
  userId: string,
  input: ArticleMutationInput
): Promise<ArticleDto> {
  const [{ template, config }, settings, aiResult] = await Promise.all([
    getValidationConfig(),
    getZeroGptRuntimeSettings(),
    runAiIfNeeded(input.bodyHtml)
  ]);

  const aiProbability = aiResult.probability;
  const audit = buildAuditPayload(
    input,
    config,
    aiProbability,
    settings.warningThreshold
  );

  if (audit.blockers.length > 0) {
    throw new Error(
      `Resolve submission blockers before submitting: ${audit.blockers.join(", ")}`
    );
  }

  const bodyText = htmlToPlainText(input.bodyHtml);

  const result = await db.$transaction(async (tx: any) => {
    const article =
      input.articleId &&
      (await tx.article.findUnique({
        where: { id: input.articleId }
      }));

    if (article && article.authorId !== userId) {
      throw new Error("You do not have permission to submit this article.");
    }

    const saved = article
      ? await tx.article.update({
          where: { id: article.id },
          data: {
            title: input.title,
            mainKeyword: template.mainKeyword,
            searchIntentNotes: input.searchIntentNotes,
            clientAngleNotes: input.clientAngleNotes,
            bodyHtml: input.bodyHtml,
            bodyText,
            status: "SUBMITTED",
            submittedAt: new Date(),
            aiProbability,
            aiConfidence: aiResult.confidence,
            aiLabel: aiResult.label,
            aiRaw: aiResult.raw as any,
            lastAudit: audit as any
          },
          include: {
            author: true,
            reviewer: true,
            template: true,
            comments: {
              include: { author: true },
              orderBy: { createdAt: "desc" }
            }
          }
        })
      : await tx.article.create({
          data: {
            templateId: template.id,
            authorId: userId,
            title: input.title,
            mainKeyword: template.mainKeyword,
            searchIntentNotes: input.searchIntentNotes,
            clientAngleNotes: input.clientAngleNotes,
            bodyHtml: input.bodyHtml,
            bodyText,
            status: "SUBMITTED",
            submittedAt: new Date(),
            aiProbability,
            aiConfidence: aiResult.confidence,
            aiLabel: aiResult.label,
            aiRaw: aiResult.raw as any,
            lastAudit: audit as any
          },
          include: {
            author: true,
            reviewer: true,
            template: true,
            comments: {
              include: { author: true },
              orderBy: { createdAt: "desc" }
            }
          }
        });

    await tx.auditRun.create({
      data: {
        articleId: saved.id,
        triggeredById: userId,
        source: "SUBMISSION",
        complianceRate: audit.complianceRate,
        report: audit as any,
        aiProbability
      }
    });

    await persistArticleVersion(tx, {
      articleId: saved.id,
      createdById: userId,
      source: "SUBMISSION",
      titleSnapshot: saved.title,
      htmlSnapshot: saved.bodyHtml,
      textSnapshot: saved.bodyText,
      auditSnapshot: audit,
      aiProbability
    });

    return saved;
  });

  return toArticleDto(result);
}

export async function addReviewComment(articleId: string, authorId: string, body: string) {
  const comment = await db.reviewComment.create({
    data: {
      articleId,
      authorId,
      body
    },
    include: {
      author: true
    }
  });

  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    author: {
      id: comment.author.id,
      name: comment.author.name,
      email: comment.author.email,
      role: comment.author.role
    }
  };
}

export async function reviewArticle(input: {
  articleId: string;
  reviewerId: string;
  decision: "APPROVED" | "REJECTED" | "REVISION_REQUESTED";
  comment?: string;
}) {
  const article = await getArticleById(input.articleId);

  if (!article) {
    throw new Error("Article not found.");
  }

  const audit = (article.lastAudit as object | null) ?? null;

  const result = await db.$transaction(async (tx: any) => {
    if (input.comment?.trim()) {
      await tx.reviewComment.create({
        data: {
          articleId: input.articleId,
          authorId: input.reviewerId,
          body: input.comment.trim()
        }
      });
    }

    const updated = await tx.article.update({
      where: { id: input.articleId },
      data: {
        status: input.decision,
        reviewerId: input.reviewerId,
        reviewedAt: new Date()
      },
      include: {
        author: true,
        reviewer: true,
        template: true,
        comments: {
          include: { author: true },
          orderBy: { createdAt: "desc" }
        }
      }
    });

    await tx.auditRun.create({
      data: {
        articleId: updated.id,
        triggeredById: input.reviewerId,
        source: "REVIEW",
        complianceRate:
          (updated.lastAudit as { complianceRate?: number } | null)?.complianceRate ?? 0,
        report: (updated.lastAudit as any) ?? null,
        aiProbability: updated.aiProbability
      }
    });

    await persistArticleVersion(tx, {
      articleId: updated.id,
      createdById: input.reviewerId,
      source: "REVIEW",
      titleSnapshot: updated.title,
      htmlSnapshot: updated.bodyHtml,
      textSnapshot: updated.bodyText,
      auditSnapshot: audit,
      aiProbability: updated.aiProbability
    });

    return updated;
  });

  return toArticleDto(result);
}

export async function getArticleForApi(articleId: string) {
  const article = await getArticleById(articleId);
  return article ? toArticleDto(article) : null;
}
