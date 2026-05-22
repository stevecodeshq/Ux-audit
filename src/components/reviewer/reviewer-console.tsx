"use client";

import { Check, LoaderCircle, MessageSquarePlus, RefreshCcw, ShieldX } from "lucide-react";
import { useState } from "react";
import { AuditPanel } from "@/components/audit/audit-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import type { ArticleDto, ReviewerWorkspaceDto } from "@/lib/types/dto";
import { formatDateTime } from "@/lib/utils";

export function ReviewerConsole({
  initialWorkspace
}: {
  initialWorkspace: ReviewerWorkspaceDto;
}) {
  const [articles, setArticles] = useState(initialWorkspace.articles);
  const [activeArticle, setActiveArticle] = useState(initialWorkspace.activeArticle);
  const [comment, setComment] = useState("");
  const [pending, setPending] = useState<"" | "comment" | "APPROVED" | "REJECTED" | "REVISION_REQUESTED">("");
  const [notice, setNotice] = useState("");

  async function loadArticle(articleId: string) {
    const response = await fetch(`/api/articles/${articleId}`);
    const payload = (await response.json()) as ArticleDto | { error?: string };

    if (!response.ok || "error" in payload) {
      setNotice((payload as { error?: string }).error || "Unable to load the article.");
      return;
    }

    setActiveArticle(payload as ArticleDto);
  }

  function syncList(updatedArticle: ArticleDto) {
    setArticles((current) =>
      current.map((item) =>
        item.id === updatedArticle.id
          ? {
              ...item,
              title: updatedArticle.title,
              status: updatedArticle.status,
              updatedAt: updatedArticle.updatedAt,
              reviewedAt: updatedArticle.reviewedAt,
              complianceRate: updatedArticle.lastAudit?.complianceRate ?? item.complianceRate,
              aiProbability: updatedArticle.aiProbability
            }
          : item
      )
    );
  }

  async function postComment() {
    if (!activeArticle || !comment.trim()) {
      return;
    }

    setPending("comment");
    const response = await fetch(`/api/articles/${activeArticle.id}/comments`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ body: comment })
    });
    const payload = (await response.json()) as { error?: string };
    setPending("");

    if (!response.ok) {
      setNotice(payload.error || "Unable to post the comment.");
      return;
    }

    await loadArticle(activeArticle.id);
    setComment("");
    setNotice("Comment added.");
  }

  async function makeDecision(decision: "APPROVED" | "REJECTED" | "REVISION_REQUESTED") {
    if (!activeArticle) {
      return;
    }

    setPending(decision);
    const response = await fetch(`/api/articles/${activeArticle.id}/review`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        decision,
        comment
      })
    });
    const payload = (await response.json()) as ArticleDto | { error?: string };
    setPending("");

    if (!response.ok || "error" in payload) {
      setNotice((payload as { error?: string }).error || "Unable to update review status.");
      return;
    }

    setActiveArticle(payload as ArticleDto);
    syncList(payload as ArticleDto);
    setComment("");
    setNotice(`Article marked as ${(payload as ArticleDto).status}.`);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[300px,minmax(0,1fr),420px]">
      <Card className="p-4">
        <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
          Review queue
        </p>
        <h2 className="mt-2 font-display text-xl font-semibold text-slate-950">
          Submitted articles
        </h2>
        <div className="mt-4 space-y-2">
          {articles.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 px-4 py-6 text-sm text-slate-500">
              No submitted articles are waiting right now.
            </div>
          ) : (
            articles.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => void loadArticle(article.id)}
                className={`w-full rounded-[24px] border px-4 py-4 text-left transition ${
                  activeArticle?.id === article.id
                    ? "border-teal-300 bg-teal-50/80"
                    : "border-slate-200 bg-white/70 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="line-clamp-2 font-semibold text-slate-900">
                    {article.title || "Untitled article"}
                  </p>
                  <Badge tone={article.status === "APPROVED" ? "success" : article.status === "REJECTED" ? "danger" : "warning"}>
                    {article.status}
                  </Badge>
                </div>
                <p className="mt-2 text-xs text-slate-500">{article.authorName}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Updated {formatDateTime(article.updatedAt)}
                </p>
              </button>
            ))
          )}
        </div>
      </Card>

      <div className="space-y-4">
        <Card className="p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
            Reviewer mode
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950">
            Audit, comment, and decide
          </h2>
          {notice ? (
            <div className="mt-4 rounded-2xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-sm text-teal-800">
              {notice}
            </div>
          ) : null}
        </Card>

        {activeArticle ? (
          <>
            <Card className="p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-3xl font-semibold text-slate-950">
                    {activeArticle.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600">
                    Submitted {formatDateTime(activeArticle.submittedAt)} by{" "}
                    {activeArticle.author.name}
                  </p>
                </div>
                <Badge tone={activeArticle.status === "APPROVED" ? "success" : activeArticle.status === "REJECTED" ? "danger" : "warning"}>
                  {activeArticle.status}
                </Badge>
              </div>

              <div className="mt-5 grid gap-4 lg:grid-cols-2">
                <div className="rounded-[24px] border border-slate-200 bg-white/70 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                    Search intent notes
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    {activeArticle.searchIntentNotes || "No search intent notes supplied."}
                  </p>
                </div>
                <div className="rounded-[24px] border border-slate-200 bg-white/70 p-4">
                  <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
                    Client and audience notes
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-700">
                    {activeArticle.clientAngleNotes || "No client notes supplied."}
                  </p>
                </div>
              </div>

              <div
                className="prose-content mt-8 max-w-none"
                dangerouslySetInnerHTML={{ __html: activeArticle.bodyHtml }}
              />
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2">
                <MessageSquarePlus className="h-4 w-4 text-teal-700" />
                <h3 className="font-display text-xl font-semibold text-slate-950">
                  Reviewer comments
                </h3>
              </div>
              <Textarea
                value={comment}
                onChange={(event) => setComment(event.target.value)}
                placeholder="Add context for the writer or capture approval notes."
                className="mt-4"
              />
              <div className="mt-3 flex flex-wrap gap-3">
                <Button
                  variant="secondary"
                  disabled={pending !== ""}
                  onClick={() => void postComment()}
                >
                  {pending === "comment" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <MessageSquarePlus className="h-4 w-4" />
                  )}
                  Post comment
                </Button>
                <Button
                  variant="teal"
                  disabled={pending !== ""}
                  onClick={() => void makeDecision("APPROVED")}
                >
                  {pending === "APPROVED" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  Approve
                </Button>
                <Button
                  variant="secondary"
                  disabled={pending !== ""}
                  onClick={() => void makeDecision("REVISION_REQUESTED")}
                >
                  {pending === "REVISION_REQUESTED" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <RefreshCcw className="h-4 w-4" />
                  )}
                  Request revisions
                </Button>
                <Button
                  variant="danger"
                  disabled={pending !== ""}
                  onClick={() => void makeDecision("REJECTED")}
                >
                  {pending === "REJECTED" ? (
                    <LoaderCircle className="h-4 w-4 animate-spin" />
                  ) : (
                    <ShieldX className="h-4 w-4" />
                  )}
                  Reject
                </Button>
              </div>

              <div className="mt-6 space-y-3">
                {activeArticle.comments.map((entry) => (
                  <div
                    key={entry.id}
                    className="rounded-[24px] border border-slate-200 bg-white/70 px-4 py-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <p className="font-semibold text-slate-900">{entry.author.name}</p>
                      <p className="text-xs text-slate-500">
                        {formatDateTime(entry.createdAt)}
                      </p>
                    </div>
                    <p className="mt-2 text-sm leading-7 text-slate-700">{entry.body}</p>
                  </div>
                ))}
              </div>
            </Card>
          </>
        ) : (
          <Card className="p-8 text-center text-sm text-slate-500">
            Select an article from the queue to start reviewing.
          </Card>
        )}
      </div>

      <AuditPanel audit={activeArticle?.lastAudit ?? null} title="Reviewer audit report" />
    </div>
  );
}
