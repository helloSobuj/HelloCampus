# HelloCampus Plugin SDK — Draft v0.1

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

> **DRAFT — not an implemented API.** The implementation agent must complete this exact file against the actual repository and managed Supabase schema, replace illustrative interfaces with real ones, and validate a reference plugin before calling it v1.0. The rules in PLUGIN.md and SECURITY.md are mandatory even if implementation names change.

## 1. Compatibility and authorship

First-party reviewed plugins only for the initial system. Plugins are built with the project codebase and released through the controlled GitHub deployment process. Super Admin publishes a verified package/release record in the store; school Admin activates an already-deployed compatible module without redeployment. Arbitrary uploaded executable JS/SQL, third-party runtime code execution, dynamic native installation and per-school schema migrations are prohibited. Future third-party SDK/sandbox requires a separate architecture/security decision.

Use stable namespaced IDs, semantic versioning, immutable published versions and an explicit SDK/API compatibility range. Treat breaking contract changes as a new major version. Declare dependency ranges, supported platforms and minimum client build where needed. One centrally deployed version is the initial recommended approach; do not claim simultaneous per-tenant executable versions unless the implementation supports them safely.

## 2. Proposed plugin layout

```text
src/modules/<plugin-id>/
  manifest.ts          # metadata, compatibility, capabilities
  index.ts             # register via SDK; no hidden initialization effects
  routes.ts            # lazy route contributions
  components/          # compose shared UI components
  hooks/               # tenant-scoped data hooks
  services/            # approved domain API calls
  events.ts            # typed event contracts/subscriptions
  locales/             # en, bn translation keys
  tests/               # unit and contract tests
supabase/migrations/   # globally ordered, reviewed schema changes
supabase/functions/    # authorized server endpoints/workers when needed
```

Adapt paths to existing conventions. Plugins must not import private internals of other modules or invent duplicate UI primitives, Supabase clients, auth contexts or theme providers. Use portable TypeScript contracts and reusable UI primitives owned by the platform.

## 3. Illustrative manifest and registration contract

The following is a design example, not an actual export or copy-paste-ready implementation. The implementation agent must resolve exact TypeScript types, runtime validation, permission keys and paths.

```ts
interface PluginManifest {
  id: string;                       // e.g. "library"
  version: string;                  // semver
  sdkVersionRange: string;
  titleKey: string;
  descriptionKey: string;
  category: string;
  entitlementKey: string;
  platforms: Array<"web" | "android">;
  minAndroidBuild?: number;
  dependencies: Array<{ id: string; versionRange: string }>;
  permissions: Array<{ key: string; descriptionKey: string }>;
  configSchemaVersion: number;
  eventContracts: Array<{ name: string; version: number }>;
}

// Illustrative registrations (client metadata, not authority):
const manifest: PluginManifest = {
  id: "library", version: "1.0.0", sdkVersionRange: "^1.0.0",
  titleKey: "library.title", descriptionKey: "library.description",
  category: "operations", entitlementKey: "module.library",
  platforms: ["web", "android"], dependencies: [],
  permissions: [
    { key: "library.books.read", descriptionKey: "library.permissions.read" },
    { key: "library.loans.manage", descriptionKey: "library.permissions.manage" }
  ], configSchemaVersion: 1,
  eventContracts: [{ name: "library.loan.overdue", version: 1 }]
};
```

The real library module will also depend on approved core identity/student/staff contracts. Dependencies on mandatory core services should be represented by the final SDK, not mistaken for missing optional plugins. Add a validated configuration schema (no secret values in client), route/menu/widget contribution metadata, release notes, migration compatibility and artifact provenance. Separate trusted deployed registry from public catalogue descriptions and from tenant activation records. The browser manifest is never used as the source of authorization.

## 4. Required SDK surfaces (proposed, names TBD)

| Surface | Required contract |
|---|---|
| Context | Verified tenant/user/membership/campus/year context for UI; server derives authority independently |
| Authorization | Permission, scope and entitlement guard for every backend operation and route |
| Registry | Validated static registration, compatible version/dependency graph, enabled-state resolution |
| UI contributions | Lazy routes, menus, dashboard cards, settings sections; translation keys, icons, declared guards |
| Shared UI | Reuse theme tokens, app shell, dialogs, data tables, forms, validation, accessibility, loading/error/empty states |
| Data access | Scoped typed API/RPC and query keys; selective pagination, invalidation, transactions |
| Events | Versioned domain event payloads, correlation IDs, trusted tenant/actor, idempotent delivery |
| Notifications | Approved recipient resolver + templates/channel preferences; no direct FCM secrets or arbitrary recipients |
| Storage | Authorize upload/download via core private R2 service; ownership and classification metadata |
| Audit | Structured events for privileged actions and lifecycle; redact secrets and protected data |
| Settings | Runtime schema validation and safe defaults; tenant-specific config version, server-secret references |
| Jobs | Scoped durable background jobs with retry, dedup, timeout, status and disable behavior |
| Public extensions | Explicit safe publication contract only; no private table access from school websites |

