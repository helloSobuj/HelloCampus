# HelloCampus — System architecture

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Status:** agreed architecture direction; concrete paths, contracts and queue mechanism are proposed until implementation agents inspect the repository. No local Supabase, Lovable Cloud or Lovable AI Gateway.

## 1. Logical topology

```mermaid
flowchart TD
    M[hellocampus.com.bd marketing] --> C[Shared React codebase]
    S[hellocampus.com.bd/superadmin] --> C
    P[panel.hellocampus.com.bd school portals] --> C
    W[Verified school custom domains] --> H[Cloudflare host resolver and public site]
    H --> C
    A[Per-school Android app via Capacitor] --> C
    C --> AUTH[Managed Supabase Auth]
    C --> API[Supabase API / Edge Functions / RPC]
    AUTH --> API
    API --> DB[(Shared PostgreSQL with RLS)]
    API --> REG[Plugin registry and entitlements]
    REG --> DB
    API --> FILE[Authorized R2 file adapter]
    FILE --> R2[(Private Cloudflare R2)]
    DB --> OUT[Transactional outbox / jobs]
    OUT --> NOTIF[Notification engine]
    NOTIF --> FCM[FCM Android]
    NOTIF --> WP[Browser Web Push]
    NOTIF --> IN[In-app inbox]
    OUT --> INT[Approved integration adapters]
    API --> AI[OpenRouter server adapter]
```

Logical separation is not a claim of independent servers. Use a modular monolith, deploy cohesive frontend and backend components on their chosen platforms, and separate workloads only when evidence warrants. Keep GitHub the canonical code, migration and configuration source.

## 2. Domain routing and trust boundaries

| Host/path | Audience | Trust policy |
|---|---|---|
| `hellocampus.com.bd` | Marketing/registration | Public data only |
| `hellocampus.com.bd/superadmin` | Provider operators | Independent privileged role checks, MFA/step-up and audit |
| `panel.hellocampus.com.bd/login/{school-slug}` | School login | Slug resolves school branding only; membership verified after authentication |
| `panel.hellocampus.com.bd` | School role portals | Authenticated active membership, verified tenant scope and permission |
| Verified school custom host | Public school website | Host maps to tenant public projection only |
| Android shell | School role portals | Per-school build identity plus verified user/tenant membership |

Use Cloudflare Workers Static Assets for shared frontend, and host-aware routing for verified school websites through Cloudflare for SaaS/custom hostnames. Cloudflare DNS/SSL, domain ownership proof, allowed origins, unknown-host fail-closed and domain retirement checks must be implemented. Root hostname compatibility/redirect and current service limits need verification. Do not route unknown or spoofed `Host` headers to a default school's data. No cross-school public cache contamination: cache public content by normalized verified host/tenant, locale and publication version. Do not cache authenticated content in shared CDN. School custom-domain links to the central portal; auth cookies/tokens are not shared with arbitrary domains. Verify SPA fallback behavior and auth callback/deep link allowlists. Route separation alone is not security.

## 3. Proposed code organization

Adapt rather than overwrite existing repo. Keep dependency direction inward toward stable contracts.

```text
src/
  app/                 # route composition, provider setup, app shells
  core/                # auth, tenant, RBAC, entitlements, event/notification contracts
  shared/              # reusable UI primitives, hooks, forms, tables, charts, i18n
  platform/            # provider admin, tenant settings, domain/theme, plugin store
  modules/             # independently owned feature areas / registered plugins
  adapters/            # browser/client-safe adapters only
  integrations/        # generated Supabase types/client, no privileged keys
supabase/
  migrations/          # ordered, reviewed SQL and version-controlled history
  functions/           # server adapters, authorized endpoints, webhook handlers, jobs
  tests/               # authorization/data invariant tests against approved managed test scope
android/               # Capacitor platform, build config and signing references
scripts/               # lint/test/build, tenant configuration validation, publishing automation
assets/                # original brand assets
```

Shared UI: tokens, layout, navigational primitives, inputs, validation, form states, tables, KPI cards, charts, empty/loading/error states and accessibility components. Feature modules compose these; no duplicated CSS/theme systems. Theme tokens scoped to tenant, validated colors, contrast-safe derived states and fallback to default; Follow Design.md and the owner-approved visual reference. Google Fonts Tiro Bangla is required for Bangla. Use i18n resources, avoid hardcoded UI strings; PDF/print font handling must be validated separately.

## 4. Authentication and tenant context flow

1. Resolve verified host/slug/app configuration into candidate tenant and display brand.
2. Authenticate with Supabase Auth using allowed methods (exact login identifiers to be confirmed). Establish secure session.
3. Fetch active authorized memberships, roles and server-side entitlements. Select only permitted school/campus context; choose authorized default portal or role selector.
4. Every request applies identity, membership, scope, action permission and entitlement checks. RLS and server authorization are mandatory; client route/menu checks are UX only.
5. Tenant or role switching, logout, suspension and permission change invalidate private caches and device registrations where needed. Provider users use separate privileged context and never implicitly become school users.

