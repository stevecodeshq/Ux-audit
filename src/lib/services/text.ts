import * as cheerio from "cheerio";
import { countWords, normalizeWhitespace } from "@/lib/utils";

export function htmlToPlainText(html: string) {
  const $ = cheerio.load(`<article>${html || ""}</article>`);
  return normalizeWhitespace($("article").text());
}

export function getWordCountFromHtml(html: string) {
  return countWords(htmlToPlainText(html));
}

export function extractTextPreview(html: string, maxWords = 35) {
  const words = htmlToPlainText(html).split(" ").filter(Boolean);
  return words.slice(0, maxWords).join(" ");
}

export function countOccurrences(text: string, phrase: string) {
  if (!text || !phrase) {
    return 0;
  }

  const needle = phrase.toLowerCase();
  return text
    .toLowerCase()
    .split(needle)
    .length - 1;
}
