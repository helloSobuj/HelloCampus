# HelloCampus — Database design specification

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Status: proposed logical ERD and invariants, not executable SQL.** The implementation agent must inspect the existing managed Supabase project and migrations before choosing physical names, creating tables, or altering data. Do not use local Supabase. Do not drop/recreate an existing schema or apply destructive migrations without explicit owner approval.

## 1. Principles

One shared PostgreSQL database. Global records (provider catalogue, global configuration and provider identities) are explicitly distinct from tenant-owned records. Every tenant-owned row has a non-null `tenant_id` derived from validated context; not an arbitrary client-supplied authority. Campus/year IDs appear where meaningful, not on unrelated global or identity rows. Use UUIDs or consistent stable keys, timezone-aware timestamps, explicit business dates, typed status, foreign keys, constraints and audit trails. Use BDT with exact numeric or integer minor-unit monetary representation, never floating-point accounting. Preserve historical records; deletion, archival and anonymization follow approved retention policy.

## 2. Proposed core ERD

```mermaid
erDiagram
    TENANTS ||--o{ CAMPUSES : contains
    TENANTS ||--o{ MEMBERSHIPS : authorizes
    AUTH_USERS ||--o{ MEMBERSHIPS : joins
    MEMBERSHIPS ||--o{ MEMBERSHIP_ROLES : has
    ROLES ||--o{ MEMBERSHIP_ROLES : assigned
    ROLES ||--o{ ROLE_PERMISSIONS : grants
    PERMISSIONS ||--o{ ROLE_PERMISSIONS : defines
    TENANTS ||--o{ ACADEMIC_YEARS : configures
    TENANTS ||--o{ STUDENTS : maintains
    TENANTS ||--o{ STAFF : employs
    TENANTS ||--o{ GUARDIANS : maintains
    GUARDIANS ||--o{ GUARDIAN_STUDENT_LINKS : links
    STUDENTS ||--o{ GUARDIAN_STUDENT_LINKS : linked
    STUDENTS ||--o{ ENROLLMENTS : history
    ACADEMIC_YEARS ||--o{ ENROLLMENTS : records
    CAMPUSES ||--o{ ENROLLMENTS : scopes
    CLASSES ||--o{ SECTIONS : groups
    SECTIONS ||--o{ ENROLLMENTS : assigns
    TENANTS ||--o{ TENANT_PLUGINS : activates
    PLUGINS ||--o{ PLUGIN_VERSIONS : releases
    PLUGIN_VERSIONS ||--o{ TENANT_PLUGINS : compatible_release
    TENANTS ||--o{ SUBSCRIPTIONS : bills
    PLANS ||--o{ SUBSCRIPTIONS : grants
    TENANTS ||--o{ TENANT_DOMAINS : verifies
```

`AUTH_USERS` means Supabase Auth's identity store, not a new password table. Logical student/staff/guardian records may have no auth account or link through a tenant-scoped profile/membership; do not force a student account. Multi-role assignments must not inadvertently create the Cartesian product of role and scope; bind scopes to the actual authorized grant.

## 3. Proposed core entity inventory

