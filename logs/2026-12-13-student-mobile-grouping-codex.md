# Student roster grouping and mobile list

- Date: 2026-12-13 (Asia/Shanghai)
- Agent: Codex
- Base: 896e9a8
- Scope: Group the student list by class and section; make mobile list rows compact with an expandable details panel.

## Changes and decisions

- Grouped both desktop table and card list by class and section. Sorting stays within each class-section group.
- At mobile widths, list mode shows photo, name, class-section and student ID, with a three-dot button that reveals guardian, attendance, fee status, daily status and row actions.
- Added keyboard Escape dismissal on the details trigger and localized accessible labels.
- Kept the existing toolbar and view switch.

## Tests and evidence

| Command or check | Actual result |
|---|---|
| `npm.cmd run typecheck` | Passed |
| `npm.cmd run lint` | Passed |
| `npm.cmd run build` | Passed |
| `git diff --check` | Passed |

## Remaining work and blockers

- No known implementation blocker. No screenshot capture taken in this turn.

## Commit references

- Not committed in this turn.

