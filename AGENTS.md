# HelloCampus — Agent instructions

## Authority
Latest explicit owner decisions and DECISIONS.md supersede earlier conflicting prose. Read README.md, ROADMAP.md, TASKS.md, PROGRESS.md, docs/context.md, docs/Design.md, docs/PRD.md and docs/MODULES.md before edits. Read relevant engineering specs in docs/ for your task. docs/archive/ is historical only. Surface ambiguities and security risks; do not silently change approved architecture.

## Team
Sobuj is owner/coordinator and approves decisions. ChatGPT is lead engineer/PM, defines tasks and reviews. VS Code Codex is primary local implementer. Codex Cloud performs bounded independent work; ChatGPT Work supports research/audit/documentation. GitHub is canonical. Agents cannot assume access to each other's sessions.

## Current stage
Frontend first: initialization, design system, all role dashboards, module/plugin UI, public sites, frontend QA/presentation. No Supabase access, SQL migrations, live Auth/RLS/RBAC, actual payment/SMS/push/AI or other provider calls before explicit approval. Mock role and tenant selection is demo-only. Use synthetic data, typed service interfaces and mock adapters. Keep security specs as future implementation constraints. Never expose secrets or real school records.

## Engineering
React + TypeScript; proposed Vite, Tailwind and TanStack Query with Capacitor Android foundation. Verify compatibility and lock versions. Use existing architecture boundaries app/core/shared/platform/modules/adapters/integrations. Standard routing, typed data contracts, shared UI components, semantic CSS tokens, role-aware config, isolated mock state, lazy feature routes. Keep business logic separate from UI and provider SDKs. One shared codebase, one branded Android app per school, all roles. Tiro Bangla, English/Bangla localization, desktop collapsible sidebar and mobile top/bottom navigation. Use docs/Design.md; do not invent visual sign-off. Keep accessibility, loading/empty/error states and responsive layouts. Do not add vendor-specific Lovable dependencies. Backend target remains owner-managed Supabase/Postgres, Cloudflare/R2, OpenRouter server-side.

## Git and quality
Inspect status before edits. Create a task branch from current main; do not force push, overwrite unrelated work, merge or deploy without owner/lead approval. Make focused commits; never commit .env, secrets, build output or real personal data. Preserve lockfile. Run available typecheck, lint, tests and production build; report exact commands and outcomes, not invented success. For UI changes capture desktop/mobile screenshots and test localization/accessibility. Update TASKS.md and PROGRESS.md with evidence; log material decisions in DECISIONS.md for review. Stop at scope boundary.

## Handoff
Return task ID, summary, changed paths, branch/commit SHA, commands/results, visual evidence where applicable, blockers/assumptions, next recommendation. No unapproved next-phase implementation.