| Entity/table group | Important fields and relationships |
|---|---|
| `tenants` | id, unique slug, status, institution type, name, medium, contacts; tenant activation/suspension |
| `tenant_settings`, `tenant_branding`, `tenant_domains` | tenant FK, locale/time zone, logo metadata, validated theme, normalized unique verified hostname, verification/SSL status |
| `campuses` | tenant, code, identity, status; tenant-local uniqueness |
| `profiles`, `tenant_memberships` | auth user FK, tenant, status/effective dates; public-safe profile separate from confidential person data; unique active relationship by business rules |
| `roles`, `permissions`, `membership_roles`, `role_permissions`, scope grants | system permission catalogue, tenant-scoped role definitions/assignments, campus/class/subject scope; immutable provider role namespace |
| `provider_admins`, `support_access_grants` | independent privileged authorization, approved time-bounded tenant support grant, audit; not assignable by school |
| `students`, `staff`, `guardians`, `guardian_student_links` | tenant-scoped stable person records, optional account membership, active history, verified family relation, relationship permissions |
| `academic_years`, `sessions`, `classes`, `sections`, `groups`, `shifts`, `subjects`, `rooms`, `periods` | reusable tenant reference entities; scoped campus/session relationships |
| `enrollments`, `teaching_assignments`, `staff_campus_assignments` | tenant, year/campus, student/staff, class/section/subject, start/end, status; historical snapshots |
| `plans`, `plan_entitlements`, `subscriptions`, `subscription_invoices`, `subscription_payments`, `usage_counters` | global versioned plan definitions, tenant billing/status, limits and usage; separate from school fee ledger |
| `plugins`, `plugin_versions`, `plugin_dependencies` | global immutable released artifacts/manifest, version/API compatibility, publication status and dependency edges |
| `tenant_plugins`, `plugin_settings`, `plugin_lifecycle_logs` | tenant/plugin unique state, compatible version reference, config schema/version, enable/disable/rollback audit; no per-tenant DDL |
| `file_objects` | tenant, owner record/type, object key, MIME/size/checksum, status, classification and lifecycle; no public permanent private URL |
| `audit_events`, `outbox_events`, `jobs` | actor/tenant/correlation, type/version, redacted payload, target/time/status, idempotency and retry/lease fields |
| `notifications`, `notification_recipients`, `device_registrations`, `notification_preferences`, `delivery_attempts` | tenant, recipient membership, channel, app/origin/device, token or endpoint protected server-side, event, read/expiry, delivery state |
| `integration_connections`, `webhook_events` | tenant/provider/config refs, signed event ID, verification and dedup status; secrets separately stored |

## 4. Business module data map

Names are proposed; scope and relationships are mandatory. Implement incrementally when planned, not all empty tables upfront.

| Module | Main logical entities | Relationship/invariant |
|---|---|---|
| Admission | applications, application_status_history, assessments, merit_lists, document links | Applicant -> approved student/enrollment exactly once; fee and document references |
| Academic | curricula, syllabi, teaching assignments, promotion/transfer records, grading schemes/versions | Effective-dated enrollment and reference ownership; no overwrite of prior year |
| Routine | schedules, routine_slots, substitutes | Teacher/room/class collision prevention on publish/change |
| Attendance | attendance_sessions, student_attendance, staff_attendance, correction history | One record per relevant person/session/day; bulk writes and revisions |
| Homework | assignments, attachments, submissions, reviews | Class/subject audience and enrollment effective dates |
| Examination | exams, exam_components, marks, grade_rule_versions, result_publications, result_rows | Range validation, publication snapshot, review and controlled correction |
| Fees | fee_heads, schedules, invoices, invoice_items, payment_transactions, allocations, receipts, adjustments, ledger_entries, vouchers | Atomic exact amounts; unique external events; reconcile allocations; approved refunds/voids |
| HR | employee details, departments, designations, employment history, appraisals | Confidential employee fields separate from general staff directory |
| Payroll & leave | salary structures/components, payroll periods/runs/items, payslips, leave types/balances/requests | Finalized payroll immutable; approvals and adjustment records; leave links attendance |
| Inventory | item/asset catalogues, suppliers, purchase requests/orders, stock_movements, custody, maintenance | Stock reconstructed from ledger; assets tied to custodian |
| Documents | document records, verification, templates/versions, generated files | Private R2 metadata; approved version and controlled issue |
| Credentials | issuance_register, credential serials, revocations | Unique serial within approved scope; template and snapshot references |
| Communication | notices, audiences, messages/participants, acknowledgments | Audience membership validated; shared notification engine |
| Events | calendar_events, audience/registration/attendance | Consistent source and time zone; related module updates via contract |
| Library | books, copies, loans, reservations, fines | Active borrower eligibility; no double issue; fee link |
| Transport | routes, stops, vehicles, driver/helper assignments, student_route_assignments, incidents | Capacity enforced transactionally; effective dates; fee link |
| Hostel | buildings, rooms, beds, allocations, visits, meals, leave, incidents | Bed occupancy enforced; confidential data and fees |
| Health | medical profiles, consent, checkups, clinic visits, incidents, alerts | Restricted role scope and minimal necessary alerts |
| AI | ai_requests, model/policy configuration, usage/budget counters, review records | Avoid storing sensitive prompt data; no automatic final decisions |
| Analytics | tenant-scoped aggregates, metric definitions, report jobs | Reconcile to source records; freshness and permission metadata |
| Public website | pages, revisions, publication projections, public media, contact submissions | Public-only projection separate from private records |

