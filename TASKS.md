# Task register

| ID | Task | Status | Owner |
|---|---|---|---|
| HC-P0-001 | Reconcile docs and establish agent rules/roadmap | Complete at dc4ca4b | ChatGPT |
| HC-P0-002 | Local frontend scaffold and tooling | Complete at d937622 | VS Code Codex |
| HC-P0-003 | Review scaffold, build checks and structure | Lead source review passed | ChatGPT |
| HC-P1-001 | Capture reference desktop/mobile screenshots and confirm tokens | Reviewed and approved at 693714b | Owner + lead |
| HC-P1-002 | Implement reusable design tokens/components/app shell and School Admin reference | Lead and owner approved at 7fccb74 | VS Code Codex |
| HC-P2-001 | Multi-role foundation and Super Admin dashboard | Lead and owner approved at acb7891 | VS Code Codex |
| HC-P2-002 | Principal, Teacher and Class Teacher dashboards | Implemented, pending Lead Engineer review | VS Code Codex |
| HC-P2-003 | Family dashboards, demo data expansion and agent handoff | A?B implemented. C?G pending. See [handoff](HANDOFF.md) | Implementation agent |
| HC-P2-003 follow-up | School Admin overview and dashboard controls | Implemented for owner review | Implementation agent |
| HC-P2 | Remaining role dashboards | Planned | Assigned later |
| HC-P3 | Module/plugin-store UI | Planned | Assigned later |
| HC-P4 | Public website UI | Planned | Assigned later |
| HC-P5 | Frontend QA and partner presentation | Planned | Assigned later |
| HC-P6â€“8 | Backend, security/integrations, release | Blocked by frontend approval | Assigned later |

## HC-P0-002 acceptance
See INITIALIZATION_PROMPT.md. No dashboard design or live backend. Report actual toolchain versions, branch/commit, build/lint/typecheck/test results, Android SDK limitations, and local run command.

Implementation evidence for `feat/p0-frontend-scaffold` is in [PROGRESS.md](PROGRESS.md#hc-p0-002--frontend-initialization). Run `npm ci` and `npm run dev` locally. Web checks and Android asset sync passed. Native compilation and device verification are pending a configured Android SDK.

| HC-P2-003 roster follow-up | Group student list by class-section and add mobile compact list details | Implemented on current feature branch | Implementation agent |

