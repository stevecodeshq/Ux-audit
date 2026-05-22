import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl">
        <div className="mb-8 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.34em] text-slate-500">
            Article Quality + SEO + Editorial Compliance
          </p>
          <h1 className="mt-4 font-display text-5xl font-semibold text-slate-950">
            Production-ready workflow for better submissions
          </h1>
          <p className="mx-auto mt-4 max-w-3xl text-sm leading-7 text-slate-600">
            The system validates only what the uploaded brief defines, then layers
            reviewer judgment and ZeroGPT warnings on top without inventing a hidden
            SEO framework.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
