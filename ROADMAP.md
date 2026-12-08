# HelloCampus — Owner-approved delivery sequence

| Phase | Scope | Exit gate |
|---|---|---|
| 0 | Documentation, repository, agent rules, local scaffold, Capacitor foundation | Reviewed docs, working build and checks |
| 1 | Design tokens, reusable UI, responsive shells, reference School Admin baseline | Desktop/mobile screenshot comparison and owner approval |
| 2 | All role dashboards and demo role/tenant/child switching | All PRD personas mapped to appropriate dashboards; navigable demo |
| 3 | All module and plugin-store interfaces, mock workflows | HC-01–29 and ENG-01–07 mapped to UI or documented non-UI/backend/future status; meaningful mock interactions |
| 4 | HelloCampus marketing and school public websites | Responsive localized public-safe mock content |
| 5 | Complete frontend QA and partner presentation | Owner-approved interactive demo, tested desktop/mobile, no live services |
| 6 | Managed Supabase database and multi-tenant foundation | Approved dev environment, schema/migration review, synthetic data |
| 7 | Auth, RBAC/RLS, real feature integration, plugin engine and approved providers | Security and functional tests, actual backend authorization, integration evidence |
| 8 | Production release and pilot | TESTING.md release gates, owner approval |

No backend work before explicit phase 5 approval. Prepare typed interfaces and mock boundaries now, never claim mock UI equals production security. Preserve all original requirements; no feature is dropped by sequencing. Exact sprint lengths, release dates, commercial quotas and vendor pricing remain open.

## Delivery discipline
One scoped task at a time; lead engineer sets acceptance criteria, owner coordinates agents and approves visual/architectural decisions, implementation agent reports commit SHA, tests, screenshots and gaps. Use branch/PR review; do not merge conflicting parallel edits. No phase is complete merely because planned.
