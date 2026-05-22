import type { TemplateValidationConfig } from "@/lib/types/template";

export type AuditStatus = "pass" | "fail" | "review";

export type AuditCategory =
  | "editorial"
  | "seo"
  | "structure"
  | "links"
  | "quality"
  | "ai";

export type AuditCheck = {
  id: string;
  title: string;
  category: AuditCategory;
  status: AuditStatus;
  summary: string;
  detail: string;
  blocker: boolean;
  target?: string | number;
  actual?: string | number;
};

export type AuditSuggestion = {
  id: string;
  severity: "action" | "review" | "tip";
  message: string;
  checkId?: string;
};

export type AuditMetric = {
  wordCount: number;
  introWordCount: number;
  internalLinkCount: number;
  externalLinkCount: number;
  tldrBulletCount: number;
  faqQuestionCount: number;
  keywordMentions: number;
};

export type AuditReport = {
  checks: AuditCheck[];
  suggestions: AuditSuggestion[];
  missingRequirements: string[];
  blockers: string[];
  metrics: AuditMetric;
  complianceRate: number;
  passCount: number;
  failCount: number;
  reviewCount: number;
  generatedAt: string;
};

export type ArticleAuditInput = {
  title: string;
  bodyHtml: string;
  searchIntentNotes: string;
  clientAngleNotes: string;
  templateConfig: TemplateValidationConfig;
  aiProbability?: number | null;
  aiWarningThreshold?: number;
};

export type ParsedArticle = {
  plainText: string;
  wordCount: number;
  introText: string;
  introWordCount: number;
  tldrBullets: string[];
  faqQuestions: string[];
  headings: Array<{ level: number; text: string }>;
  internalLinks: string[];
  externalLinks: string[];
  keywordMentions: number;
  mainSectionCount: number;
  hasTldrSection: boolean;
  hasCtaSection: boolean;
  hasFaqSection: boolean;
  ctaText: string;
  duplicateParagraphs: string[];
  duplicateHeadings: string[];
};
