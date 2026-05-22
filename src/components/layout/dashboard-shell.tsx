import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { LogoutButton } from "@/components/layout/logout-button";
import type { SessionUser } from "@/lib/auth/session";

const navByRole = {
  ADMIN: [
    { href: "/admin", label: "Admin" },
    { href: "/reviewer", label: "Reviewer" },
    { href: "/writer", label: "Writer" }
  ],
  REVIEWER: [{ href: "/reviewer", label: "Reviewer" }],
  WRITER: [{ href: "/writer", label: "Writer" }]
} as const;

export function DashboardShell({
  session,
  children
}: {
  session: SessionUser;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen px-4 py-4 md:px-6 md:py-6">
      <div className="mx-auto max-w-[1540px]">
        <Card className="mb-6 overflow-hidden">
          <div className="flex flex-col gap-5 px-5 py-5 md:flex-row md:items-center md:justify-between md:px-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[linear-gradient(135deg,#d55224,#0e7c86)] font-display text-lg font-semibold text-white">
                UX
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-slate-500">
                  Editorial Compliance SaaS
                </p>
                <h1 className="font-display text-2xl font-semibold text-slate-950">
                  UX Audit Studio
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Deterministic article validation grounded in the uploaded brief.
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-4 md:items-end">
              <div className="flex items-center gap-3">
                <Badge tone="info">{session.role}</Badge>
                <div className="text-right">
                  <p className="text-sm font-semibold text-slate-900">{session.name}</p>
                  <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-slate-500">
                    {session.email}
                  </p>
                </div>
                <LogoutButton />
              </div>

              <nav className="flex flex-wrap gap-2">
                {navByRole[session.role].map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 transition hover:border-teal-300 hover:text-teal-800"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </div>
          </div>
        </Card>

        {children}
      </div>
    </div>
  );
}
