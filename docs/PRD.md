# HelloCampus — Product Requirements Document

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Baseline:** v1.0 · Full product scope, not release-phase assignment. See `context.md` for confirmed decisions and `MODULES.md` for the exhaustive catalogue.

## 1. Product outcome

Provide one connected operating platform for Bangladesh schools. Schools configure identity, academic structures, staff, family relationships, finances, communications and optional operational services without needing their own backend. Parents and students see appropriate information quickly. Providers operate onboarding, subscriptions, feature entitlement, plugin distribution and support from a centralized Super Admin.

### Success indicators (proposed definitions; targets TBD unless stated)

| Metric | Definition |
|---|---|
| Schools onboarded | Active tenant with completed onboarding, excluding demo/test tenants; 2027 year-end target 30 |
| Activation | School completes a representative daily workflow with real authorized users |
| Reliability | Successful critical transactions and notification processing with visible failure/retry state |
| Trust | No cross-tenant access; documented auditable financial and result changes |
| Adoption | Active schools/users using core modules within a defined reporting period |
| Efficiency | Attendance, fee collection, notice and result workflows complete without unnecessary duplicate steps |
| Sustainability | Per-tenant operating cost, retention, recurring revenue and support burden tracked |

## 2. Personas and access

| Persona | Product responsibility |
|---|---|
| Provider Super Admin | Tenant lifecycle, plans, plugin catalogue, usage, platform reports, support and governance |
| School Owner/Principal | Institutional oversight, approvals, leadership reporting |
| School Admin | School identity/theme/domain, users/roles, academics, student records, plugin activation, configuration |
| Teacher/Class Teacher | Assigned class/subject, attendance, homework, routine, marks, family communication |
| Finance Officer | Invoices, collections, receipts, reconciliation, income/expenses, permitted finance reporting |
| Admissions Officer | Applications, assessments, approval, student conversion |
| Guardian | Linked children only, fees, attendance, homework, routine, notices, results, messages and leave |
| Student | Own academic information, permitted submissions, notices and records |
| Operational staff | Assigned HR, library, transport, hostel, medical or inventory functions |

Support multi-role membership, scoped custom roles, staff exit/student transfer history and permission changes. A school can have one or more authorized administrators. Never allow a school user to become a provider operator through tenant role assignment. See `SECURITY.md`.

## 3. Channels and brand

- Public SaaS site on `hellocampus.com.bd`; Super Admin on `/superadmin`; all role dashboards on `panel.hellocampus.com.bd`.
- Each school has its own custom-domain public website. Publish approved pages/media only. A login link routes to the branded login on the central panel. Domain verification and SSL must succeed before activation.
- Day 0 React + Ionic Capacitor integration, Android-first. A school has one branded Android app for all roles. Native iOS app/APNs are deferred. Mobile web must remain usable on iPhone; optional basic PWA install does not imply native iOS feature support.
- Design native Android push, browser Web Push and in-app notification interfaces from Day 0; implement live delivery after frontend approval. SMS/email integration and future channels plug into the same notification engine. Delivery permissions and failure handling must be explicit.
- Native-first mobile experience; desktop uses minimal enterprise layout, high-value charts, icons, large metrics and concise language. Provide responsive and accessible forms, tables and visualizations. Reusable components are mandatory; Follow the supplied `Design.md` and owner-approved dashboard reference.
- Tenant-level logo/name/theme colors and school identity; school Admin controls permitted branding, with contrast validation, preview/reset and safe fallback. Do not alter HelloCampus provider branding. Bangla font Tiro Bangla (Google Fonts); Bangla/English switching, locale-aware dates, currency and input.

## 4. End-to-end workflow requirements

