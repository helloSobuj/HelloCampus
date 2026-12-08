# HelloCampus — Master project context

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Status:** owner-confirmed direction + explicitly identified proposals. Read this before planning or coding.

## Product identity and mission

- Official brand: **HelloCampus**. Official domain: **hellocampus.com.bd**. Do not use HelloSchool or helloschool.com.bd.
- Market: Bangladesh; playgroup, kindergarten, primary, secondary, college, madrasa, coaching and other eligible institutions. Bangla medium, English medium, English Version and configurable programs.
- Product: centralized, cloud-based, multi-tenant school management SaaS with a shared codebase, a shared PostgreSQL database, independently branded schools, and modular feature delivery.
- Core objectives: affordability, low initial and recurring costs, performance, strict security, accessible family communication, maintainability, portability and growth without unnecessary architecture complexity. Zero-cost infrastructure is a goal for early development, not a promise for commercial production.
- Original SVG: `assets/HelloCampus.svg`; brand colors are `#0A0B28` and `#0448EF`. HelloCampus branding is distinct from each school's configurable branding.

## Confirmed technology decisions

| Layer | Decision |
|---|---|
| Main development tool | ChatGPT lead engineer/PM; VS Code Codex primary implementation; Codex Cloud and ChatGPT Work for bounded supporting tasks |
| Code/source of truth | GitHub; cloneable to other coding agents, with source and migrations owned by the project |
| Frontend | React + TypeScript |
| Native wrapper | Ionic Capacitor integrated from Day 0; Android first |
| Hosting | Cloudflare Workers Static Assets |
| DNS/custom domains | Cloudflare DNS, Cloudflare for SaaS custom hostname architecture; validate domain verification, SSL and current plan conditions |
| Backend | Owner's existing managed Supabase project, integration deferred until frontend approval |
| Database | Shared PostgreSQL with tenant isolation |
| Auth | Supabase Auth |
| Backend logic | Supabase Edge Functions and PostgreSQL RPC/transactions as appropriate |
| Files | Private Cloudflare R2 for media, documents and attachments; authorized short-lived URLs |
| Client data | TanStack Query |
| Security | RLS + RBAC; verified tenant membership and permissions |
| AI | OpenRouter API via server-side provider adapter, never Lovable AI Gateway |
| Native push | Android FCM + Capacitor Push; browser Web Push + service worker; in-app notifications |
| Deferred | Native iOS app and native iOS push; future integrations where marked |
| Future backend option | Self-hosted Supabase only if justified; no local Supabase in current workflow |

Do not enable or migrate to Lovable Cloud, Lovable AI Gateway, or a Lovable-managed backend. No proprietary Lovable runtime dependency is permitted as a requirement of the delivered product. Normal React dependencies and Lovable-generated code in GitHub are fine. Managed Supabase is an intentional provider dependency, mitigated by portable Postgres schema, documented adapters and migration planning; not literally zero vendor dependence.

## Domain topology

- `hellocampus.com.bd`: public marketing, pricing, registration and provider-facing Super Admin under `/superadmin`.
- `panel.hellocampus.com.bd`: one common school portal for every school and role. Proposed entry point `/login/{school-slug}` resolves branding and tenant context, not authority. Authenticated routes must maintain explicit verified tenant context.
- School-owned custom domain (e.g. `dhakamodelschool.com`): public school website only, including safe public admission and notices; the login link points to the central panel. Examples are illustrative, not registered domains.
- Every school has its own Admin account/authorized admin users; HelloCampus has separate privileged Super Admin accounts. Do not place school dashboards on school custom domains. Separate Super Admin route, privileged access controls and step-up authentication, not a separate subdomain.
- Every school has its own branded Android app (name, icon, package ID, tenant config), one app for all roles. The shared React/Capacitor source is reused; no independent code forks and no teacher/student/admin app split.

## Role and experience model

Users sign in once in the context of a verified school. Redirect to their authorized portal by assigned role; if multiple roles are authorized, provide a controlled role/context switch rather than treating client-selected role as proof. A guardian can access multiple linked children. Staff or users can have multiple permitted school/campus memberships; tenant switching must invalidate private caches and recheck authority. School Admin manages the school, not the SaaS provider. Super Admin manages tenants, plans, plugin releases, support and operational monitoring with least privilege and logged access.

