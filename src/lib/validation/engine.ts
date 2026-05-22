import type { ArticleAuditInput, AuditCheck, AuditReport } from "@/lib/types/audit";
import { parseArticleContent } from "@/lib/validation/content-parser";
import { buildH1Pattern, normalizeWhitespace } from "@/lib/utils";

function createCheck(check: AuditCheck) {
  return check;
}

export function runArticleAudit(input: ArticleAuditInput): AuditReport {
  const parsed = parseArticleContent(input.bodyHtml, input.templateConfig);
  const checks: AuditCheck[] = [];
  const normalizedTitle = normalizeWhitespace(input.title);
  const normalizedSearchIntent = normalizeWhitespace(input.searchIntentNotes);
  const normalizedClientAngle = normalizeWhitespace(input.clientAngleNotes);
  const h1Pattern = buildH1Pattern(input.templateConfig.targetH1Template);

  checks.push(
    createCheck({
      id: "search-intent-notes",
      title: "Search intent captured",
      category: "editorial",
      status: normalizedSearchIntent ? "pass" : "fail",
      summary: normalizedSearchIntent
        ? "Search intent notes are present."
        : "Add search intent notes before saving or submitting.",
      detail: normalizedSearchIntent
        ? normalizedSearchIntent
        : "The brief explicitly requires identifying the search intent before writing.",
      blocker: true
    }),
    createCheck({
      id: "client-analysis-notes",
      title: "Client and audience angle documented",
      category: "editorial",
      status: normalizedClientAngle ? "pass" : "fail",
      summary: normalizedClientAngle
        ? "Client angle notes are present."
        : "Add notes about FullSession, the topic, and audience fit.",
      detail: normalizedClientAngle
        ? normalizedClientAngle
        : "The instructions require understanding FullSession's product offering and business before writing.",
      blocker: true
    }),
    createCheck({
      id: "h1-structure",
      title: "H1 matches the brief structure",
      category: "structure",
      status: h1Pattern.test(normalizedTitle) ? "pass" : "fail",
      summary: h1Pattern.test(normalizedTitle)
        ? "The H1 follows the brief's step-based format."
        : `Use the H1 structure "${input.templateConfig.targetH1Template}" with a numeric step count.`,
      detail: normalizedTitle || "No H1/title has been added yet.",
      blocker: true,
      target: input.templateConfig.targetH1Template,
      actual: normalizedTitle || "Missing"
    }),
    createCheck({
      id: "keyword-usage",
      title: "Main keyword appears in the article",
      category: "seo",
      status:
        normalizedTitle.toLowerCase().includes(input.templateConfig.mainKeyword.toLowerCase()) &&
        parsed.keywordMentions > 0
          ? "pass"
          : "fail",
      summary:
        normalizedTitle.toLowerCase().includes(input.templateConfig.mainKeyword.toLowerCase()) &&
        parsed.keywordMentions > 0
          ? "The main keyword is present in both the H1 and the article body."
          : "Use the main keyword in the H1 and body content.",
      detail: `Keyword mentions found in body copy: ${parsed.keywordMentions}.`,
      blocker: true,
      target: input.templateConfig.mainKeyword,
      actual: parsed.keywordMentions
    }),
    createCheck({
      id: "introduction-length",
      title: "Introduction stays within the 100-word cap",
      category: "structure",
      status:
        parsed.introWordCount > 0 &&
        parsed.introWordCount <= input.templateConfig.introMaxWords
          ? "pass"
          : "fail",
      summary:
        parsed.introWordCount > 0 &&
        parsed.introWordCount <= input.templateConfig.introMaxWords
          ? "The introduction is within the brief's word limit."
          : "Keep the introduction captivating and at or under 100 words.",
      detail:
        parsed.introWordCount > 0
          ? `Current intro length: ${parsed.introWordCount} words.`
          : "No introduction content was detected before the first section heading.",
      blocker: true,
      target: input.templateConfig.introMaxWords,
      actual: parsed.introWordCount
    }),
    createCheck({
      id: "tldr-section",
      title: "TL;DR section is present and concise",
      category: "structure",
      status:
        parsed.hasTldrSection &&
        parsed.tldrBullets.length > 0 &&
        parsed.tldrBullets.length <= input.templateConfig.tldrMaxBullets
          ? "pass"
          : "fail",
      summary:
        parsed.hasTldrSection &&
        parsed.tldrBullets.length > 0 &&
        parsed.tldrBullets.length <= input.templateConfig.tldrMaxBullets
          ? "The TL;DR section is present with an acceptable bullet count."
          : "Add a TL;DR section with up to five bullets.",
      detail: `Detected TL;DR bullets: ${parsed.tldrBullets.length}.`,
      blocker: true,
      target: input.templateConfig.tldrMaxBullets,
      actual: parsed.tldrBullets.length
    }),
    createCheck({
      id: "main-content-coverage",
      title: "Main section contains substantive step coverage",
      category: "structure",
      status: parsed.mainSectionCount > 0 ? "pass" : "fail",
      summary:
        parsed.mainSectionCount > 0
          ? "The article includes main content sections beyond TL;DR, CTA, and FAQs."
          : "Add the main section of the article with steps or supporting headings.",
      detail: `Detected main content section count: ${parsed.mainSectionCount}.`,
      blocker: true,
      actual: parsed.mainSectionCount
    }),
    createCheck({
      id: "cta-section",
      title: "FullSessionCTA section exists",
      category: "structure",
      status: parsed.hasCtaSection ? "pass" : "fail",
      summary: parsed.hasCtaSection
        ? "The required CTA section is present."
        : "Add a FullSessionCTA section at the end of the article.",
      detail: parsed.hasCtaSection
        ? parsed.ctaText || "CTA section detected."
        : "No FullSessionCTA section heading was found.",
      blocker: true
    }),
    createCheck({
      id: "faq-section",
      title: "FAQ section contains 3 to 5 relevant questions",
      category: "structure",
      status:
        parsed.hasFaqSection &&
        parsed.faqQuestions.length >= input.templateConfig.faqMin &&
        parsed.faqQuestions.length <= input.templateConfig.faqMax
          ? "pass"
          : "fail",
      summary:
        parsed.hasFaqSection &&
        parsed.faqQuestions.length >= input.templateConfig.faqMin &&
        parsed.faqQuestions.length <= input.templateConfig.faqMax
          ? "The FAQ section is present with the required number of questions."
          : "Add 3 to 5 FAQ questions that are relevant to the main keyword.",
      detail: `Detected FAQ question count: ${parsed.faqQuestions.length}.`,
      blocker: true,
      target: `${input.templateConfig.faqMin}-${input.templateConfig.faqMax}`,
      actual: parsed.faqQuestions.length
    }),
    createCheck({
      id: "internal-links",
      title: "Internal links meet the brief",
      category: "links",
      status: parsed.internalLinks.length >= input.templateConfig.internalLinksMin ? "pass" : "fail",
      summary:
        parsed.internalLinks.length >= input.templateConfig.internalLinksMin
          ? "Internal linking meets the brief minimum."
          : `Add at least ${input.templateConfig.internalLinksMin} internal links to FullSession content.`,
      detail: `Detected internal links: ${parsed.internalLinks.length}.`,
      blocker: true,
      target: input.templateConfig.internalLinksMin,
      actual: parsed.internalLinks.length
    }),
    createCheck({
      id: "external-links",
      title: "External links stay within the brief",
      category: "links",
      status:
        parsed.externalLinks.length >= input.templateConfig.externalLinksMin &&
        parsed.externalLinks.length <= input.templateConfig.externalLinksMax
          ? "pass"
          : "fail",
      summary:
        parsed.externalLinks.length >= input.templateConfig.externalLinksMin &&
        parsed.externalLinks.length <= input.templateConfig.externalLinksMax
          ? "External links are within the required range."
          : `Use ${input.templateConfig.externalLinksMin}-${input.templateConfig.externalLinksMax} external links.`,
      detail: `Detected external links: ${parsed.externalLinks.length}.`,
      blocker: true,
      target: `${input.templateConfig.externalLinksMin}-${input.templateConfig.externalLinksMax}`,
      actual: parsed.externalLinks.length
    }),
    createCheck({
      id: "word-count-target",
      title: "Word count target is visible",
      category: "editorial",
      status: "review",
      summary: `Target word count is ${input.templateConfig.wordCountTarget} words.`,
      detail: `Current word count: ${parsed.wordCount}. The brief gives a target but does not define tolerance, so this remains a review checkpoint rather than an automated fail.`,
      blocker: false,
      target: input.templateConfig.wordCountTarget,
      actual: parsed.wordCount
    }),
    createCheck({
      id: "search-intent-alignment",
      title: "Search intent alignment needs editorial review",
      category: "seo",
      status: "review",
      summary: normalizedSearchIntent
        ? "Search intent notes are present for reviewer confirmation."
        : "Search intent alignment cannot be verified until notes are added.",
      detail:
        "The instructions require answering the search intent with the target audience in mind, but they do not define a deterministic semantic threshold.",
      blocker: false
    }),
    createCheck({
      id: "cta-customization",
      title: "CTA customization needs editorial review",
      category: "editorial",
      status: "review",
      summary:
        parsed.hasCtaSection && normalizedClientAngle
          ? "The CTA section exists and client notes are present."
          : "The CTA section or client angle notes are incomplete.",
      detail:
        "The brief requires a custom CTA based on client, topic, and target audience. The app surfaces the requirement, but final judgment remains editorial.",
      blocker: false
    }),
    createCheck({
      id: "repetition-flags",
      title: "Duplicate or repetitive content flags",
      category: "quality",
      status:
        parsed.duplicateParagraphs.length === 0 && parsed.duplicateHeadings.length === 0
          ? "pass"
          : "fail",
      summary:
        parsed.duplicateParagraphs.length === 0 && parsed.duplicateHeadings.length === 0
          ? "No exact duplicate paragraphs or headings were detected."
          : "The article has repeated headings or duplicate paragraphs that should be revised.",
      detail: `Duplicate headings: ${parsed.duplicateHeadings.length}. Duplicate paragraphs: ${parsed.duplicateParagraphs.length}.`,
      blocker: true
    }),
    createCheck({
      id: "originality-review",
      title: "Plagiarism and originality require external verification",
      category: "quality",
      status: "review",
      summary: "The brief requires 0% plagiarism and unique writing.",
      detail:
        "This platform records the requirement but does not invent a plagiarism score without a dedicated plagiarism data source.",
      blocker: false
    })
  );

  if (typeof input.aiProbability === "number") {
    const warningThreshold = input.aiWarningThreshold ?? 55;
    checks.push(
      createCheck({
        id: "ai-detection",
        title: "AI detection warning",
        category: "ai",
        status: "review",
        summary:
          input.aiProbability >= warningThreshold
            ? `AI probability is ${input.aiProbability.toFixed(1)}%, which exceeds the warning threshold.`
            : `AI probability is ${input.aiProbability.toFixed(1)}%, which is below the warning threshold.`,
        detail:
          "ZeroGPT results are stored in article history and surfaced as a warning signal rather than a hidden auto-rejection rule.",
        blocker: false,
        target: warningThreshold,
        actual: Number(input.aiProbability.toFixed(1))
      })
    );
  }

  const deterministicChecks = checks.filter((check) => check.status !== "review");
  const passCount = checks.filter((check) => check.status === "pass").length;
  const failCount = checks.filter((check) => check.status === "fail").length;
  const reviewCount = checks.filter((check) => check.status === "review").length;
  const complianceRate = deterministicChecks.length
    ? Math.round(
        (deterministicChecks.filter((check) => check.status === "pass").length /
          deterministicChecks.length) *
          100
      )
    : 0;

  const missingRequirements = checks
    .filter((check) => check.status === "fail")
    .map((check) => check.summary);

  const blockers = checks
    .filter((check) => check.status === "fail" && check.blocker)
    .map((check) => check.title);

  const suggestions = [
    ...checks
      .filter((check) => check.status === "fail")
      .map((check) => ({
        id: `fix-${check.id}`,
        severity: "action" as const,
        message: check.summary,
        checkId: check.id
      })),
    ...checks
      .filter((check) => check.status === "review")
      .map((check) => ({
        id: `review-${check.id}`,
        severity: "review" as const,
        message: check.summary,
        checkId: check.id
      }))
  ];

  return {
    checks,
    suggestions,
    missingRequirements,
    blockers,
    metrics: {
      wordCount: parsed.wordCount,
      introWordCount: parsed.introWordCount,
      internalLinkCount: parsed.internalLinks.length,
      externalLinkCount: parsed.externalLinks.length,
      tldrBulletCount: parsed.tldrBullets.length,
      faqQuestionCount: parsed.faqQuestions.length,
      keywordMentions: parsed.keywordMentions
    },
    complianceRate,
    passCount,
    failCount,
    reviewCount,
    generatedAt: new Date().toISOString()
  };
}
