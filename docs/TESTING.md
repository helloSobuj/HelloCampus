# HelloCampus — Testing and release gates

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**No test results are claimed by this document.** Use local synthetic fixtures in frontend phases; after approval use synthetic data in the existing managed Supabase development project; never local Supabase or real school records for development tests. Verify project/environment before any write. Obtain approval for separate managed production and release gates before commercial rollout.

## 1. Test layers

| Layer | Required coverage |
|---|---|
| Static | Type checking, lint, dependency scan, secret scan, production frontend build, migration review |
| Unit | Permissions/entitlement decisions, grade calculations, exact money, fee allocation, time zones, plugin dependency graph, notification audience and data transformations |
| Integration | Managed Supabase RLS/grants/constraints/RPC, transactional writes, R2 signed uploads, event/jobs, provider adapter and webhook mocks |
| Contract | Plugin SDK interfaces, compatibility, registration, activation/disable, versioned events, authorization and migration tests |
| End-to-end | School setup, login and role routing, multi-child guardian, teacher daily work, result publish, payment, plugin store, public school site |
| Mobile/web | Android Capacitor actual device, desktop/mobile responsive UI, native FCM, web service worker push, notification deep links, keyboard/back/safe areas |
| Performance | Representative data, concurrency, latency P95, query plans, queue backpressure, caching and cost monitoring |
| Recovery | Backup restore exercise, code rollback, migration forward fix, provider outage/retry, plugin activation failure |

The implementation agent selects tooling compatible with repo and managed backend; test commands and fixtures must be documented in GitHub. Mock external providers first, then approved sandbox/real test credentials without live customer charges. Do not invent test output.

## 2. Minimum security test matrix

Create synthetic tenant A and B with school admin, teacher, finance, guardian, student and scoped custom roles; separate provider operator; varied campuses/years/relationships and plugin states. Test positive and negative access at API/RPC/database level, not UI only.

| Test | Expected result |
|---|---|
| A user reads/updates B record or changes tenant_id | Denied; no data, side effect or cross-tenant FK |
| Guardian guesses unrelated student's ID | Denied; own linked children work |
| Teacher uses another class/subject or invalid effective date | Denied; authorized assignment works |
| Student/teacher tries admin/finance/publish endpoint | Denied regardless of URL/menu/client claim |
| School admin attempts Super Admin or arbitrary role escalation | Denied; separate provider scope |
| Provider without approved support grant queries student records | Denied; valid grant limited and audited |
| Suspended tenant/revoked membership/stale permission/session | Access blocked per policy, including cache/device revocation |
| Anonymous custom-domain website fetches private table/report | Denied; only published safe projections |
| A user requests B file or tampers object key | No authorized signed URL; upload validation enforced |
| Disabled plugin via direct route/API/RPC/job | Blocked server-side; no hidden data access |
| Replay invalid/signed duplicate payment callback | Invalid rejected; duplicate causes no repeated receipt/credit |
| Push targeting with wrong tenant or logged-out device | No unauthorized delivery or record deep link |
| AI request with unauthorized context or secret | Rejected/redacted; no sensitive prompt logs or unapproved provider disclosure |

Also test anonymous/public grants, views/privileged functions, exports, aggregate isolation, RLS write checks, storage, job context, domain host/cache spoofing and plugin install privileges. No unresolved critical/high tenant leakage or authorization issues before production.

## 3. Critical business invariants

- Admission conversion occurs once; duplicate clicks/retries preserve one student/enrollment.
- Promotion, transfer, exit and academic-year rollover preserve old records and effective date visibility.
- Routine conflicts blocked; attendance bulk write is authorized, retry-safe and correction-audited.
- Marks validated; draft results private; published version stable when grading settings change; amendment approved/audited.
- Fees: full/partial/advance/waiver/refund, exact arithmetic, ledger/allocation reconciliation, receipt numbering and idempotent webhook. No irreversible mutation without policy.
- Payroll maker/approver, finalization immutable and correction entries; inventory stock ledger, library copy availability, hostel bed/transport capacity safe under concurrent allocation.
- Documents have valid templates/versions, access and revocation; restricted health data and approved minimum alerts.
- Reports reconcile to source records using exact same filters; tenant scope applies to charts, export and jobs.

## 4. Plugin and platform acceptance

Use reference plugin per pluginSDK.md. Publish reviewed artifact, activate deployed compatible feature in tenant A without redeployment, verify tenant B uninterrupted, concurrent activation idempotent and invalid config/entitlement/dependencies rejected. Disable blocks access and preserves records; re-enable restores legitimate access. Test dependency cycles, failed activation, migration compatibility, older Android build behavior, staged update/rollback, disabled background jobs and audit. Prove native features are not silently delivered to incompatible binaries.

## 5. Experience and localization

Test shared components across multiple modules and tenants, theme color changes, contrast/fallback, provider branding unaffected, Bangla/English switching and Tiro Bangla rendering in forms and printed outputs. Check small screens, touch targets, navigation, keyboard, loading/empty/error/retry states, large KPI numbers/charts with text equivalents, accessible labels. Validate multiple roles using same school app and centralized panel, no cross-tenant cached data. Test FCM token rotation, web subscription permission/denial/revocation, notification delivery failure, read state and secure deep links. Native iOS is excluded from current release; basic responsive iPhone browser behavior tested as practical.

## 6. Release checklist

- [ ] GitHub contains reviewed code, migration history, dependency lockfile and env template; no secrets or untracked required runtime state.
- [ ] Approved managed target verified, backup and migration compatibility/recovery plan validated, no destructive surprise.
- [ ] Functional tests, negative tenant tests, permission/entitlement tests and reference plugin contract tests passed with evidence.
- [ ] Actual Android smoke build/install and FCM; browser Web Push on supported targets; domain verification/SSL and public/private routing verified for released scope.
- [ ] Monitoring, error handling, retry, audit, backup/restore and support runbooks ready; no unresolved critical/high security defects.
- [ ] Pilot school performs daily workflow and approves relevant usability; known limitations and release notes recorded; provider/plan costs reviewed.
- [ ] Owner approves rollout, rollback/forward-fix strategy and customer-facing claims match actual tested features.

Every module's acceptance criteria should be linked to its HC/ENG identifier in MODULES.md. Record test command, environment, date, result and unresolved issue rather than marking planned work as completed.
