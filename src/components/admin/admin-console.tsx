"use client";

import { LoaderCircle, Save, ShieldCheck, UserPlus2 } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { AdminDashboardDto, ArticleListItemDto, TemplateDto, UserSummaryDto } from "@/lib/types/dto";
import { formatDateTime } from "@/lib/utils";

export function AdminConsole({
  initialData
}: {
  initialData: AdminDashboardDto;
}) {
  const [users, setUsers] = useState<UserSummaryDto[]>(initialData.users);
  const [template, setTemplate] = useState<TemplateDto>(initialData.template);
  const [recentArticles, setRecentArticles] = useState<ArticleListItemDto[]>(
    initialData.recentArticles
  );
  const [zeroGpt, setZeroGpt] = useState<
    AdminDashboardDto["zeroGpt"] & { apiKey?: string }
  >(initialData.zeroGpt);
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState("");
  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "WRITER",
    password: ""
  });

  async function saveTemplate() {
    setPending("template");
    const response = await fetch("/api/admin/template", {
      method: "PUT",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: template.name,
        clientName: template.clientName,
        targetAudience: template.targetAudience,
        mainKeyword: template.mainKeyword,
        targetH1: template.targetH1,
        instructionsMd: template.instructionsMd
      })
    });

    const payload = (await response.json()) as TemplateDto | { error?: string };
    setPending("");

    if (!response.ok || "error" in payload) {
      setNotice((payload as { error?: string }).error || "Unable to save the template.");
      return;
    }

    setTemplate(payload as TemplateDto);
    setNotice("Template and instruction settings saved.");
  }

  async function saveZeroGptSettings() {
    setPending("zerogpt");
    const response = await fetch("/api/admin/settings/api-key", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(zeroGpt)
    });

    const payload = (await response.json()) as typeof zeroGpt | { error?: string };
    setPending("");

    if (!response.ok || "error" in payload) {
      setNotice(
        (payload as { error?: string }).error || "Unable to save ZeroGPT settings."
      );
      return;
    }

    setZeroGpt((current) => ({
      ...current,
      ...(payload as typeof zeroGpt),
      apiKey: ""
    }));
    setNotice("ZeroGPT settings saved.");
  }

  async function createUser() {
    setPending("user");
    const response = await fetch("/api/admin/users", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newUser)
    });

    const payload = (await response.json()) as UserSummaryDto | { error?: string };
    setPending("");

    if (!response.ok || "error" in payload) {
      setNotice((payload as { error?: string }).error || "Unable to create the user.");
      return;
    }

    setUsers((current) => [...current, payload as UserSummaryDto]);
    setNewUser({
      name: "",
      email: "",
      role: "WRITER",
      password: ""
    });
    setNotice("User created.");
  }

  async function forceStatus(articleId: string, decision: "APPROVED" | "REJECTED" | "REVISION_REQUESTED") {
    setPending(articleId);
    const response = await fetch(`/api/articles/${articleId}/review`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        decision,
        comment: `Status updated by admin: ${decision}`
      })
    });

    const payload = (await response.json()) as { status?: string; updatedAt?: string; error?: string };
    setPending("");

    if (!response.ok) {
      setNotice(payload.error || "Unable to update article status.");
      return;
    }

    setRecentArticles((current) =>
      current.map((article) =>
        article.id === articleId
          ? {
              ...article,
              status: payload.status as ArticleListItemDto["status"],
              updatedAt: payload.updatedAt ?? article.updatedAt
            }
          : article
      )
    );
    setNotice(`Article marked as ${payload.status}.`);
  }

  return (
    <div className="space-y-6">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
              Admin mode
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold text-slate-950">
              Manage the platform
            </h2>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-slate-600">
              Admin settings cover the instruction template, ZeroGPT configuration,
              team access, and the submission queue.
            </p>
          </div>
          {notice ? (
            <div className="max-w-md rounded-2xl border border-teal-200 bg-teal-50/80 px-4 py-3 text-sm text-teal-800">
              {notice}
            </div>
          ) : null}
        </div>
      </Card>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <MetricCard label="Total articles" value={initialData.analytics.totalArticles} />
        <MetricCard label="Drafts" value={initialData.analytics.drafts} />
        <MetricCard label="Submitted" value={initialData.analytics.submitted} />
        <MetricCard label="Approved" value={initialData.analytics.approved} />
        <MetricCard label="Revisions" value={initialData.analytics.revisionRequested} />
        <MetricCard label="Rejected" value={initialData.analytics.rejected} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr,0.85fr]">
        <Card className="p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-teal-700" />
            <h3 className="font-display text-xl font-semibold text-slate-950">
              Template and instruction management
            </h3>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Field label="Template name">
              <Input
                value={template.name}
                onChange={(event) =>
                  setTemplate((current) => ({ ...current, name: event.target.value }))
                }
              />
            </Field>
            <Field label="Client name">
              <Input
                value={template.clientName}
                onChange={(event) =>
                  setTemplate((current) => ({ ...current, clientName: event.target.value }))
                }
              />
            </Field>
            <Field label="Main keyword">
              <Input
                value={template.mainKeyword}
                onChange={(event) =>
                  setTemplate((current) => ({ ...current, mainKeyword: event.target.value }))
                }
              />
            </Field>
            <Field label="Target H1">
              <Input
                value={template.targetH1}
                onChange={(event) =>
                  setTemplate((current) => ({ ...current, targetH1: event.target.value }))
                }
              />
            </Field>
          </div>
          <Field label="Target audience" className="mt-4">
            <Textarea
              value={template.targetAudience}
              onChange={(event) =>
                setTemplate((current) => ({
                  ...current,
                  targetAudience: event.target.value
                }))
              }
              className="min-h-[120px]"
            />
          </Field>
          <Field label="Instructions markdown" className="mt-4">
            <Textarea
              value={template.instructionsMd}
              onChange={(event) =>
                setTemplate((current) => ({
                  ...current,
                  instructionsMd: event.target.value
                }))
              }
              className="min-h-[300px] font-mono text-xs"
            />
          </Field>
          <div className="mt-4">
            <Button onClick={() => void saveTemplate()} disabled={pending !== ""}>
              {pending === "template" ? (
                <LoaderCircle className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              Save template
            </Button>
          </div>
        </Card>

        <div className="space-y-6">
          <Card className="p-5">
            <h3 className="font-display text-xl font-semibold text-slate-950">
              ZeroGPT configuration
            </h3>
            <Field label="Detection enabled" className="mt-4">
              <select
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                value={zeroGpt.enabled ? "true" : "false"}
                onChange={(event) =>
                  setZeroGpt((current) => ({
                    ...current,
                    enabled: event.target.value === "true"
                  }))
                }
              >
                <option value="true">Enabled</option>
                <option value="false">Disabled</option>
              </select>
            </Field>
            <Field label="Warning threshold" className="mt-4">
              <Input
                type="number"
                min={0}
                max={100}
                value={zeroGpt.warningThreshold}
                onChange={(event) =>
                  setZeroGpt((current) => ({
                    ...current,
                    warningThreshold: Number(event.target.value)
                  }))
                }
              />
            </Field>
            <Field label="API key" className="mt-4">
              <Input
                type="password"
                placeholder={
                  zeroGpt.hasStoredKey
                    ? `Stored key ending in ${zeroGpt.last4}`
                    : "Paste a ZeroGPT API key"
                }
                onChange={(event) =>
                  setZeroGpt((current) => ({
                    ...current,
                    apiKey: event.target.value
                  }))
                }
              />
            </Field>
            <div className="mt-4">
              <Button onClick={() => void saveZeroGptSettings()} disabled={pending !== ""}>
                {pending === "zerogpt" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                Save ZeroGPT settings
              </Button>
            </div>
          </Card>

          <Card className="p-5">
            <div className="flex items-center gap-2">
              <UserPlus2 className="h-4 w-4 text-teal-700" />
              <h3 className="font-display text-xl font-semibold text-slate-950">
                User management
              </h3>
            </div>
            <div className="mt-4 space-y-3">
              {users.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between gap-3 rounded-[24px] border border-slate-200 bg-white/70 px-4 py-3"
                >
                  <div>
                    <p className="font-semibold text-slate-900">{user.name}</p>
                    <p className="text-xs text-slate-500">{user.email}</p>
                  </div>
                  <Badge tone="info">{user.role}</Badge>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-3">
              <Input
                placeholder="Name"
                value={newUser.name}
                onChange={(event) =>
                  setNewUser((current) => ({ ...current, name: event.target.value }))
                }
              />
              <Input
                placeholder="Email"
                value={newUser.email}
                onChange={(event) =>
                  setNewUser((current) => ({ ...current, email: event.target.value }))
                }
              />
              <select
                className="h-11 w-full rounded-2xl border border-slate-200 bg-white/80 px-4 text-sm text-slate-900 outline-none focus:border-teal-500 focus:ring-4 focus:ring-teal-100"
                value={newUser.role}
                onChange={(event) =>
                  setNewUser((current) => ({ ...current, role: event.target.value }))
                }
              >
                <option value="WRITER">Writer</option>
                <option value="REVIEWER">Reviewer</option>
                <option value="ADMIN">Admin</option>
              </select>
              <Input
                placeholder="Temporary password"
                type="password"
                value={newUser.password}
                onChange={(event) =>
                  setNewUser((current) => ({ ...current, password: event.target.value }))
                }
              />
              <Button
                variant="secondary"
                onClick={() => void createUser()}
                disabled={pending !== ""}
              >
                {pending === "user" ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <UserPlus2 className="h-4 w-4" />
                )}
                Create user
              </Button>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <h3 className="font-display text-xl font-semibold text-slate-950">
          Submission monitoring and article status management
        </h3>
        <div className="mt-4 space-y-3">
          {recentArticles.map((article) => (
            <div
              key={article.id}
              className="rounded-[24px] border border-slate-200 bg-white/70 px-4 py-4"
            >
              <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-semibold text-slate-900">
                    {article.title || "Untitled article"}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {article.authorName} • Updated {formatDateTime(article.updatedAt)}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      article.status === "APPROVED"
                        ? "success"
                        : article.status === "REJECTED"
                          ? "danger"
                          : article.status === "REVISION_REQUESTED"
                            ? "warning"
                            : "neutral"
                    }
                  >
                    {article.status}
                  </Badge>
                  <Button
                    variant="teal"
                    size="sm"
                    disabled={pending !== ""}
                    onClick={() => void forceStatus(article.id, "APPROVED")}
                  >
                    {pending === article.id ? (
                      <LoaderCircle className="h-4 w-4 animate-spin" />
                    ) : null}
                    Approve
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pending !== ""}
                    onClick={() => void forceStatus(article.id, "REVISION_REQUESTED")}
                  >
                    Request revision
                  </Button>
                  <Button
                    variant="danger"
                    size="sm"
                    disabled={pending !== ""}
                    onClick={() => void forceStatus(article.id, "REJECTED")}
                  >
                    Reject
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

function Field({
  label,
  className,
  children
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
        {label}
      </label>
      {children}
    </div>
  );
}

function MetricCard({ label, value }: { label: string; value: number }) {
  return (
    <Card className="p-4">
      <p className="font-display text-3xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p>
    </Card>
  );
}
