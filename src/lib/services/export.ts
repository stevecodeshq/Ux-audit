import htmlToDocx from "html-to-docx";
import type { ArticleDto } from "@/lib/types/dto";
import { stripHtmlTags } from "@/lib/utils";

function buildShell(article: ArticleDto) {
  return `<!DOCTYPE html>
  <html>
    <head>
      <meta charset="utf-8" />
      <title>${article.title}</title>
      <style>
        body { font-family: Georgia, serif; color: #111827; line-height: 1.7; padding: 32px; }
        h1, h2, h3, h4 { font-family: Arial, sans-serif; color: #0f172a; }
        a { color: #1d4ed8; text-decoration: underline; }
        ul, ol { padding-left: 24px; }
        blockquote { border-left: 4px solid #94a3b8; margin: 20px 0; padding-left: 16px; color: #334155; }
        .meta { margin-bottom: 28px; color: #475569; font-family: Arial, sans-serif; }
      </style>
    </head>
    <body>
      <div class="meta">
        <p><strong>Status:</strong> ${article.status}</p>
        <p><strong>Main keyword:</strong> ${article.mainKeyword}</p>
      </div>
      <h1>${article.title}</h1>
      ${article.bodyHtml}
    </body>
  </html>`;
}

export function createDocBuffer(article: ArticleDto) {
  const html = buildShell(article);
  return Buffer.from(html, "utf8");
}

export async function createDocxBuffer(article: ArticleDto) {
  const html = buildShell(article);
  const result = await htmlToDocx(html, undefined, {
    table: { row: { cantSplit: true } },
    footer: false,
    pageNumber: false
  });

  return Buffer.isBuffer(result) ? result : Buffer.from(result);
}

export function createFileBaseName(article: ArticleDto) {
  return stripHtmlTags(article.title)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "article";
}
