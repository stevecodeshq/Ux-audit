"use client";

import { AlertTriangle, CheckCircle2, CircleDashed, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import type { AuditCheck, AuditReport } from "@/lib/types/audit";
import { cn } from "@/lib/utils";

function toneForCheck(status: AuditCheck["status"]) {
  if (status === "pass") {
    return {
      badge: "success" as const,
      icon: CheckCircle2,
      panel: "border-emerald-200/80 bg-emerald-50/70 text-emerald-900"
    };
  }

  if (status === "fail") {
    return {
      badge: "danger" as const,
      icon: AlertTriangle,
      panel: "border-rose-200/80 bg-rose-50/70 text-rose-900"
    };
  }

  return {
    badge: "warning" as const,
    icon: CircleDashed,
    panel: "border-amber-200/80 bg-amber-50/70 text-amber-900"
  };
}

export function AuditPanel({
  audit,
  title = "Compliance panel"
}: {
  audit: AuditReport | null;
  title?: string;
}) {
  if (!audit) {
    return (
      <Card className="p-5">
        <h2 className="font-display text-xl font-semibold text-slate-950">{title}</h2>
        <p className="mt-2 text-sm leading-7 text-slate-600">
          Start drafting to generate a real-time compliance report.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.28em] text-slate-500">
              {title}
            </p>
            <h2 className="mt-2 font-display text-2xl font-semibold text-slate-950">
              {audit.complianceRate}% deterministic compliance
            </h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">
              The score is a straight pass rate across deterministic brief checks, with
              qualitative requirements surfaced separately as review items.
            </p>
          </div>

          <div className="grid min-w-[170px] grid-cols-3 gap-2">
            <Card className="p-3 text-center">
              <p className="font-display text-2xl font-semibold text-emerald-700">
                {audit.passCount}
              </p>
              <p className="text-xs text-slate-500">Passed</p>
            </Card>
            <Card className="p-3 text-center">
              <p className="font-display text-2xl font-semibold text-rose-700">
                {audit.failCount}
              </p>
              <p className="text-xs text-slate-500">Failed</p>
            </Card>
            <Card className="p-3 text-center">
              <p className="font-display text-2xl font-semibold text-amber-700">
                {audit.reviewCount}
              </p>
              <p className="text-xs text-slate-500">Review</p>
            </Card>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3 text-sm md:grid-cols-4">
          <Metric label="Words" value={audit.metrics.wordCount} />
          <Metric label="Intro words" value={audit.metrics.introWordCount} />
          <Metric label="Internal links" value={audit.metrics.internalLinkCount} />
          <Metric label="External links" value={audit.metrics.externalLinkCount} />
          <Metric label="TL;DR bullets" value={audit.metrics.tldrBulletCount} />
          <Metric label="FAQs" value={audit.metrics.faqQuestionCount} />
          <Metric label="Keyword mentions" value={audit.metrics.keywordMentions} />
          <Metric label="Blockers" value={audit.blockers.length} />
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-slate-950">
          What still needs attention
        </h3>
        <div className="mt-4 space-y-3">
          {audit.missingRequirements.length > 0 ? (
            audit.missingRequirements.map((item) => (
              <div
                key={item}
                className="rounded-2xl border border-rose-200/70 bg-rose-50/70 px-4 py-3 text-sm text-rose-800"
              >
                {item}
              </div>
            ))
          ) : (
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/70 px-4 py-3 text-sm text-emerald-800">
              All deterministic blockers are currently resolved.
            </div>
          )}
        </div>
      </Card>

      <Card className="p-5">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-teal-700" />
          <h3 className="font-display text-lg font-semibold text-slate-950">
            Suggested next actions
          </h3>
        </div>
        <div className="mt-4 space-y-2">
          {audit.suggestions.map((suggestion) => (
            <div
              key={suggestion.id}
              className="rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3 text-sm text-slate-700"
            >
              {suggestion.message}
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-display text-lg font-semibold text-slate-950">
          Full checklist
        </h3>
        <div className="mt-4 space-y-3">
          {audit.checks.map((check) => {
            const tone = toneForCheck(check.status);
            const Icon = tone.icon;
            return (
              <div
                key={check.id}
                className={cn(
                  "rounded-[24px] border px-4 py-4",
                  tone.panel
                )}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="mt-0.5 rounded-full bg-white/70 p-2">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-semibold">{check.title}</p>
                      <p className="mt-1 text-sm opacity-90">{check.summary}</p>
                      <p className="mt-2 text-xs opacity-75">{check.detail}</p>
                    </div>
                  </div>
                  <Badge tone={tone.badge}>{check.status.toUpperCase()}</Badge>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200/80 bg-white/70 px-4 py-3">
      <p className="font-display text-xl font-semibold text-slate-950">{value}</p>
      <p className="mt-1 text-xs uppercase tracking-[0.22em] text-slate-500">{label}</p>
    </div>
  );
}
