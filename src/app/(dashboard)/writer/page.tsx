import { WriterWorkbench } from "@/components/writer/writer-workbench";
import { requireRole } from "@/lib/auth/server";
import { getWriterWorkspace } from "@/lib/services/articles";

export default async function WriterPage() {
  const session = await requireRole(["WRITER", "ADMIN"]);
  const workspace = await getWriterWorkspace(session.userId);

  return <WriterWorkbench initialWorkspace={workspace} />;
}
