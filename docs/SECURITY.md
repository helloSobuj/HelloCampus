# HelloCampus — Security and access control

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

Security is a permanent core service, not a later premium feature. All client routes, APIs, database queries, storage access, exports, queues, notifications, plugin actions and AI calls must enforce the same verified tenant and permission boundary.

## 1. Authorization decision

Access is granted only when authentication is valid, account/session is active, membership belongs to the requested tenant, assigned role permits the action, resource is within campus/class/subject/guardian/own-record scope, feature is entitled and enabled, and action-specific approval requirements are met. Provider operations use separate provider permissions; no school role can grant them. Deny by default. UI visibility is not authority. Treat every request parameter, host, app tenant ID, plugin manifest, uploaded file and integration payload as untrusted until verified.

## 2. Proposed role matrix (starter, not final permissions)

Legend: `M` manage within approved scope; `V` permitted view; `A` designated approval; `O` own/linked/assigned only; `-` denied by default. `P` provider operations only. Split actions explicitly before implementation; a single cell is not permission to read every field. Custom roles cannot exceed delegator's authorized scope.

| Resource | Super Admin | School Admin | Principal | Teacher | Finance | Admissions | Guardian | Student |
|---|---|---|---|---|---|---|---|---|
| SaaS tenants/plans/store publish | P | - | - | - | - | - | - | - |
| School branding/domain/plugin activation | P* | M | V | - | - | - | - | - |
| School users/roles | P* | M | V/A | - | - | - | - | - |
| Academic structures | P* | M | M/A | O | - | V | O | O |
| Student profiles/enrollment | P* | M | V/A | O | O | M | O | O |
| Routine/attendance/homework | P* | M | V/A | O/M | - | - | O | O |
| Marks and draft results | P* | M* | A | O/M | - | - | - | - |
| Published results | P* | V | V | O | - | - | O | O |
| Fees/receipts/ledger | P* | M/A* | V/A* | - | M | O | O | O* |
| HR/payroll confidential | P* | scoped* | scoped/A* | O own* | scoped* | - | - | - |
| Health/identity documents | P* | scoped* | scoped* | minimal safety* | - | scoped* | O* | O* |
| Notices/messages | P* | M | M/A | O/M | O | O | O | O |
| Public website publishing | P* | M/A | A | - | - | scoped* | - | - |

`P*` does not grant standing access to tenant educational records: approved support grant and audited exact scope only. `*` requires field/action-specific policy or explicit approval, and may be disabled. Operational roles (librarian, transport, hostel, medical, inventory, HR) only access assigned module and scope; no incidental access to payroll/medical/identity data. Principal approval and finance maker/approver separation are explicit. The implementation agent must produce final role/action/scope/field matrix (view/create/edit/approve/publish/export/delete/bulk import), test each and document delegation boundaries.

## 3. Supabase safeguards

- Verify RLS on every exposed relation, including plugin data, link tables and aggregates. Review Data API grants separately; only expose necessary objects. Use explicit role grants and least privilege. Anonymous role may read only published safe public projections.
- Use verified `auth.uid()` and active membership/permission data. Never authorize from user-editable metadata, arbitrary client `tenant_id`, local app config, unvalidated JWT claims or a selected role. JWT authorization claims may become stale; sensitive actions revalidate current membership and session as required.
- Use `USING` and `WITH CHECK` for updates; test inserts, selects, updates, deletes, joins, bulk operations, cross-tenant foreign keys, exports and views. Ensure views do not bypass RLS (security-invoker or restricted unexposed schema). Avoid recursive policies.
- Prefer invoker RPC. Privileged definer functions only if unavoidable, tightly scoped, safe search path, explicit authorization and execution grants; never use them to work around RLS. Restrict execution of sensitive functions. No broad public access to privileged jobs or helpers.
- Public frontend uses only appropriate Supabase public/publishable key. Never expose service-role/secret keys, database credentials, R2 secrets, OpenRouter key, Firebase server credentials or webhook secrets. Authorized server functions must still check tenant/role when using elevated credentials.
- Validate input, apply rate limits, body/attachment limits, abuse detection, CSRF protection where cookie auth is used, precise CORS/origin and redirect allowlists. Never allow open redirect or arbitrary URL fetch. Use managed secrets, rotation and redacted logs.

