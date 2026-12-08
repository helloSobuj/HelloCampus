# HC-P0-002 — VS Code Codex initialization prompt

You are the implementation agent for HelloCampus. Read AGENTS.md, ROADMAP.md, TASKS.md, DECISIONS.md, PROGRESS.md and docs/context.md, docs/ARCHITECTURE.md, docs/Design.md, docs/TESTING.md. Latest owner-approved frontend-first order takes precedence. Implement only HC-P0-002.

1. Inspect repository status/history and local Node/npm/Git/Android SDK tooling. Preserve existing files. Start a branch feat/p0-frontend-scaffold from current main.
2. Scaffold a minimal React + TypeScript + Vite app with npm and a committed lockfile. Use compatible Tailwind, React Router, TanStack Query and Capacitor core/CLI/Android versions; record exact versions and why. Avoid unnecessary dependencies. Set up strict TypeScript, linting and a minimal unit/smoke test. Do not overwrite root README or docs.
3. Prepare the following source boundaries using meaningful starter files rather than dozens of empty folders:
   - src/app/ (routing/providers)
   - src/core/ (typed mock context/contracts)
   - src/shared/ (future UI, theme, i18n)
   - src/platform/ (future provider/admin features)
   - src/modules/ (future feature modules)
   - src/adapters/ (mock adapter interfaces/fixtures)
   - src/integrations/ (documented future boundary only; no live SDK calls)
   - assets/ (existing logo preserved), tests/ or colocated tests, android/ (Capacitor platform if feasible)
4. Create a minimal accessible placeholder screen with the official logo and visible Demo/Scaffold status; no full dashboard or design system. Ensure the same web build can be used by Capacitor. Initialize Android platform with a clearly temporary demo app ID (proposed bd.com.hellocampus.demo, not final school package IDs), set webDir to dist, and run cap sync android if supported. Do not claim Android build/install without SDK evidence.
5. Add scripts for dev, build, typecheck, lint, test and Android sync where applicable. Add .gitignore for node_modules, dist, local env, IDE/build and signing secrets. No Supabase keys, real Auth, live data, SQL, provider accounts, deployment or backend code. No Lovable runtime.
6. Run all available checks and verify local preview. Report missing tools honestly. Update TASKS.md and PROGRESS.md with actual evidence and root README with reproducible commands while preserving document map.
7. Commit changes on the task branch; push that branch if credentials allow. Do not merge or deploy. Stop after scaffold and hand off to lead for review.

Return concise initialization report: task ID, branch and commit SHA, directory tree, versions, commands/results, localhost URL, Android status, limitations, changed files and next-step recommendation. If a material choice conflicts with approved docs, stop and flag it rather than silently changing providers or scope.
