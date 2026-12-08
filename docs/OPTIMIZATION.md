# HelloCampus — Performance, security and cost optimization

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

## 1. Objectives and cost policy

After frontend approval, use the owner's existing managed Supabase development project and Cloudflare free services where suitable; no local Supabase or Lovable Cloud. Use VS Code Codex as primary implementation workspace, GitHub as canonical source. Upgrade production resources when measured utilization and reliability require it, not simply by user count. Security and historical data integrity outrank cost. The $100 development ceiling is a planning target, not evidence that full commercial development or production will fit it. Validate provider quotas/pricing, app signing/publishing, custom-domain/SSL support, R2 operations, backups, gateway fees, AI and notification delivery costs before committing.

## 2. Database and query rules

- Shared PostgreSQL, tenant-owned `tenant_id`, tenant-consistent FKs, optimized RLS; composite indexes from actual query plans, selective columns, avoid `select('*')`, server-side filters/search/pagination.
- Batch attendance, marks, fee and student imports; use RPC/transactions for complex atomic operations. Limit batch sizes, validate records, expose progress/error reports and idempotency. Avoid N+1 and redundant requests.
- Tenant-specific aggregate tables/materialization only when expensive dashboards warrant; document metric freshness and reconciliation; never let aggregates leak cross-tenant data. Use optimized read models for heavy reporting.
- Connection pooling for external server-side connections; don't open unbounded connections. Use selective Realtime; unsubscribe on route/context change. Avoid excessive edge invocations for simple safe reads.
- Archive old records only under approved retention policy, with history, authorized reporting and tested recovery. Do not delete historical academic/financial data to save quota.
- Durable asynchronous jobs for reports, bulk SMS, imports, media processing and heavy work. Bounded concurrency, retries, idempotency, backpressure and monitoring; no unbounded polling or work after an unguaranteed serverless response.

## 3. TanStack Query strategy

Proposed stale-time guidelines, not hard promises; tune from measurements. Cache lifetime/garbage collection is separate from stale time. Permission and data freshness override any default.

| Data | Suggested stale time |
|---|---:|
| School info | 24 hours (invalidate on school changes) |
| Class/section lists | 30 minutes |
| Class routine | 30 minutes |
| Student profile | 10 minutes |
| Dashboard statistics | 5 minutes |
| Attendance | 1 minute |
| Payment status | Fresh server-confirmed state; invalidate/refetch |

Use canonical query keys with tenant, user/authorization context, filters and resource; deduplicate in-flight requests, invalidate targeted keys on mutation or relevant event, clear private cache on logout/tenant switch/permission change. Do not persist private sensitive data in shared browser/service worker caches. No aggressive polling for payment status; verify server status with bounded refresh/backoff. Load only role-visible/active-plugin bundles and views. Lazy load and paginate charts/tables, optimize images and fonts; reuse components and avoid rendering excessive rows.

## 4. R2 object storage strategy

Use Cloudflare R2 as primary object storage rather than Supabase Storage. Keep metadata/ownership/status/object key in PostgreSQL. Private buckets and short-lived presigned upload/download URLs issued by authorized Edge Functions. Direct upload/download only after tenant, resource, role and entitlement check. Validate MIME, size, checksum/ownership and secure upload/quarantine; never expose credentials. Separate approved public site media from private documents. Compress photos, use appropriate thumbnails and lazy loading; enforce size/retention limits, clean orphan uploads after safe grace period. Abstract storage provider operations so migration is feasible; account for R2 operation and network costs, not only GB. Cache only public assets safely.

## 5. Monitoring and scaling triggers

| Metric | Proposed warning level |
|---|---|
| Database CPU | Sustained >70% |
| RAM | Sustained memory pressure |
| Query latency P95 | >200 ms for representative DB queries |
| DB connections | >75% of capacity |
| DB disk | >80% capacity |
| Uncached monthly bandwidth | >200 GB on Pro, planning alert only; validate actual plan quota |
| Queue backlog / failure | Define by workflow SLA; monitor age, retries, dead letters |
| R2, AI, SMS, function usage | Per-tenant cost budgets and alert thresholds to finalize |

Measure actual baseline on approved managed test environment; tag metrics by tenant/module without exposing confidential data. Identify bottleneck, optimize query/index/cache/code, measure again, then upgrade compute/storage if needed. Use pilot workloads and concurrent attendance/result/fee scenarios. Thresholds above are owner-supplied engineering guidelines, not verified plan limits or production SLAs.

## 6. Vendor independence and AI spend

All domain code, DB migrations, integration contracts and env templates live in GitHub. Avoid proprietary Lovable runtime/AI/backend dependencies. Use direct owner-managed Supabase integration and OpenRouter server adapter. Configure model allowlists, per-tenant AI entitlements, token/request limits, budget alerts, no sensitive logs, graceful timeout/failure, explicit human review. Choose models after privacy, performance and price evaluation; no model choice mandated. Prefer portable SQL, standard React, native Capacitor and documented provider adapters; future self-hosted Supabase is an option, not a guarantee of zero migration work. Do not replace selected providers without approval.

## 7. Operational budget control

Track actual costs for managed Supabase, Cloudflare/R2, domains, Android publication/updates, payment gateway, SMS/email, OpenRouter, monitoring/backups and support. Schools fund SMS separately plus 20% commission (billing definition TBD). Set soft/hard limits per tenant where safe, alert before service limits, and avoid throttling critical school workflows without clear policy. The first-year target is 30 schools; growth and cost projections need measured usage, not arbitrary per-user estimates. Maintain updated unit economics and cost assumptions in planning records.