## 5. Server-side contract and lifecycle

Every handler derives authenticated identity and active tenant membership; verifies role, scope, plugin enabled state and plan entitlement; validates input; enforces tenant constraints through RLS/authorized server checks; executes bounded transactions; logs high-risk actions and emits events only on committed success. Never trust client module flags. Jobs and callbacks recheck scope and state before side effects. Server credentials are never exported by the SDK to clients.

Suggested activation operation: `activatePlugin(tenant, pluginId, config, idempotencyKey)` as a protected server operation, not a client-granted privilege. Verify school Admin authority, compatible deployment and client version, dependency DAG, entitlement, configuration and limits. Resolve dependencies with explicit approval of any paid/extra capability; reject cycles/conflicts; atomically persist enabled state and audit. If preparation is asynchronous, show pending and expose feature only when successful. Concurrent attempts converge; errors preserve previous state. No per-tenant DDL. Deactivation checks dependents, stops new work, safely drains/cancels jobs, disables access and preserves data. Re-enable validates configuration and schema. Core modules cannot be disabled.

## 6. Events and data ownership

Proposed envelope: `eventId`, `eventType`, `schemaVersion`, `tenantId`, `actorRef`, `resourceRef`, `occurredAt`, `correlationId`, `payload`. IDs and tenant are assigned/verified by trusted server. Payload contains only necessary fields, avoids child/health/financial details unless essential and approved. Store durable outbox with business commit; consumer deduplicates event ID + consumer, validates version, scopes query, retries safely, records result. Unknown versions fail safely. Do not use UI-only event emitters for durable business operations. A plugin owns its tables; cross-module changes go through public contract, not arbitrary direct table updates. Shared records such as students, classes, enrollments, fees and notification recipients are owned by their respective core/business modules.

## 7. Database migrations and version compatibility

Plugin schema changes are reviewed, centrally ordered, GitHub-owned SQL with tenant FKs, RLS, API grants, indexes and tests. Use additive changes for backwards compatibility; no destructive uninstall. Document version/feature flag rollout and rollback/forward-fix path. Published code can be activated per school without global deploy, but new code or native capabilities require central deployment/app updates. Verify actual web and Android build compatibility before enabling. Store state reflects real compatibility, not just a declared manifest.

## 8. Reference plugin acceptance test

The implementation agent should build one small reference plugin (select a bounded real feature or harmless sample with owner approval). Provide reproducible instructions to register, deploy to the approved managed development environment, publish, activate for tenant A, leave disabled for tenant B, verify routes/permissions/widgets, emit a sample event, exercise settings, deactivate and reactivate with retained data. Confirm direct API attempts by tenant B and unauthorized A user fail, dependency/cycle/entitlement checks work, concurrency/retry do not duplicate actions, and old compatible clients remain functional. Include automated tests and documented migration/rollback. Use synthetic tenants only.

## 9. Required completion checklist for implementation agents

- [ ] Inspect existing GitHub code, package dependencies, managed Supabase schema and current authorization design; document actual paths and constraints.
- [ ] Finalize `PluginManifest`, registration, route/menu/widget/settings hooks and actual TypeScript exports with compile-tested examples.
- [ ] Define SDK versioning, supported platform/build metadata, permissions and entitlement evaluation, dependency resolver and lifecycle state machine.
- [ ] Specify actual server endpoints, RLS/grants, transaction and event/job mechanisms, failure/retry behavior and migration conventions.
- [ ] Define approved package submission and Super Admin publishing process, manifest validation, artifact provenance, release checks and rollback.
- [ ] Document shared component/theme/i18n rules, plugin development workflow, test commands, storage/notification/audit usage and security restrictions.
- [ ] Deliver and test the reference plugin with two synthetic tenants and web/Android compatibility as applicable; record evidence and known limitations.
- [ ] Replace all placeholder API names and draft examples with verified implementation references; keep this file in GitHub and mark v1.0 only after owner review and passing contract tests.

No phase numbers are assigned by this SDK draft. Do not build a general-purpose runtime marketplace or change providers without owner approval.