1. **Onboard tenant:** Super Admin or approved registration flow creates tenant, establishes school Admin, creates initial settings/entitlements, sets up school identity, academic session, and optional custom domain. Duplicate slugs/domains are rejected. Only verified domains route to public tenant content.
2. **Configure school:** Admin creates year/session, classes, sections, groups, subjects, shifts, teacher assignments, student/staff profiles and guardian links. Permissions reflect active membership, campus, enrollment and effective dates. Historical records remain intact on promotion or transfer.
3. **Admission:** Publish configured application; review documents, tests/viva, merit/waiting lists, approval and fee collection. Convert approved application to student/enrollment atomically with idempotency and audit history.
4. **Daily teaching:** Authorized teacher sees routine, marks attendance in bulk, distributes and reviews homework, records marks, communicates with assigned families. Corrections require authorization and preserve previous values and reason.
5. **Results:** Configure assessment and grading versions, bulk import marks, validate, calculate, review, approve/publish. Published result snapshots do not change from later settings edits. Parents/students see only permitted published results.
6. **Finance:** Define fee heads and schedules, generate invoices, accept manual or gateway payments, reconcile signed provider events, issue receipts, track due/partial/advance payments, waiver, refunds, and approved income/expense entries. No duplicate payments, unauthorized adjustments or mutable historical ledger balances.
7. **Family experience:** Guardian selects linked child; sees attendance, fees, routine, results, homework, events and notices; submits leave and communicates according to role. Notifications are targeted, permission-aware and deep link to authorized screens.
8. **Operational services:** Library, transport, hostel, health, HR/payroll, inventory and document/credential workflows share common school references; disabled modules hide features and reject access server-side without deleting records.
9. **Plugin store:** Super Admin publishes validated version; School Admin sees compatible entitled plugins, activates with dependency checks and safe configuration; no redeploy for activation of an already-deployed plugin. Failed activation leaves prior working state. Disable/re-enable preserves data; core cannot be disabled.
10. **Public website:** Admin edits/publishes approved pages, admission windows, notices, calendar and gallery. Private records never leak via public API, caches, search, uploads or result pages.
11. **Provider operations:** Super Admin tracks tenant status, module use, billing, usage, tickets and system health. Support access is justified, time-limited and audited; no blanket unrestricted tenant access in the client.

## 5. Functional scope and packaging

All 29 product areas plus enabling services are mandatory to retain in the backlog. See `MODULES.md` for detailed requirements. Product scope is not the same as MVP scope. The owner-approved roadmap fixes stage order; detailed feature slices remain subject to review. Plan structures Free, Basic, Professional and Enterprise are configurable, with centrally enforced student/user/storage/branch/module limits. No plan amounts, quotas or plugin prices are finalized. Keep entitlement evaluation separate from role permissions.

Bangladesh-specific capabilities: Bangla and English, local school structures and academic calendar, configurable SSC/HSC-compatible grading, NID/birth registration and EIIN/MPO/board reference fields, local cash/bank/bKash/Nagad/Rocket payment workflows, low-bandwidth operation. Treat official integrations as future until approved interfaces exist; no automatic compliance claim.

## 6. AI requirements

Use OpenRouter only through server-side adapter. AI school assistant, report/message drafting, homework/question generation, Bangla-English translation, and support-oriented performance insights are product scope. AI access must be role-scoped, reviewed by humans and clearly labeled; no autonomous grade publication, disciplinary decision, financial action or sensitive message. Do not send unapproved child, guardian, financial or medical identifiers to model providers. Use minimal/redacted context, approved models/provider policies, tenant entitlements, budgets, rate limits, usage monitoring, and opt-out/disable. AI failure must not block routine operations.

## 7. Quality and nonfunctional requirements

- Shared Postgres with strict isolation; all database, API, R2, notifications, reports and job paths enforce tenant and role constraints. See `SECURITY.md` and `DATABASE.md`.
- Data integrity: effective dates, school/campus/year references, versioned grade/document templates, transactional finance and audit history. Use stable identifiers, constraints, idempotency and safe correction workflows.
- Performance: selective fetching, pagination, reusable caches, lazy-loaded modules, async jobs, sensible indexes and aggregation. Measure actual performance; proposed thresholds in `OPTIMIZATION.md`.
- Reliability: retries, deduplication, failure visibility, backup/restore drills, service degradation and rollback plan. Avoid lock-in through GitHub-owned code, migrations, open standards and provider adapters.
- Accessibility: keyboard, labels, screen reader status, contrast, chart text equivalents, Bangla rendering, touch targets and clear error states.
- Privacy: minimize student/guardian identity data and health records, retain according to policy, restrict access, secure export/deletion/archive; no unauthorized secondary use.

## 8. Definition of done for every released capability

Document user story, authorized actors, entities, tenant scope, permissions, entitlement, validation, happy and failure states, events, notifications, audit and reports. Reuse shared components and localized strings. Verify desktop, mobile web and Android as applicable. Include versioned migration, automated security and functional tests, acceptance evidence, operational support instructions and known limitations. Feature marketing must distinguish available, planned and future. A pilot must validate real workflow before broad commercial release.
