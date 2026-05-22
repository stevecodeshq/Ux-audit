import type { SeedTemplate } from "@/lib/types/template";

const instructions = [
  "# Writer Instructions",
  "",
  "Please write the blog article based on the details in the brief below.",
  "You are provided the keyword, and will have to create the brief/outline, draft, and finalized article.",
  "Identify the search intent behind a keyword before writing the article.",
  "Create a custom CTA based on the client, topic, and target audience.",
  "",
  "## Test Task Brief",
  "",
  "- Main keyword: UX Audit",
  "- H1: X Steps to Complete a UX Audit",
  "- Target audience: A product or growth professional with a solid understanding of UX who wants a practical, step-by-step UX audit process to identify friction in their product and improve conversion metrics.",
  "- Client: FullSession",
  "- Requirement: analyze the client, understand their product offering, and their business before writing.",
  "- Check the FullSession blog for internal linking opportunities.",
  "- Images are allowed.",
  "- Meta title, meta description, and image alt texts are not necessary.",
  "",
  "## Writing Requirements",
  "",
  "- Answer the search intent with the target audience in mind",
  "- 1,400 words",
  "- 1-2 external links",
  "- 3-5+ internal links",
  "",
  "## Required Structure",
  "",
  "- Captivating introduction (up to 100 words)",
  "- TL;DR section that recaps the article in up to five bullets",
  "- The main section of the article (steps and other headings you wish to include)",
  "- FullSessionCTA section at the end",
  "- 3-5 FAQs relevant to the main keyword",
  "",
  "## Quality Expectations",
  "",
  "- 0% plagiarism",
  "- Make it human and unique",
  "- Content that is clearly AI-generated without heavy editing will be automatically rejected"
].join("\n");

export const defaultTemplate: SeedTemplate = {
  slug: "ux-audit-brief",
  name: "UX Audit Editorial Brief",
  clientName: "FullSession",
  targetAudience:
    "A product or growth professional with a solid understanding of UX who wants a practical, step-by-step UX audit process to identify friction in their product and improve conversion metrics.",
  mainKeyword: "UX Audit",
  targetH1: "X Steps to Complete a UX Audit",
  instructionsMd: instructions,
  validationConfig: {
    mainKeyword: "UX Audit",
    targetH1Template: "X Steps to Complete a UX Audit",
    targetAudience:
      "A product or growth professional with a solid understanding of UX who wants a practical, step-by-step UX audit process to identify friction in their product and improve conversion metrics.",
    clientName: "FullSession",
    clientDomains: ["fullsession.io", "www.fullsession.io"],
    introMaxWords: 100,
    wordCountTarget: 1400,
    internalLinksMin: 3,
    externalLinksMin: 1,
    externalLinksMax: 2,
    tldrMaxBullets: 5,
    faqMin: 3,
    faqMax: 5,
    requiredSectionLabels: {
      tldr: "TL;DR",
      cta: "FullSessionCTA",
      faq: "FAQs"
    },
    qualitativeReviewChecks: [
      "Search intent alignment",
      "CTA is custom to the client, topic, and target audience",
      "Article depth stays practical without fluff",
      "Plagiarism/originality requires external verification"
    ],
    excludedChecks: [
      "Meta title",
      "Meta description",
      "Image alt text"
    ]
  }
};
