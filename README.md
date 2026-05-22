# UX Audit SaaS

`ux-audit` is a production-minded SaaS codebase for article quality, SEO, and editorial compliance. It uses the uploaded Writer Instructions document as the source of truth for validation rules and uses the `scooterplanet-v5-fixed.zip` app only as a workflow and UX reference for writer, reviewer, and admin roles.

## Architecture Overview

- **Frontend**: Next.js App Router, React 19, Tailwind CSS, TipTap editor
- **Backend**: Next.js route handlers with a service and repository layer
- **Database**: PostgreSQL via Prisma
- **Auth**: Cookie-backed JWT sessions with RBAC
- **Validation**: Deterministic rule engine driven by a template config seeded from the provided Writer Instructions
- **Integrations**: ZeroGPT API service with retries and encrypted API key storage
- **Exports**: `.doc` and `.docx` export endpoints using HTML preservation

## Folder Structure

```text
ux-audit/
  prisma/
  src/
    app/
    components/
    lib/
```

## Instruction-Derived Validation Scope

The seeded validation template enforces or reports only the rules grounded in the provided document:

- Main keyword: `UX Audit`
- H1 target: `X Steps to Complete a UX Audit`
- Audience: product or growth professionals who want a step-by-step UX audit process
- Search intent must be identified before writing
- CTA must be customized to client, topic, and audience
- Word count target: `1,400`
- External links: `1–2`
- Internal links: `3–5+`
- Introduction: up to `100` words
- TL;DR: up to `5` bullets
- Main section with steps or equivalent process coverage
- `FullSessionCTA` section
- `3–5` FAQs relevant to the keyword
- Human uniqueness, low repetition, AI detection warning, and plagiarism called out in the brief

Where the document is qualitative rather than threshold-based, the app records a deterministic **review** status instead of inventing hidden scoring logic.

## Setup

1. Copy `.env.example` to `.env`.
2. Run `npm install`.
3. Run `npm run prisma:generate`.
4. Run `npm run prisma:push`.
5. Run `npm run prisma:seed`.
6. Run `npm run dev`.

## Demo Accounts

The seed script creates three starter users with password `ChangeMe123!`:

- `admin@uxaudit.local`
- `writer@uxaudit.local`
- `reviewer@uxaudit.local`