## 4. Auth and administration

Mandatory provider MFA/step-up and verified current role for high-risk actions under `/superadmin`. Optional configurable school admin MFA; define account recovery, session revocation, device management, login history and failed-sign-in monitoring. Protect account enumeration and automated login attempts. Recheck session on privilege change/exit; revoke access promptly and clear private caches, notification bindings and sessions as needed. No tenant admin access to provider identity management. Separate provider and school route contexts, even though provider route uses main domain. Impersonation/support only through explicit policy: approved reason, tenant and scope, expiry, audit trail, no silent bypass, preferably restricted/read-only by default.

## 5. Private data and delivery

- R2 private buckets; authorize every upload/download intent, verify object metadata ownership, issue short-lived narrow presigned URLs. Treat signed URLs as bearer secrets until expiry; avoid logs, validate MIME/size/checksum and quarantine or secure scanning before use. Prevent path/key substitution and tenant overwrite. Public files must be explicitly published.
- Scope query cache to tenant + user/permission context, invalidate on switch/logout/change; never persist sensitive records in service worker/shared CDN. Mobile secure session storage/navigation behavior needs platform verification; minimize offline private data. Clear on sign-out. Do not promise offline editing without a conflict strategy.
- Notification audience computed server-side; device registration binds user, tenant, app/origin and device. Recheck access before dispatch of sensitive event types and before opening deep links. Handle revoked devices and preferences. Default generic lock-screen content; no sensitive grade, health, identity or finance payload.
- Children/guardian/medical records are restricted; collect only necessary data, retain and delete/archive under approved policy, audit sensitive access. No unapproved marketing, training or secondary reuse. Define privacy notices, consent/retention and jurisdictional obligations with owner; do not claim legal compliance before verification.
- AI uses OpenRouter server-side only; data minimization/redaction, authorized context, model/provider allowlist and privacy policy, spend limit and human review. Treat user and retrieved data as untrusted prompt content; no tools/actions beyond authorized use. Do not let AI autonomously grade, discipline, spend or send sensitive communications.

## 6. Integrity, integrations and plugins

Signed payment webhook verification before processing; deduplicate provider event and transaction IDs, reconcile server-side, use exact amounts and transactional receipt issuance. Maintain approvals and correction history; result publication, payroll, certificate issue, refunds and permission changes have audit trail. Use transactional outbox, scoped workers and idempotent retries. Protect external service account credentials, signed requests, rate limits and replay resistance. Plugin activation must be checked in DB/RPC/Edge operations and queued jobs, not just navigation. Restrict arbitrary execution, verify released artifacts, dependencies and permissions; new code undergoes review, testing and controlled deployment. Preserve data on disable, stop or safely drain jobs and revoke integration hooks.

## 7. Audit, monitoring and incident response

Audit actor, tenant, action, resource, result, timestamp, correlation, reason/approval and before/after where necessary; redact secrets and minimize personal values. Protect audit integrity and limit access. Monitor login failures, privilege changes, cross-tenant denial anomalies, payment/queue errors, provider usage and suspicious file access. Use severity triage, containment (revoke keys/sessions, suspend compromised feature), evidence preservation, communication and recovery procedure. Managed backup schedule/retention, restore tests, RPO/RTO and incident ownership require approval before real school data. Never compromise isolation for performance or cost.

## 8. Release gate

Run negative cross-tenant tests with at least two synthetic tenants and distinct roles against actual managed test environment, including direct API/RPC attempts, modified IDs, views, exports, plugin activation, storage, notification and support scope. No unresolved critical/high authorization or data exposure defects. Verify secret scanning and review migrations. See TESTING.md; The implementation agent must record actual evidence, not assume compliance from architecture text.
