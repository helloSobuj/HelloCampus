# HelloCampus — Plugin platform and store requirements

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

## 1. Model

Define modular boundaries from Day 0; create mock registry UI in the frontend stage and implement the trusted registry only after frontend approval. Permanent core owns identity, tenant membership, authorization, entitlements, plugin registry, shared shell, notifications, events/jobs, file access and audit. Business modules can be bundled by default or offered separately. The core must not be disabled by schools. A required module with active dependents cannot be removed without a controlled dependency resolution. See MODULES.md for business areas and pluginSDK.md for the proposed author contract.

There are two distinct operations:

- **Publishing a new executable version**: Super Admin uploads/submits a versioned plugin package or release record to a controlled pipeline. Validate manifest, review source and migrations, build and test, deploy compatible code centrally, then publish catalogue entry. Never execute arbitrary uploaded ZIP/JS/SQL in production. Exact package submission UI and CI mechanics are to be finalized. An approved first-party release may be submitted via GitHub rather than raw executable upload; keep the Super Admin publishing workflow.
- **Activating a released plugin for a school**: School Admin selects compatible entitled plugin from store, confirms dependencies and required configuration, and activates tenant state with no central redeployment or intentional service interruption. Native binary capability or missing bundled code may require updated Android build; show compatibility and block unsupported activation rather than promise impossible hot loading.

## 2. Registry and commercial model

Global `plugins`, immutable `plugin_versions`, `plugin_dependencies` plus tenant `tenant_plugins`, `plugin_settings`, `plugin_lifecycle_logs`; physical names to finalize in DATABASE.md. Each plugin has stable ID, name/description, category, owner, version, compatibility, required permissions, dependency ranges, supported platforms, config schema, entitlement key, release notes, icon and status. Store filters by compatible/available/installed/disabled/update; paid/free/bundled and plan pricing configurable; prices and limits TBD. Separate eligibility (plan/contract), enabled state, and actor permission. Subscription/usage changes require backend enforcement and policy for grace/downgrade. No hidden side effects on payment or tenant records.

## 3. Lifecycle

| Stage | Requirements |
|---|---|
| Draft/submitted | Super Admin records manifest and approved code reference; no production execution |
| Validation | Identity/version, dependency DAG, compatibility, permissions, security, migration and test review |
| Deployed | Controlled global code/schema release, compatible existing clients, smoke tests and rollback plan |
| Published | Visible in catalogue; version immutable; owner-approved packaging |
| Activation | Authenticate school Admin, entitlement/limits, dependency resolution, compatibility, config validation; transactional enable and audit |
| Enabled | Routes/menu/widgets and authorized backend operations available; event/job handlers scoped |
| Disable | Check dependents, stop new jobs, safely drain/cancel, revoke hooks/permissions as needed, hide UI; preserve business records |
| Re-enable | Validate current schema/entitlements and existing configuration; preserve prior data |
| Update/rollback | Version compatibility, migration readiness, staged rollout; code fallback or forward fix without destructive data loss |
| Retire | Block new installs, notify affected tenants, support migration/export and retention; no silent data deletion |

Use concurrency control and idempotency for activation; a failed step retains previous working state or explicit recoverable status. No per-tenant DDL. Global migrations are versioned in GitHub and deployed once, not uploaded to and executed for each school. Data access for disabled modules is denied by default; define explicit authorized export/retention paths. A tenant cannot modify registry or other tenants' settings. Background jobs recheck active tenant/module authorization before side effects; core audit and necessary billing/recovery remain available under approved rules.

## 4. Module integration contract

Each plugin owns its feature logic, tables, tests and UI composition; it consumes shared contracts (auth/context, capabilities, events, notifications, storage, audit, i18n/theme, approved API/RPC). Do not directly mutate another plugin's private tables. Define dependency direction and versioned event payloads, prevent cycles, avoid arbitrary side effects and keep modules independently testable. Core controls navigation and route guards, and server guards independently enforce access. Shared UI components and localization are mandatory; plugins inherit school theme without overriding provider/global CSS. Android and web compatibility must be declared; plugin store does not remotely install unreviewed native code.

## 5. Acceptance criteria

- Two tenants using different enabled plugins share the same code and database without cross-tenant access or unintended UI visibility.
- Activate a deployed compatible reference plugin in tenant A without redeploy or interruption to tenant B; concurrent activation is idempotent; invalid config and missing dependency fail safely.
- Disabled plugin cannot be reached by direct URL, API, RPC or new job; dependent module behavior is defined; reactivation preserves records.
- Failed publish/activation and upgrade/rollback retain data and produce visible audit/diagnostics; no arbitrary code execution.
- Permissions, plan entitlements, mobile compatibility, public/store visibility and event delivery tested; release instructions are documented.

**Required next action:** The implementation agent must complete `pluginSDK.md` against actual code and managed schema, implement a minimal reference plugin, prove these acceptance cases, and keep the SDK versioned. Do not declare a plugin system production-ready based on this document alone.
