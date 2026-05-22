"use client";

import { Download, FilePlus2, LoaderCircle, Save, SendHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  startTransition,
  useDeferredValue,
  useEffect,
  useMemo,
  useState
} from "react";
import { AuditPanel } from "@/components/audit/audit-panel";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AuditReport } from "@/lib/types/audit";
import type { ArticleDto, ArticleListItemDto, WriterWorkspaceDto } from "@/lib/types/dto";
import { formatDateTime } from "@/lib/utils";

type DraftState = {
  id?: string;
  title: string;
  searchIntentNotes: string;
  clientAngleNotes: string;
  bodyHtml: string;
};

function articleToDraft(article: ArticleDto | null): DraftState {
  return {
    id: article?.id,
    title: article?.title ?? "",
    searchIntentNotes: article?.searchIntentNotes ?? "",
    clientAngleNotes: article?.clientAngleNotes ?? "",
    bodyHtml: article?.bodyHtml ?? "<p></p>"
  };
}

export function WriterWorkbench({
  initialWorkspace
}: {
  initialWorkspace: WriterWorkspaceDto;
}) {
  const router = useRouter();
  const [articles, setArticles] = useState(initialWorkspace.articles);
  const [activeArticle, setActiveArticle] = useState<ArticleDto | null>(
    initialWorkspace.activeArticle
  );
  const [draft, setDraft] = useState<DraftState>(() =>
    articleToDraft(initialWorkspace.activeArticle)
  );
  const [audit, setAudit] = useState<AuditReport | null>(
    initialWorkspace.activeArticle?.lastAudit ?? null
  );
  const [loadingArticleId, setLoadingArticleId] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "submitting">("idle");
  const [banner, setBanner] = useState("");
  const deferredDraft = useDeferredValue(draft);

  const briefFacts = useMemo(
    () => [
      `Main keyword: ${initialWorkspace.template.mainKeyword}`,
      `Target H1: ${initialWorkspace.template.targetH1}`,
      "Intro cap: 100 words",
      "Internal links: 3+",
      "External links: 1-2",
      "FAQs: 3-5",
      "Required ending section: FullSessionCTA"
    ],
    [initialWorkspace.template]
  );

  useEffect(() => {
    const hasAnyInput =
      deferredDraft.title.trim() ||
      deferredDraft.searchIntentNotes.trim() ||
      deferredDraft.clientAngleNotes.trim() ||
      deferredDraft.bodyHtml.replace(/<[^>]+>/g, "").trim();

    if (!hasAnyInput) {
      return;
    }

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      const response = await fetch("/api/validation/preview", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          title: deferredDraft.title,
          bodyHtml: deferredDraft.bodyHtml,
          searchIntentNotes: deferredDraft.searchIntentNotes,
          clientAngleNotes: deferredDraft.clientAngleNotes
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        return;
      }

      const preview = (await response.json()) as AuditReport;
      setAudit(preview);
    }, 450);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [deferredDraft]);

  async function fetchArticle(articleId: string) {
    setLoadingArticleId(articleId);
    const response = await fetch(`/api/articles/${articleId}`);
    const payload = (await response.json()) as ArticleDto | { error?: string };
    setLoadingArticleId(null);

    if (!response.ok || "error" in payload) {
      setBanner((payload as { error?: string }).error || "Unable to load article.");
      return;
    }

    setActiveArticle(payload as ArticleDto);
    setDraft(articleToDraft(payload as ArticleDto));
    setAudit((payload as ArticleDto).lastAudit);
  }

  function syncListItem(updatedArticle: ArticleDto) {
    setArticles((current) => {
      const item: ArticleListItemDto = {
        id: updatedArticle.id,
        title: updatedArticle.title || "Untitled article",
        status: updatedArticle.status,
        updatedAt: updatedArticle.updatedAt,
        submittedAt: updatedArticle.submittedAt,
        reviewedAt: updatedArticle.reviewedAt,
        aiProbability: updatedArticle.aiProbability,
        complianceRate: updatedArticle.lastAudit?.complianceRate ?? null,
        authorName: updatedArticle.author.name
      };

      const remaining = current.filter((entry) => entry.id !== updatedArticle.id);
      return [item, ...remaining];
    });
  }

  async function createArticle() {
    setSaveState("saving");
    const response = await fetch("/api/articles", { method: "POST" });
    const payload = (await response.json()) as ArticleDto | { error?: string };
    setSaveState("idle");

    if (!response.ok || "error" in payload) {
      setBanner((payload as { error?: string }).error || "Unable to create a draft.");
      return;
    }

    setActiveArticle(payload as ArticleDto);
    setDraft(articleToDraft(payload as ArticleDto));
    setAudit((payload as ArticleDto).lastAudit);
    syncListItem(payload as ArticleDto);
    setBanner("Fresh draft created.");
  }

  async function persist(action: "save-draft" | "submit") {
    if (!activeArticle?.id) {
      setBanner("Create a draft before saving.");
      return;
    }

    setSaveState(action === "submit" ? "submitting" : "saving");

    const response = await fetch(`/api/articles/${activeArticle.id}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        action,
        title: draft.title,
        bodyHtml: draft.bodyHtml,
        searchIntentNotes: draft.searchIntentNotes,
        clientAngleNotes: draft.clientAngleNotes
      })
    });

    const payload = (await response.json()) as ArticleDto | { error?: string };
    setSaveState("idle");

    if (!response.ok || "error" in payload) {
      setBanner((payload as { error?: string }).error || "Unable to save the article.");
      return;
    }

    setActiveArticle(payload as ArticleDto);
    setDraft(articleToDraft(payload as ArticleDto));
    setAudit((payload as ArticleDto).lastAudit);
    syncListItem(payload as ArticleDto);
    setBanner(action === "submit" ? "Article submitted for review." : "Draft saved.");
    startTransition(() => router.refresh());
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[280px,minmax(0,1fr),420px]">
      <div className="space-y-4">
        <Card className="p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                Workspace
              </p>
              <h2 className="mt-2 font-display text-xl font-semibold text-slate-950">
                Your articles
              </h2>
            </div>
            <Button variant="teal" size="sm" onClick={createArticle} disabled={saveState !== "idle"}>
              <FilePlus2 className="h-4 w-4" />
              New
            </Button>
          </div>

          <div className="mt-4 space-y-2">
            {articles.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
                No drafts yet. Create one to start the workflow.
              </div>
            ) : (
              articles.map((article) => (
                <button
                  key={article.id}
                  type="button"
                  onClick={() => void fetchArticle(article.id)}
                  className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                    activeArticle?.id === article.id
                      ? "border-teal-300 bg-teal-50/80"
                      : "border-slate-200 bg-white/70 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <p className="line-clamp-2 font-semibold text-slate-900">
                      {article.title || "Untitled article"}
                    </p>
                    <Badge tone={article.status === "APPROVED" ? "success" : article.status === "REJECTED" ? "danger" : article.status === "REVISION_REQUESTED" ? "warning" : "neutral"}>
                      {article.status}
                    </Badge>
                  </div>
                  <p className="mt-2 text-xs text-slate-500">
                    Updated {formatDateTime(article.updatedAt)}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    Compliance {article.complianceRate ?? 0}%
                  </p>
                  {loadingArticleId === article.id ? (
                    <p className="mt-2 text-xs text-teal-700">Loading...</p>
                  ) : null}
                </button>
              ))
            )}
          </div>
        </Card>

        <Card className="p-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
            Brief anchors
          </p>
          <div className="mt-4 space-y-2">
            {briefFacts.map((fact) => (
              <div
                key={fact}
                className="rounded-2xl border border-slate-200 bg-white/70 px-4 py-3 text-sm text-slate-700"
              >
                {fact}
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="space-y-4">
        <Card className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                Writer mode
              </p>
              <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950">
                Draft against the brief in real time
              </h2>
            </div>

            {activeArticle ? (
              <div className="flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.open(`/api/articles/${activeArticle.id}/export/doc`, "_blank")}
                >
                  <Download className="h-4 w-4" />
                  DOC
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => window.open(`/api/articles/${activeArticle.id}/export/docx`, "_blank")}
                >
                  <Download className="h-4 w-4" />
                  DOCX
                </Button>
              </div>
            ) : null}
          </div>

          {banner ? (
            <div className="mt-4 rounded-2xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-sm text-teal-800">
              {banner}
            </div>
          ) : null}

          {!activeArticle ? (
            <div className="mt-6 rounded-[28px] border border-dashed border-slate-300 px-6 py-16 text-center">
              <p className="text-sm text-slate-500">
                Create a draft to open the editor, validation panel, and export tools.
              </p>
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              <div className="grid gap-4 lg:grid-cols-2">
                <div>
                  <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                    H1 / article title
                  </label>
                  <Input
                    placeholder="Example: 8 Steps to Complete a UX Audit"
                    value={draft.title}
                    onChange={(event) =>
                      setDraft((current) => ({ ...current, title: event.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                    Search intent notes
                  </label>
                  <Input
                    placeholder="State the intent you are satisfying"
                    value={draft.searchIntentNotes}
                    onChange={(event) =>
                      setDraft((current) => ({
                        ...current,
                        searchIntentNotes: event.target.value
                      }))
                    }
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                  Client and audience notes
                </label>
                <Textarea
                  placeholder="Capture what matters about FullSession, the reader, the CTA angle, and internal linking opportunities."
                  value={draft.clientAngleNotes}
                  onChange={(event) =>
                    setDraft((current) => ({
                      ...current,
                      clientAngleNotes: event.target.value
                    }))
                  }
                  className="min-h-[110px]"
                />
              </div>

              <RichTextEditor
                content={draft.bodyHtml}
                onChange={(bodyHtml) =>
                  setDraft((current) => ({
                    ...current,
                    bodyHtml
                  }))
                }
              />

              <div className="flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  disabled={saveState !== "idle"}
                  onClick={() => void persist("save-draft")}
                >
                  {saveState === "saving" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  Save draft
                </Button>
                <Button
                  disabled={saveState !== "idle"}
                  onClick={() => void persist("submit")}
                >
                  {saveState === "submitting" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <SendHorizontal className="h-4 w-4" />
                  )}
                  Submit article
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <AuditPanel audit={audit} title="Real-time validation" />
    </div>
  );
}
