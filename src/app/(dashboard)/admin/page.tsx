import { AdminConsole } from "@/components/admin/admin-console";
import { requireRole } from "@/lib/auth/server";
import { getAdminDashboardData } from "@/lib/services/dashboard";

export default async function AdminPage() {
  await requireRole(["ADMIN"]);
  const dashboardData = await getAdminDashboardData();

  return <AdminConsole initialData={dashboardData} />;
}
