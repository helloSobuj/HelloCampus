# HelloCampus handoff

- Phase 2, HC-P2-003, Family Dashboards and Demo Data Expansion
- Branch **feat/p2-family-demo-expansion**
- Starting verified commit **bdc56ef1dbfc0107aa5a5334527c674deb354e5c**, matching the local tracking ref for the academic branch
- Last prior implementation checkpoint was the School Admin Teachers tab and responsive tables. HC-P2-002 remains pending Lead Engineer review.
- Active session [development log](logs/2026-12-09-hc-p2-003-codex.md)

## Current checkpoint

Checkpoint A establishes portable agent instructions and logs. Starting working tree was clean. Checkpoint A modifies AGENTS.md, README.md, TASKS.md, PROGRESS.md and DECISIONS.md and adds HANDOFF.md and logs/. The current checkpoint commit is identified by git log -1 -- HANDOFF.md. Verify current uncommitted files with git status --short.

## Remaining work in order

1. B. Centralize deterministic tenant, school, academic, finance and provider records. Verify reconciliation and tenant/actor references.
2. C. Build the Guardian dashboard and test child switching and family scope.
3. D. Build the Student dashboard and test actor scope.
4. E. Expand Super Admin previews and label provider summary schools.
5. F. Populate School Admin navigation with interactive previews.
6. G. Verify both languages, responsive layouts, mock interactions and existing dashboards. Record screenshots and check web build and Android sync.

## Blockers and decisions

HC-P2-002 is implemented and awaiting review. This feature branch builds on it without integrating it into main. Native Android compilation/device testing was previously pending a configured SDK.

## Commands and previews

Run npm ci if dependencies are absent. Run npm run dev for http://localhost:5173 and npm run preview after a build for http://localhost:4173. Existing routes include /superadmin, /demo/school-admin, /demo/principal, /demo/teacher and /demo/class-teacher. Family routes already exist as planned views.

Run npm run typecheck, npm run lint, npm test, npm run build and npm run android:sync. At task start git status --short --branch, git log and git rev-parse confirmed a clean academic starting tree and matching local tracking ref. Application checks are pending.

## For the next agent

Read AGENTS.md, verify branch and status, then open the active session log. Start a new log if resuming in another session. Complete the first pending checkpoint, verify its behavior, update this file and commit it before starting the next one. Leave the branch for Lead Engineer review.
