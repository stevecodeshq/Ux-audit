import * as cheerio from "cheerio";
import type { ParsedArticle } from "@/lib/types/audit";
import type { TemplateValidationConfig } from "@/lib/types/template";
import { countOccurrences } from "@/lib/services/text";
import { countWords, normalizeWhitespace } from "@/lib/utils";

function isMatchingHeading(value: string, expected: string) {
  return normalizeWhitespace(value).toLowerCase() === expected.toLowerCase();
}

function isFaqHeading(value: string) {
  const normalized = normalizeWhitespace(value).toLowerCase();
  return normalized === "faq" || normalized === "faqs" || normalized === "frequently asked questions";
}

export function parseArticleContent(
  bodyHtml: string,
  config: TemplateValidationConfig
): ParsedArticle {
  const $ = cheerio.load(`<article>${bodyHtml || ""}</article>`);
  const root = $("article");
  const plainText = normalizeWhitespace(root.text());
  const headings = root
    .find("h1,h2,h3,h4,h5,h6")
    .toArray()
    .map((element) => {
      const tagName = element.tagName.toLowerCase();
      return {
        level: Number(tagName.replace("h", "")),
        text: normalizeWhitespace($(element).text())
      };
    })
    .filter((heading) => heading.text);

  const internalLinks: string[] = [];
  const externalLinks: string[] = [];

  root.find("a[href]").each((_, element) => {
    const href = ($(element).attr("href") || "").trim();
    if (!href) {
      return;
    }

    const lowerHref = href.toLowerCase();
    const isAbsolute = /^https?:\/\//i.test(href);
    const isInternal =
      href.startsWith("/") ||
      config.clientDomains.some((domain) => lowerHref.includes(domain.toLowerCase()));

    if (isInternal) {
      internalLinks.push(href);
      return;
    }

    if (isAbsolute) {
      externalLinks.push(href);
    }
  });

  const children = root.children().toArray();
  let introBoundaryIndex = children.length;

  for (const [index, element] of children.entries()) {
    if (/^h[2-6]$/i.test(element.tagName)) {
      introBoundaryIndex = index;
      break;
    }
  }

  const introText = normalizeWhitespace(
    children
      .slice(0, introBoundaryIndex)
      .map((element) => $(element).text())
      .join(" ")
  );

  const sections = new Map<string, Array<(typeof children)[number]>>();
  let currentSection = "__intro__";

  for (const element of children) {
    if (/^h[2-6]$/i.test(element.tagName)) {
      currentSection = normalizeWhitespace($(element).text());
      if (!sections.has(currentSection)) {
        sections.set(currentSection, []);
      }
      continue;
    }

    const list = sections.get(currentSection) ?? [];
    list.push(element);
    sections.set(currentSection, list);
  }

  const tldrHeading = Array.from(sections.keys()).find((heading) =>
    isMatchingHeading(heading, config.requiredSectionLabels.tldr)
  );
  const ctaHeading = Array.from(sections.keys()).find((heading) =>
    isMatchingHeading(heading, config.requiredSectionLabels.cta)
  );
  const faqHeading = Array.from(sections.keys()).find((heading) => isFaqHeading(heading));

  const tldrBullets =
    tldrHeading
      ? (sections.get(tldrHeading) ?? [])
          .flatMap((element) =>
            $(element)
              .find("li")
              .toArray()
              .map((item) => normalizeWhitespace($(item).text()))
          )
          .filter(Boolean)
      : [];

  const faqSourceBlocks = faqHeading ? sections.get(faqHeading) ?? [] : [];
  const faqQuestions = faqSourceBlocks
    .flatMap((element) => {
      const scoped = $(element);
      const headingQuestions = scoped
        .find("h3,h4,h5,h6")
        .toArray()
        .map((item) => normalizeWhitespace($(item).text()));
      const listQuestions = scoped
        .find("li")
        .toArray()
        .map((item) => normalizeWhitespace($(item).text()));
      const paragraphQuestions = scoped
        .find("p")
        .toArray()
        .map((item) => normalizeWhitespace($(item).text()));
      return [...headingQuestions, ...listQuestions, ...paragraphQuestions];
    })
    .filter((value) => value.endsWith("?"));

  const excludedSections = new Set(
    [tldrHeading, ctaHeading, faqHeading, "__intro__"].filter(Boolean) as string[]
  );
  const mainSectionCount = Array.from(sections.keys()).filter(
    (heading) => !excludedSections.has(heading)
  ).length;

  const ctaText = normalizeWhitespace(
    (ctaHeading ? sections.get(ctaHeading) ?? [] : [])
      .map((element) => $(element).text())
      .join(" ")
  );

  const paragraphMap = new Map<string, number>();
  root.find("p").each((_, element) => {
    const text = normalizeWhitespace($(element).text()).toLowerCase();
    if (text.length < 30) {
      return;
    }

    paragraphMap.set(text, (paragraphMap.get(text) ?? 0) + 1);
  });

  const headingMap = new Map<string, number>();
  headings.forEach((heading) => {
    const normalized = heading.text.toLowerCase();
    headingMap.set(normalized, (headingMap.get(normalized) ?? 0) + 1);
  });

  return {
    plainText,
    wordCount: countWords(plainText),
    introText,
    introWordCount: countWords(introText),
    tldrBullets,
    faqQuestions,
    headings,
    internalLinks,
    externalLinks,
    keywordMentions: countOccurrences(plainText, config.mainKeyword),
    mainSectionCount,
    hasTldrSection: Boolean(tldrHeading),
    hasCtaSection: Boolean(ctaHeading),
    hasFaqSection: Boolean(faqHeading),
    ctaText,
    duplicateParagraphs: Array.from(paragraphMap.entries())
      .filter(([, count]) => count > 1)
      .map(([paragraph]) => paragraph),
    duplicateHeadings: Array.from(headingMap.entries())
      .filter(([, count]) => count > 1)
      .map(([heading]) => heading)
  };
}
