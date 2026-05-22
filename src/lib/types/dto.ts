import type { AuditReport } from "@/lib/types/audit";

export type UserSummaryDto = {
  id: string;
  name: string;
  email: string;
  role: "ADMIN" | "WRITER" | "REVIEWER";
};

export type ArticleStatusDto =
  | "DRAFT"
  | "SUBMITTED"
  | "REVISION_REQUESTED"
  | "APPROVED"
  | "REJECTED";

export type ArticleListItemDto = {
  id: string;
  title: string;
  status: ArticleStatusDto;
  updatedAt: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  aiProbability: number | null;
  complianceRate: number | null;
  authorName: string;
};

export type ReviewCommentDto = {
  id: string;
  body: string;
  createdAt: string;
  author: UserSummaryDto;
};

export type TemplateDto = {
  id: string;
  slug: string;
  name: string;
  clientName: string;
  targetAudience: string;
  mainKeyword: string;
  targetH1: string;
  instructionsMd: string;
  validationConfig: Record<string, unknown>;
};

export type ArticleDto = {
  id: string;
  title: string;
  status: ArticleStatusDto;
  mainKeyword: string;
  searchIntentNotes: string;
  clientAngleNotes: string;
  bodyHtml: string;
  bodyText: string;
  aiProbability: number | null;
  aiConfidence: number | null;
  aiLabel: string | null;
  submittedAt: string | null;
  reviewedAt: string | null;
  createdAt: string;
  updatedAt: string;
  lastAudit: AuditReport | null;
  author: UserSummaryDto;
  reviewer: UserSummaryDto | null;
  template: TemplateDto;
  comments: ReviewCommentDto[];
};

export type WriterWorkspaceDto = {
  template: TemplateDto;
  articles: ArticleListItemDto[];
  activeArticle: ArticleDto | null;
  aiWarningThreshold: number;
};

export type ReviewerWorkspaceDto = {
  articles: ArticleListItemDto[];
  activeArticle: ArticleDto | null;
  aiWarningThreshold: number;
};

export type AdminDashboardDto = {
  users: UserSummaryDto[];
  recentArticles: ArticleListItemDto[];
  template: TemplateDto;
  zeroGpt: {
    enabled: boolean;
    warningThreshold: number;
    hasStoredKey: boolean;
    last4: string;
  };
  analytics: {
    totalArticles: number;
    drafts: number;
    submitted: number;
    approved: number;
    revisionRequested: number;
    rejected: number;
  };
};
