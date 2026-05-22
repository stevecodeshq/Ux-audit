import { db } from "@/lib/db";
import type {
  ArticleDto,
  ArticleListItemDto,
  ReviewCommentDto
} from "@/lib/types/dto";
import type { AuditReport } from "@/lib/types/audit";
import { toTemplateDto } from "@/lib/repositories/templates";
import { toUserSummary } from "@/lib/repositories/users";

const articleInclude = {
  author: true,
  reviewer: true,
  template: true,
  comments: {
    include: {
      author: true
    },
    orderBy: {
      createdAt: "desc"
    }
  }
} as const;

export type ArticleWithRelations = any;

function toCommentDto(comment: any): ReviewCommentDto {
  return {
    id: comment.id,
    body: comment.body,
    createdAt: comment.createdAt.toISOString(),
    author: toUserSummary(comment.author)
  };
}

export function toArticleListItem(article: any): ArticleListItemDto {
  const lastAudit = article.lastAudit as AuditReport | null;

  return {
    id: article.id,
    title: article.title,
    status: article.status,
    updatedAt: article.updatedAt.toISOString(),
    submittedAt: article.submittedAt?.toISOString() ?? null,
    reviewedAt: article.reviewedAt?.toISOString() ?? null,
    aiProbability: article.aiProbability,
    complianceRate: lastAudit?.complianceRate ?? null,
    authorName: article.author.name
  };
}

export function toArticleDto(article: ArticleWithRelations): ArticleDto {
  return {
    id: article.id,
    title: article.title,
    status: article.status,
    mainKeyword: article.mainKeyword,
    searchIntentNotes: article.searchIntentNotes,
    clientAngleNotes: article.clientAngleNotes,
    bodyHtml: article.bodyHtml,
    bodyText: article.bodyText,
    aiProbability: article.aiProbability,
    aiConfidence: article.aiConfidence,
    aiLabel: article.aiLabel,
    submittedAt: article.submittedAt?.toISOString() ?? null,
    reviewedAt: article.reviewedAt?.toISOString() ?? null,
    createdAt: article.createdAt.toISOString(),
    updatedAt: article.updatedAt.toISOString(),
    lastAudit: (article.lastAudit as AuditReport | null) ?? null,
    author: toUserSummary(article.author),
    reviewer: article.reviewer ? toUserSummary(article.reviewer) : null,
    template: toTemplateDto(article.template),
    comments: article.comments.map(toCommentDto)
  };
}

export async function listArticlesForWriter(authorId: string) {
  const articles = await db.article.findMany({
    where: { authorId },
    include: {
      author: true
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  return articles.map(toArticleListItem);
}

export async function listArticlesForReview() {
  const articles = await db.article.findMany({
    where: {
      status: {
        in: ["SUBMITTED", "REVISION_REQUESTED", "APPROVED", "REJECTED"]
      }
    },
    include: {
      author: true
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  return articles.map(toArticleListItem);
}

export async function listRecentArticles(limit = 10) {
  const articles = await db.article.findMany({
    take: limit,
    include: {
      author: true
    },
    orderBy: {
      updatedAt: "desc"
    }
  });

  return articles.map(toArticleListItem);
}

export async function getArticleById(articleId: string) {
  return db.article.findUnique({
    where: { id: articleId },
    include: articleInclude
  });
}
