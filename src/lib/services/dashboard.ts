import { db } from "@/lib/db";
import { listRecentArticles } from "@/lib/repositories/articles";
import { getZeroGptRuntimeSettings } from "@/lib/repositories/settings";
import { getDefaultTemplateRecord, toTemplateDto } from "@/lib/repositories/templates";
import { listUsers } from "@/lib/repositories/users";
import type { AdminDashboardDto } from "@/lib/types/dto";

export async function getAdminDashboardData(): Promise<AdminDashboardDto> {
  const [users, recentArticles, template, zeroGptSettings, groupedArticles] =
    await Promise.all([
      listUsers(),
      listRecentArticles(12),
      getDefaultTemplateRecord(),
      getZeroGptRuntimeSettings(),
      db.article.groupBy({
        by: ["status"],
        _count: {
          _all: true
        }
      })
    ]);

  if (!template) {
    throw new Error("No template has been seeded.");
  }

  const analyticsMap = new Map<string, number>(
    groupedArticles.map((row: any) => [row.status, row._count._all])
  );

  return {
    users,
    recentArticles,
    template: toTemplateDto(template),
    zeroGpt: {
      enabled: zeroGptSettings.enabled,
      warningThreshold: zeroGptSettings.warningThreshold,
      hasStoredKey: zeroGptSettings.hasStoredKey,
      last4: zeroGptSettings.last4
    },
    analytics: {
      totalArticles: Array.from(analyticsMap.values()).reduce(
        (total, count) => total + count,
        0
      ),
      drafts: analyticsMap.get("DRAFT") ?? 0,
      submitted: analyticsMap.get("SUBMITTED") ?? 0,
      approved: analyticsMap.get("APPROVED") ?? 0,
      revisionRequested: analyticsMap.get("REVISION_REQUESTED") ?? 0,
      rejected: analyticsMap.get("REJECTED") ?? 0
    }
  };
}