Mobile UX is native-first: touch-friendly navigation, safe areas, keyboard behavior, back handling, device notification permissions, accessible feedback and low-bandwidth operation. Desktop UX is a clean minimal enterprise dashboard: big numbers, useful charts, icons, clear tables and concise text, with accessible labels. Design.md and owner-approved visual reference govern the design. Component reuse is high priority; no duplicate ad hoc screens or copied theme styles. Each school Admin can change tenant theme colors and branding using validated theme tokens, with safe contrast/fallback. Bangla font: **Tiro Bangla from Google Fonts**; support Bangla/English switching and Bangla content in the UI and generated documents. English typography and visual components follow Design.md, subject to owner approval. Platform brand remains unchanged.

## Product scope

The original catalogue contains 29 feature areas grouped into seven functional groups, detailed in `MODULES.md`. Preserve all, including less visible items (health, documents, events, payroll, public website, Bangladesh localization, API and platform admin). Student/staff lifecycle, role portals and plugin registry are explicit foundational requirements even where not separate original cards. Additional platform capabilities: plugin store, event delivery, native push, private file service, tenant domain/theme engine, subscription entitlements and build/release automation.

## Plugin-first direction

Build as a modular monolith with a shared core, typed plugin contracts, registry, tenant activation, dependency resolution and internal event delivery. Super Admin publishes approved plugin versions in a store; school Admin installs/activates entitled plugins without downtime or code changes for that school. Essential modules may be bundled and protected from disable. New executable code requires controlled central build/deployment and possibly a native app update. Do not allow arbitrary code uploaded to execute inside production. The SDK draft is in `pluginSDK.md`; The implementation agent must complete it based on the actual repo, test it with a reference module, and maintain it as a compatibility contract.

## Budget and commercial direction

| Item | Planned basis |
|---|---|
| 2027 target | 30 schools by year end |
| Development | Maximum $100 target, using existing tools and free resources where practical |
| Payment gateway | BDT 15,000 budget |
| Marketing/sales | BDT 100,000 budget, including small marketing team and local freelancers |
| Technical team and support | Owner/team provides initially, no incremental paid budget assumed |
| SMS | School pays separately; 20% commission (confirm whether markup or margin before billing implementation) |
| Infrastructure | Free during early development where possible, usage-based production upgrades |
| Packages | Free / Basic / Professional / Enterprise, with configurable entitlements; limits/prices TBD |
| Subscription model | Earlier working projection BDT 5 per student per month; not a finalized pricing commitment |

At an illustrative 500 students/school and BDT 5/student/month, 30 schools represent 15,000 students, BDT 75,000 month-end subscription run rate and BDT 900,000 annualized run rate, excluding SMS and plugin income. Actual 2027 revenue depends on onboarding dates and paid adoption. No guaranteed profit or verified annual infrastructure cost. Domain renewals, app publishing, backups, gateway transaction fees, AI usage and ongoing support may add costs. Validate current provider pricing before committing.

## Development workflow

ChatGPT leads architecture, task assignment and review; the owner coordinates VS Code Codex, Codex Cloud and ChatGPT Work. GitHub is the source of truth. Use existing managed Supabase integration, no local Supabase. Keep migrations, schema, code, tests, configuration templates, and operational instructions version-controlled. Secrets belong in managed secret storage. Do not run unapproved destructive or production migrations. If only one managed project exists, treat it as development with synthetic data until a separate managed production environment and release process are approved. Never pretend the current project is isolated production plus development if it is not.

ROADMAP.md defines the approved dashboard-first frontend sequence. MODULES.md retains all requirements; detailed slices are assigned by the lead engineer and reviewed by the owner.

## Open decisions (do not invent)

- Exact phases, sprint duration and release dates; first pilot school and acceptance scope.
- Plan prices and quotas, commercial plugin packaging, SMS markup calculation, selected SMS/payment providers, tax/refund rules.
- Managed production separation, database compute and backup policy with recovery targets; production budget.
- School-owned domain registration/renewal responsibility, root hostname support and custom domain verification.
- Android publishing/distribution strategy, signing custody, Play Store policy suitability and per-school FCM configuration. iOS native and native push remain future; basic responsive web access on iPhone is supported, PWA install is optional if validated.
- OpenRouter model choices, spend limits, data-sharing terms and allowed AI use cases; no sensitive data disclosure by default.
- Exact plugin API/manifest/SDK implementation, event queue mechanism, and reference tests.
- Final ERD, role-to-action matrix, UI design system, provider retention obligations and performance SLOs.