## 5. Tenant isolation at database level

- Use composite tenant-consistent references: a child `(tenant_id, parent_id)` references parent `(tenant_id, id)` backed by a matching unique constraint. A standalone FK to a globally unique UUID is not enough to enforce same-tenant ownership. Apply equivalent invariants to membership, enrollment, file references and plugin data. Define global exceptions explicitly.
- Example conceptual SQL pattern (illustrative only, not a migration):

```sql
-- Parent must have UNIQUE (tenant_id, id).
-- Child cannot point to a parent in another tenant.
foreign key (tenant_id, student_id)
  references students (tenant_id, id)
```

- Enable RLS on all exposed tables; verify actual API grants as well. SELECT/INSERT/UPDATE/DELETE policies enforce active membership, verified action scope and entitlement where applicable; UPDATE has both old-row `USING` and new-row `WITH CHECK`. Prefer security-invoker views/RPC; restrict function execution explicitly. See SECURITY.md.
- Unauthenticated public reads target only published safe projections, never underlying tenant records. Provider operations use explicitly authorized server-side paths with audit.

## 6. Indexes, transactions and lifecycle

Start with index patterns based on actual queries: `(tenant_id, academic_year_id, class_id, section_id)` for enrollment views where appropriate; `(tenant_id, student_id, attendance_date)`; `(tenant_id, status, due_date)` for invoices; `(tenant_id, created_at)` for tenant audit; membership lookups by auth user/tenant/status; plugin lookup by tenant/plugin; outbox queue index by state/next-run. Include FK indexes where needed; choose order, uniqueness and partial indexes from workload and EXPLAIN evidence, not blanket indexing. Maintain RLS lookup performance; avoid recursive policies. Use pagination and bounded batch operations.

Use atomic RPC/transactions for application conversion, attendance batches, fee allocation/refunds, result publication, payroll finalization, stock movements, bed/route assignment and activation. Concurrency checks/locks and idempotency protect double submission. Version grading, fee and template rules; preserve final snapshots and reversal/adjustment history. Transactional outbox records domain events in same commit. For archiving, define retention and authorization, backup/restore and accessible reporting before moving records; don't delete academic or financial history just to reduce cost.

## 7. Managed migration workflow

1. After frontend approval, inspect the existing GitHub repository, managed Supabase schema, migration history, API exposure and installed extensions with authorized read access; document drift. Do not assume empty database.
2. Draft versioned additive SQL, constraints, RLS/grants, backfill plan and rollback/forward-fix strategy in GitHub; review before applying. No automatic destructive changes or per-tenant plugin schema mutations.
3. Apply approved migrations to the existing managed development project with synthetic test data. No local Supabase, no Lovable Cloud. For production, obtain approved separate managed project/release credentials; prevent test writes to real school data.
4. Regenerate TypeScript database types; test authorization, cross-tenant FK, calculations and migration compatibility. Record migration versions and actual schema.
5. Back up before risky changes; validate restore procedures. Deploy backwards-compatible schema and code in controlled order; archive/deprecate old columns only after compatibility and owner approval.

Backend implementation deliverables: final physical ERD, entity ownership, migration plan, exact RLS/access matrix, indexes justified by query patterns, data retention/archival policy, and tests. No live schema is verified by this draft.
