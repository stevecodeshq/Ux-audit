export type TemplateValidationConfig = {
  mainKeyword: string;
  targetH1Template: string;
  targetAudience: string;
  clientName: string;
  clientDomains: string[];
  introMaxWords: number;
  wordCountTarget: number;
  internalLinksMin: number;
  externalLinksMin: number;
  externalLinksMax: number;
  tldrMaxBullets: number;
  faqMin: number;
  faqMax: number;
  requiredSectionLabels: {
    tldr: string;
    cta: string;
    faq: string;
  };
  qualitativeReviewChecks: string[];
  excludedChecks: string[];
};

export type SeedTemplate = {
  slug: string;
  name: string;
  clientName: string;
  targetAudience: string;
  mainKeyword: string;
  targetH1: string;
  instructionsMd: string;
  validationConfig: TemplateValidationConfig;
};
