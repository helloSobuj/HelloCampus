# HelloCampus coding agent entry point

Before editing, read this file and [HANDOFF.md](HANDOFF.md). Inspect the current branch, status and commit history. Read [README.md](README.md), [ROADMAP.md](ROADMAP.md), [TASKS.md](TASKS.md), [PROGRESS.md](PROGRESS.md), [DECISIONS.md](DECISIONS.md), [context](docs/context.md), [Design](docs/Design.md), [PRD](docs/PRD.md) and [MODULES](docs/MODULES.md). Read engineering references relevant to the task. The latest explicit owner decisions and DECISIONS.md supersede earlier conflicting prose. The archive is historical.

Sobuj owns the project and coordinates work. The Lead Engineer assigns scope and reviews implementation. OpenCode, Command Code, Claude Code, Codex and other coding agents use the same repository instructions. GitHub is canonical. Record project state in Git and the handoff so another agent can resume without access to chats, proprietary memory or editor state.

## Working on a task

- Use one agent per branch and working tree. For concurrent work use distinct branches and working trees with nonoverlapping responsibility. Preserve existing edits and commits. Start from the assigned base or reviewed main for independent tasks.
- Update HANDOFF.md and the session log before edits, after each meaningful checkpoint and before stopping. Use the [session template](logs/SESSION_TEMPLATE.md). Make focused, recoverable commits and push only when authorized. Leave merges and deployment for approval.
- Keep TASKS.md and PROGRESS.md current. Record material decisions in DECISIONS.md. Include commands and actual results, changed files and commit references, locally reproducible previews, screenshot evidence when applicable, limitations and precise next steps.
- Keep secrets, credentials, real student information and confidential prompts out of logs and commits. Preserve the lockfile. Verify typecheck, lint, tests and build. For UI changes capture desktop and mobile evidence and check localization and accessibility. Run Android sync when applicable.

## Engineering

Frontend first. Use synthetic records, typed services and scoped mock adapters for role and tenant previews. Live authentication, Supabase, migrations, actual payment, SMS, push, AI and provider calls require their approved backend phase. Keep backend security requirements for those phases.

Use the existing React, TypeScript, Vite, Tailwind, TanStack Query and Capacitor boundaries across app, core, shared, platform, modules, adapters and integrations. Reuse approved tokens, UI and role configuration. Keep routes lazy, mock state scoped and business logic out of UI. Use one shared codebase with school-specific branding, English and Bangla with Tiro Bangla, desktop sidebar and native-style mobile navigation. Preserve approved dashboards and use docs/Design.md for review criteria. Backend targets remain owner-managed Supabase/Postgres, Cloudflare/R2 and server-side OpenRouter.