See `SECURITY.md` and `DATABASE.md` for invariants.

## 5. Module boundaries and execution

Core owns tenants, identity/membership, permissions, entitlements, plugin registry, event/job contracts, files, notifications, audit and tenant branding/domain resolution. Business modules own their records and workflows. Cross-module reads and changes use documented contracts, approved RPC or versioned events, not ad hoc direct writes across tables. Essential academic/identity functions may be bundled modules protected from disable when depended upon. Feature flags and plugin entitlements are distinct from permission assignments.

Register plugin routes/navigation/widgets at build time through typed first-party manifests; lazy-load module bundles only when active. A verified installed code version can be activated tenant-by-tenant without redeploy. New code and global schema migrations need reviewed CI/CD, compatibility tests and controlled deployment; use additive migrations and feature flags. App changes that require native capabilities or bundled new code may need a new Android binary. Keep store activation honest about compatibility. See `PLUGIN.md` and `pluginSDK.md`.

## 6. Server data and integration patterns

- Supabase Data API for narrow RLS-protected CRUD, RPC for atomic bulk/financial/result operations, Edge Functions for external secrets, signed callbacks, notifications and file signing. Validate actual API grants as well as RLS. Do not route simple reads through needless server hops.
- Managed Supabase is the selected backend. Reuse the currently connected project; inspect before migrations. No local Supabase. Keep migration order and generated DB types reproducible in GitHub, and separate production from development using managed environments when approved.
- Transactional outbox: business transaction writes domain event in the same database transaction; workers consume using safe locking/lease, idempotency keys, bounded retries, failure visibility and dead-letter handling. Select concrete managed-compatible queue/scheduler after evaluation. No assumption that a browser or Edge Function continues running after response.
- File adapter: authorize upload intent, validate type/size, issue narrow short-lived presigned URL; quarantine/validate before final metadata status; authorize download anew. No credentials in client. Public website images require explicit public publication policy, separate from private school files.
- Payment adapter: signed callback verification, idempotent transaction records, provider status reconciliation; do not trust browser success redirect. Separate school collection from SaaS billing.
- OpenRouter adapter: server-side only, model allowlist, prompt/data minimization, tenant entitlement and usage budget, logging without secrets or personal payloads, timeouts and graceful fallback. AI must never be a required dependency for core workflows.
- SMS/email adapters: consent and delivery state, school balance/usage and billing, configurable provider. Commission basis TBD.

## 7. Android and browser push design

During initialization integrate Capacitor and build/test an Android shell where the local SDK permits with per-school config. One school app for all roles; distinct package/application ID, app name, icon, tenant ID/slug and native push configuration. Keep per-school signing keys and Firebase service credentials in secure release infrastructure; Git stores only templates/references. FCM project/topology and per-app setup to be finalized; never assume one package registration works for every branded app. Use central backend and native bridge; avoid unrestricted remote navigation. If app distribution or new code requires native binary updates, use approved signing/publishing flow and compatible versions. Validate current store policies and distribution costs before scaling branded apps.

Notification flow: approved event -> audience resolution under tenant rules -> durable notification/inbox -> channel job -> authorized device/subscription -> delivery status. Device registry scopes Android registration tokens and web subscriptions by user, tenant, app identity and device/origin. Web Push service worker at portal origin; permission requested in meaningful user context, safe subscription/unsubscribe and invalid endpoint cleanup. FCM Android; no native iOS build or APNs in current scope. In-app state uses scoped reads and selective Realtime only if needed. Deep link opens authorized record after login/membership recheck. Do not send children's grades, medical details or sensitive financial amounts on lock screens by default. Keep service worker caches free of private response bodies.

## 8. Portability and deployment

- GitHub source of truth; VS Code Codex is the primary implementation workspace; Codex Cloud and ChatGPT Work support bounded tasks. Commit source, ordered migrations, generated types, lockfiles, build instructions, test scripts, environment template and release notes. Do not rely on hidden editor state or Lovable-only APIs for production functionality.
- Configure Cloudflare build/deploy from GitHub with reproducible build command, environment injection and controlled domain routing. Store only browser-safe values in frontend variables (Supabase URL/publishable key). Privileged credentials are managed server secrets; never commit them.
- Use portable domain logic and interfaces around Auth, storage, AI, notifications and payment integrations. Postgres migrations remain primary; documented Supabase-specific dependencies are intentional. Migration to self-hosted Supabase later may require auth data, keys, functions, jobs, RLS, DNS and data transfer work; no guaranteed drop-in migration.
- CI checks: types, lint, tests, dependency/security review, frontend build, migration review and compatibility, Android smoke build where relevant. Deployment approval, staged rollout, logs and rollback. Additive schema first; rollback code without corrupting new records.
- Maintain explicit dependency versions. Verify latest provider documentation before implementing integrations; do not infer account configuration or pricing from this design.
