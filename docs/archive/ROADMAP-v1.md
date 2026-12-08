# HISTORICAL — superseded; do not follow as active instructions

# HelloCampus — Development planning handoff

**Phase allocation intentionally open.** The owner will use Lovable Plan Mode to divide modules into development phases. The prior October roadmap images and four-phase plan are historical guidance only. Do not create a fixed sprint/phase schedule or assume all 29 feature areas are MVP.

## Mandatory Day 0 architecture constraints

Existing owner-managed Supabase integration; GitHub as source of truth; React/TypeScript and Capacitor Android foundation; centralized school portal and main-domain Super Admin; tenant identity, RBAC/RLS, plugin contracts and tenant activation; reusable components/theme/i18n, Tiro Bangla; web and Android push architecture and testing; private R2 integration design; secure event/job and entitlement contracts. Design foundations early, implement only the minimum required foundation for tested vertical slices rather than overbuilding unused systems. No Lovable Cloud/AI Gateway or local Supabase. Native iOS app and push deferred. UI design is Lovable's responsibility.

## Dependency rules for planning

| Capability | Must precede or be delivered as compatible foundation |
|---|---|
| School onboarding/role portals | Tenant model, Auth, membership/RBAC/RLS, reusable shell |
| Academic workflows | Academic reference entities, staff/student and enrollment history |
| Exam/attendance/homework | Authorized assignments and enrollments; relevant grading/calendar/file contracts |
| Fees/payments | Exact amount model, transactional ledger, authorization, provider webhook verification |
| Family portal/alerts | Guardian links, scope, notification engine and role-aware routing |
| Plugin Store | Registry, dependency resolution, entitlement, SDK contract and reference test |
| Public custom domain | Verified DNS/host mapping, public projections and scoped caches |
| School Android builds | Capacitor, tenant branding/config, unique app IDs and signing/FCM process |
| AI features | OpenRouter adapter, privacy/redaction, entitlements, usage budgets and human review |
| Pilot/commercial launch | Actual security, workflow, device, performance and recovery gates |

## Copy-ready Lovable Plan Mode prompt

```text
Read README.md, context.md, PRD.md, MODULES.md, ARCHITECTURE.md, DATABASE.md,
SECURITY.md, PLUGIN.md, pluginSDK.md, OPTIMIZATION.md, TESTING.md and
LOVABLE_PROJECT_INSTRUCTIONS.md. Do not implement or apply migrations yet.

Inspect the current GitHub-linked project and existing owner-managed Supabase
schema/integration with authorized read access. Identify actual existing,
partial, missing and conflicting requirements for every HC-01 through HC-29
and ENG-01 through ENG-07. Do not remove modules from the backlog.

Propose a dependency-ordered phased development plan in ROADMAP.md. Decide
phase boundaries from the catalogue, actual code, risk, budget, pilot workflow,
and Day 0 foundations. Each phase should contain independently testable
vertical slices, dependencies, module IDs, core vs plugin boundaries, scope,
non-goals, schema/RLS changes, reusable UI work, web/Android effects, tests,
acceptance gates and release/rollback strategy. Distinguish required now from
future integrations. Native iOS and native iOS push remain deferred.

Provide a final logical-to-physical ERD proposal and permission/action/scope
matrix. Complete pluginSDK.md with actual interfaces, paths and contracts as
the foundation is implemented; propose the reference plugin and test plan now.
Lovable owns visual design and component reuse; no supplied DESIGN.md exists.

Keep the existing managed Supabase connection. Do not use local Supabase,
Lovable Cloud or Lovable AI Gateway. Use OpenRouter server-side for AI.
GitHub is the source of truth. Do not change providers, deploy to production,
execute destructive migrations, assign final commercial prices, or mark tests
passed without evidence. Ask the owner to approve material decisions.

Return a concise plan, unresolved blockers, assumptions and an ordered first
implementation slice. Wait for plan approval before changing application code.
```

## Open planning deliverables

- Actual code/schema inventory, dependency graph and phase assignments.
- Final ERD and permission matrix; approved development/production separation using managed Supabase only.
- Completed SDK contract with reference plugin and compatibility tests; Android publishing and custom-domain implementation plan.
- Owner-approved pilot scope, release acceptance, estimate within budget, provider pricing and cost risks. No date or profit commitment until validated.
