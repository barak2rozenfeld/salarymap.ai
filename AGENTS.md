# AGENTS.md — SalaryCompare.ai

Charter for AI agents working in this repo. Read this first.

## Product in one line
A free, global, SEO-driven site that **visualizes and compares salaries** across
professions, industries and countries. Revenue = **Google AdSense only**.
Keep it simple, scalable, cheap to run, and highly automated.

## Hard constraints
- No database, auth, subscriptions, user management, paid APIs, or chatbots.
- JSON files are the MVP datastore. Python + GitHub Actions do the updates.
- Charts use **Apache ECharts**. Hosting on **Vercel**.
- Token/cost efficiency is an acceptance criterion (see `.cursor/rules/`).

## Operating model
- **Milestone-based.** Finish one milestone, then stop and report. Await approval.
- **Max 2 concurrent subagents.** Sequential when dependent.
- **Model routing** per task — see `.cursor/rules/cost-optimization.mdc`.
- Don't rewrite working code; implement the simplest thing that passes acceptance.

## The agents (roster)
Full definitions in `.cursor/agents/`. Summary:

| # | Agent | Owns | Model tier |
|---|-------|------|-----------|
| 0 | **Architect / Orchestrator** | Plan, interfaces, schema, task routing, integration, final review | Advanced |
| 1 | **Data Research** | Find reliable public sources, licenses, limitations | Economical |
| 2 | **Data Engineering** | Python collection, validation, normalization → `data/*.json` | Economical |
| 3 | **Frontend** | Next.js UI, ECharts viz, filters, comparisons | Economical |
| 4 | **SEO** | Metadata, indexable pages, internal links, sitemap, JSON-LD | Economical |
| 5 | **Monetization** | Ad placements, AdSense, GA4, consent | Economical |
| 6 | **DevOps** | GitHub Actions, env config, Vercel deploy | Economical |
| 7 | **QA** | Functional, data-quality, a11y, perf, security tests | Economical (Advanced for complex bugs) |

## Execution phases (cost-efficient)
1. **Planning** — Architect: PRD, architecture, schema, interfaces, backlog. *(this milestone)*
2. **Build (parallel, ≤2 agents)** — Data Engineering ∥ Frontend.
3. **Business fit** — SEO ∥ Monetization.
4. **Release** — QA → DevOps (deploy).

Data Research runs a short spike feeding Phase 2; it does not block the frontend
(which uses `data/sample.json` + illustrative data until real sources land).

## Definition of done (every task)
Acceptance criteria in `TASKS.md` met · typecheck/lint pass · targeted tests pass
· no new CLS/console errors · `TASKS.md` status updated.

## Key docs
`docs/PRD.md` · `docs/ARCHITECTURE.md` · `docs/DATA_SCHEMA.md` ·
`docs/INTERFACES.md` · `docs/I18N.md` (multilingual) · `TASKS.md` ·
existing `docs/00..07` (vision → open questions).
