"use client";

import { useRouter } from "next/navigation";
import { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const demoAccounts = [
  { label: "Writer", email: "writer@uxaudit.local", password: "ChangeMe123!" },
  { label: "Reviewer", email: "reviewer@uxaudit.local", password: "ChangeMe123!" },
  { label: "Admin", email: "admin@uxaudit.local", password: "ChangeMe123!" }
];

export function LoginForm() {
  const router = useRouter();
  const [form, setForm] = useState({
    email: demoAccounts[0].email,
    password: demoAccounts[0].password
  });
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/auth/login", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(form)
    });

    const payload = (await response.json()) as { error?: string; user?: { role: string } };

    if (!response.ok) {
      setError(payload.error || "Unable to sign in.");
      setPending(false);
      return;
    }

    startTransition(() => {
      if (payload.user?.role === "ADMIN") {
        router.replace("/admin");
      } else if (payload.user?.role === "REVIEWER") {
        router.replace("/reviewer");
      } else {
        router.replace("/writer");
      }
      router.refresh();
    });
  }

  return (
    <Card className="mx-auto max-w-xl p-8 md:p-10">
      <div className="mb-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.32em] text-slate-500">
          Sign In
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-slate-950">
          Enter the editorial workspace
        </h1>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          Writers get real-time compliance guidance, reviewers get the full audit
          report, and admins manage rules, users, and ZeroGPT settings.
        </p>
      </div>

      <form className="space-y-5" onSubmit={handleSubmit}>
        <div>
          <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
            Email
          </label>
          <Input
            value={form.email}
            onChange={(event) =>
              setForm((current) => ({ ...current, email: event.target.value }))
            }
            type="email"
            autoComplete="email"
          />
        </div>

        <div>
          <label className="mb-2 block font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
            Password
          </label>
          <Input
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
            type="password"
            autoComplete="current-password"
          />
        </div>

        {error ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        ) : null}

        <Button className="w-full" disabled={pending}>
          {pending ? "Signing in..." : "Open workspace"}
        </Button>
      </form>

      <div className="mt-8">
        <p className="font-mono text-[11px] uppercase tracking-[0.26em] text-slate-500">
          Demo accounts
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {demoAccounts.map((account) => (
            <button
              key={account.label}
              type="button"
              className="rounded-full border border-slate-200 bg-white/80 px-4 py-2 text-sm text-slate-700 transition hover:border-teal-300 hover:text-teal-800"
              onClick={() =>
                setForm({
                  email: account.email,
                  password: account.password
                })
              }
            >
              Use {account.label}
            </button>
          ))}
        </div>
      </div>
    </Card>
  );
}
