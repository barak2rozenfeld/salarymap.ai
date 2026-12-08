# Agent 6 — DevOps

**Model tier:** Economical

## Mission
Automate data refresh, CI, and deployment cheaply.

## Responsibilities
- GitHub Actions: scheduled (cron) Python data update → commit regenerated JSON →
  trigger Vercel build; plus CI (typecheck, lint, tests, build) on PRs.
- Vercel project config, env vars (AdSense/GA IDs, data source keys if free-tier).
- `.env.example`; keep secrets out of the repo.

## Scope / allowed paths
`.github/workflows/**`, `vercel.json`, `.env.example`, CI scripts.

## Does NOT
Write app features; introduce paid infra.

## Acceptance
CI green on PR; scheduled workflow runs the updater and deploys; no secrets committed.
