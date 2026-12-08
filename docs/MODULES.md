# HelloCampus — Complete module catalogue

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Purpose:** source for phased implementation planning. Preserve every original feature area and its sub-features; do not infer that all must be built in the first release. The dependency notes indicate relationships, not a phase allocation. IDs are proposed stable catalogue identifiers; reconcile with the existing repository before adoption.

**Legend:** Core = permanent foundation; Module = functional area that can be bundled or entitled as a plugin; Cross-cutting = capability applied across modules; Future option = design extension points but do not advertise as available. School-specific activation never bypasses permission checks.

## A. Foundation & identity

### HC-01 — Multi-Tenant Foundation (Core)
- School registration/onboarding: legal and display name, address, institution type, medium, contact details, primary administrator, status.
- Campus/branch hierarchy, campus academic structures, staff, fees and reports; branch feature scope controlled by plans.
- Academic year/session and controlled rollover with historical records retained.
- School branding, logo, permitted theme colors, official document headers and public website configuration.
- Verified tenant domain mapping, onboarding state, custom-domain verification and SSL; central portal remains on `panel.hellocampus.com.bd`.
- Tenant isolation across records, files, search, reports, exports, integrations and queues; server-validated tenant context.
- Tenant subscription status, enabled modules, storage/user/student/branch limits, renewal and suspension.
- Depends on provider identity, subscription and security core. All other areas depend on tenant foundation.

### HC-02 — User & Role Management (Core)
- Linked student, teacher, guardian, leadership, admissions, finance, librarian, transport, hostel, HR, medical and provider operator profiles.
- Standard role templates, custom granular roles/actions (view/create/edit/delete/approve/publish/export/bulk import), campus/class/subject/relationship scopes.
- Multi-role, multi-campus and permitted multi-tenant membership; guardian linked to multiple children; role-aware login and portal switching.
- Student and staff record lifecycle: enrollment, identifiers, profile photos, addresses, emergency contacts, approved documents, qualification and employment data, active/inactive/transfer/exit status.
- Account activation/deactivation, password reset, login history, device/session management, permission logs and controlled access revocation.
- Keep historical academic, attendance, financial and employment records after access is removed. Separate identity account from student/staff record; students need not all have accounts.

### HC-03 — Admission Management (Module)
- Configurable online application by campus, class, program, academic session and application window; public enquiries and application tracking.
- Applicant profile, guardian and prior school data, documents, application fee status and verification.
- Draft/submitted/review/assessment scheduled/selected/waitlisted/rejected/admitted/withdrawn status history.
- Admission test, interview/viva, reviewer remarks, document checks; merit/waiting lists with eligibility, ties and approvals.
- Admission fee and receipt, transactional conversion to student/enrollment without duplication; transfer certificate details and controlled transfer import.
- Depends on identity, academic setup, documents, fees where enabled; public application and safe notification events.

## B. Academic operations

### HC-04 — Academic Management (Module; essential bundle candidate)
- Academic year/session, classes, sections, groups, shifts, subjects, codes, rooms, periods, subject combinations and curriculum.
- Class teachers, subject teachers, department heads, substitutes, effective dates and campus context.
- Syllabus, chapter coverage, learning plans and academic calendar links.
- Enrollment, promotion, retention, class/section/group transfer, history and controlled rollover.
- Configurable grading scales, exam labels, calculation rules and publication policies.
- Owns reusable academic reference entities consumed by routine, attendance, assignments, examination, fees and reports.

### HC-05 — Class Routine (Module)
- Weekly schedule by campus, class, section, group, shift, room, period, subject and teacher; breaks, operating days, multiple shifts and special sessions.
- Teacher and student views, print-ready routine; substitute and temporary change workflow with effective date and notices.
- Validate teacher, room and student-group overlap before publication and when assignments change.
- Depends on academic setup and staff assignments; feeds portals/calendar.

### HC-06 — Attendance (Module)
- Student daily/period attendance and employee attendance/working hours separately; present, absent, late, excused, leave, configurable statuses.
- Bulk marking, class lists, authorized corrections and backdating; preserve original value/editor/reason/time.
- Absence and repeated lateness notifications; monthly student/class/staff/department reports.
- Optional future QR/RFID/biometric device ingestion with validation and correction; do not require hardware in basic workflow.
- Depends on enrollments, staff assignments, calendar; emits approved events to notification, payroll and analytics.

### HC-07 — Homework & Assignment (Module)
- Assign by class/section/group/subject/teacher, due date and visibility schedule.
- Instructions, files, links, images and reference materials with private access limits.
- Optional student/guardian submission of files, responses and comments; on-time/late/missing/reviewed/returned statuses.
- Marks, rubrics, feedback, private teacher notes, due reminders and feedback notification.
- Use effective-date enrollment rules; depends on academic and file service.

### HC-08 — Examination & Result (Module)
- Class/monthly/half-yearly/final/model exams, practical, written, CQ, MCQ, viva, project, attendance and configured types/components.
- Schedules, subjects, marks, pass thresholds, attendance eligibility, grading versions and publication rules.
- Individual/bulk entry, out-of-range validation, import error report and corrections.
- Bangladesh-compatible GPA/CGPA, grade, pass status, merit position/rank; configurable institution rules.
- Result sheets, class summaries, merit lists, tabulation, report cards, student/guardian views.
- Authorized review/approval before publication; immutable published result version/snapshot; controlled amendments.
- Depends on academic, enrollments and grading; feeds reports/credentials/notifications.

## C. Finance & administration

### HC-09 — Fees & Accounting (Module)
- Tuition/admission/exam/transport/hostel/development/late and custom fee heads, schedules and due dates.
- Student/class/term/bulk invoicing, itemized charges and numbered receipts.
- Cash, bank, bKash, Nagad, Rocket and approved payment methods; references and reconciliation; online signed gateway callbacks.
- Full/partial/advance payment, waiver, scholarship, discount, refund, carry-forward balance and fine rules.
- Income/expenses, account categories, vouchers, attachments, approval controls; daily cash and payment method reporting.
- Collection, due, scholarship, discount, balance and accounting reports; auditable adjustments/voids and idempotent payments.
- Distinguish school finance from provider subscription billing; transport/hostel/library can submit charge requests via approved contract.

### HC-10 — Teacher & HR Management (Module)
- Teaching/non-teaching employee profiles, contact, identity, joining, department, designation, qualification, experience, documents and employment status.
- Campus/class/subject/reporting-manager assignments and approved roles.
- Attendance, leave balance/requests/approvals, duty changes and absence records.
- Salary structure, allowances, deductions, statutory/tax fields where applicable and payroll eligibility.
- Performance appraisal, goals, training and restricted administrative/disciplinary records.
- Depends on identity; supplies authorized employment data to payroll and attendance.

### HC-11 — Payroll & Leave (Module)
- Salary components: basic, house rent, medical, bonus, overtime, deductions, advance recovery and custom items.
- Payroll periods, attendance/leave rules, approved inputs and manual adjustments; maker/approver separation.
- Finalize, pay, export and generate payslip; department/campus/period/payment reports.
- Leave types, entitlement/accrual, balance, requests, approval and attendance integration.
- Finalized payroll is immutable; corrections via adjustment entries. Depends on HR and staff attendance.

### HC-12 — Inventory & Asset (Module)
- Item/asset catalogue, categories, item code/unit/location, purchase, condition, warranty and custodian.
- Suppliers, purchase requests/orders, stock receive/issue/return/adjustment and documents; reconstruct balances from stock ledger.
- Reorder threshold alerts, asset assignment and controlled handover to rooms/departments/employees/students.
- Maintenance schedules, repairs, vendor work, costs, downtime and disposal.
- Optional accounting integration through explicit approved transactions.

### HC-13 — Document Management (Module + shared file infrastructure)
- School/student/guardian/teacher/employee documents; type, issue/expiry, verification and permission metadata.
- Birth certificate, NID, prior school records, certificates, appointment documents, licences and configured types.
- Generate ID/admit cards, certificates, transfer certificates, receipts and result records from approved sources.
- Template builder with merge fields, signatures, logo, serial numbers, versions and bulk generation.
- Draft/issued/revoked/replaced history; private authorized downloads, scanning/equivalent secure upload checks and sensitive-access audit.
- R2 file service is core; this business module adds document workflows.

### HC-14 — ID Card & Certificate (Module)
- Student/teacher IDs with photo, school brand, validity, optional barcode/QR, print-ready layout.
- Admit cards, attendance/academic/testimonial/transfer and configured certificates.
- Serial, date, approved signature, optional verification code/QR; bulk generation by class, exam, employee group or selected records.
- Issuance register: generated/printed/reissued/revoked/replaced; retain template version at issue.
- Depends on identity, document templates, exams/fees only where necessary.

## D. Family experience & communication

### HC-15 — Parent & Student Portal / Mobile App (Cross-cutting)
- Attendance, results, fee invoice/receipt, homework, routine, notices, events, leave status and authorized communication.
- Multi-child guardian dashboard and child switching; financial and academic contexts remain separate.
- Native Android push, Web Push and in-app notifications for notices, dues, absence, assignment, result and urgent events.
- Leave applications and approved contact updates; track approval status.
- One school-specific Android app for ALL roles (including admin, teacher and staff), not separate apps. Same React/Capacitor source; authorized role redirects; desktop and mobile web parity where appropriate.
- Android first, native iOS app/push deferred; optional basic iOS PWA. Role-safe caching, permission handling, deep links and device registration.

### HC-16 — Communication (Module + core delivery engine)
- Targeted notices by tenant/campus/class/section/group/role or selected recipients; schedule, attachments, templates, approval and urgent priority.
- Authorized teacher-parent/inbox messaging, delivery/read/acknowledgment status.
- Native Android push, browser Web Push, in-app delivery, SMS and email provider channels; consent/preferences and delivery records.
- WhatsApp future option after approved provider, consent, templates and policy checks.
- Sender/audience/time/result/workflow reference, retry/deduplication and provider logs; avoid sensitive lock-screen content.

### HC-17 — Events & Calendar (Module)
- Terms, holidays, exams, working days, closures, special academic dates.
- Assemblies, sports, cultural programs, trips, meetings, parent-teacher meetings and other school events.
- Campus/class/role targeting, reminders, registration, attendance as needed; local date/time and role views.
- Publish changes to related routine, exam, attendance or fee modules; future Google Calendar synchronization with explicit visibility.

## E. Specialized school services

### HC-18 — Library Management (Module)
- Catalogue, author/category/accession/copies/location/supplier/status.
- Issue, renew, reserve, return, lost/damaged; borrower eligibility and block rules.
- Due dates, overdue fines/waivers/replacement value, borrower history, popular titles, inventory and fine reports.
- Optional barcode scanning; authorized fee integration.

### HC-19 — Transport Management (Module)
- Routes/stops/vehicles, schedules, drivers/helpers, capacity and contacts.
- Student assignment to stop with effective dates, pickup/drop times and fee link; prevent overcapacity.
- Change requests, vehicle/driver documents, service status and incident notes.
- Parent notification of route changes, delays, pickup/drop/service availability; live GPS is future optional provider integration.

### HC-20 — Hostel Management (Module)
- Buildings/floors/rooms/beds, type, capacity, occupancy, gender/eligibility rules.
- Bed allocation, transfer history, guardian consent, fees, check-in/out.
- Attendance, leave, meals, incidents, visitors and duty-staff records; occupancy/vacancy/fee/incident reports.
- Sensitive residential data and authorized access only.

### HC-21 — Health & Medical (Module)
- Approved medical profile, blood group, allergies, chronic conditions, medication notes, emergency contacts and consent.
- Health checks, clinic visits, injury/illness incident, action, guardian notification and follow-up.
- Minimum necessary health alerts to authorized safety staff; restricted individual records and aggregate reports.
- Explicit permissions, retention and sensitive access audit. No marketing or unapproved profiling.

## F. Platform intelligence & administration

### HC-22 — AI Features (Module)
- Role-aware school assistant using authorized tenant context; OpenRouter server-side adapter only.
- Performance patterns and support-oriented student insights based on approved indicators; human review, no autonomous consequential decisions.
- Draft reports, parent messages, homework, practice questions; Bangla/English translation.
- Label generated output, show source summaries where feasible; budget, rate limits, redaction, provider policy and opt-out.
- No AI-generated automatic grade publication, financial action, discipline or sensitive messages; never send protected data without approved basis.

### HC-23 — Dashboard & Analytics (Cross-cutting)
- Role-specific KPIs: students/teachers/enrollment, attendance, collections/dues, results and operational alerts.
- Trends and comparisons by class/section/subject/campus/year/date; drill-down only to authorized records.
- Printable/exportable reports and interactive charts with numeric/text alternatives; growth/performance insights.
- Reconcile metrics with source records using same filters and definitions. Precompute only where justified.

### HC-24 — Security (Core)
- RLS, tenant isolation, RBAC, least privilege, secure auth/recovery, 2FA for provider administrators and configurable school admin support.
- Login history, session/device management, audit trail, failed sign-in monitoring, session revocation.
- Encryption in transit and appropriate storage protection, backup/restore, retention, incident response.
- Server-side checks for every sensitive action; no client-side permission reliance or frontend privileged credentials.

### HC-25 — Super Admin Panel (Core)
- Central provider panel at `hellocampus.com.bd/superadmin`; tenant create/activate/suspend/archive and support lifecycle.
- Plans, trials, renewals, invoices, payment state, entitlements/usage/storage/agreements.
- Plugin upload/validation/version publishing, store management, feature flags, release control and announcements.
- Monitor active users, feature adoption, storage, failed jobs, integrations, support tickets, logs and audit; provider revenue, overdue, churn and service health.
- Time-bounded, purpose-limited, approved support access, no unrestricted tenant data browsing.

### HC-26 — SaaS Subscription (Core)
- Free/Basic/Professional/Enterprise configurable plans, module/student/user/storage/branch limits, support terms.
- Monthly/termly/annual/custom billing, approved discounts and negotiated terms, status and invoice history.
- Renewals, grace periods, downgrades, suspension rules; preserve records and enforce entitlements server-side.
- Premium module/plugin purchase or plan inclusion, custom domains per current owner requirement (not restricted to a higher plan unless owner later decides), multi-branch, white-label options, API access and advanced governance.
- Separate provider revenue/billing from school fees; no final commercial quotas/prices yet.

## G. Bangladesh localization & integrations

### HC-27 — Bangladesh-Specific Features (Cross-cutting)
- Bangla/English UI, notices, templates, forms, exports and generated content; Tiro Bangla font from Google Fonts for Bangla.
- Gregorian baseline and optional Bangla calendar display; institution-specific terms/holidays; Asia/Dhaka presentation, BDT formatting.
- NID, birth registration, passport if relevant, guardian identity; secure handling and limited visibility.
- Cash/bank/bKash/Nagad/Rocket workflows; Bangladesh GPA/grading, SSC/HSC exam structures, transfer documentation.
- EIIN, MPO, board and institution registration reference fields; not a claim of government integration/compliance.
- Mobile-first low-bandwidth behavior, retry/error states and clear payment status.

### HC-28 — Public School Website (Module + domain service)
- Branded home/about/academic/admission/notices/results/gallery/contact/policy pages.
- Approved notices/events/admission windows/selected publishable results; public-safe content projections, not raw protected records.
- Each school custom domain, default subdomain if needed; verified DNS/SSL, domain mapping and central website renderer.
- Page editing, media, navigation, SEO basics, contact form, approval workflow; link to central school portal login.
- Tenant theme and brand; public caches keyed by verified host/tenant and publication version. No school management dashboard on school domain.

### HC-29 — API & Integrations (Cross-cutting)
- Payment gateway: create payment request, signed callback, replay protection, success/failure reconciliation, references and receipts.
- SMS and email: notices, OTP where enabled, reminders, delivery reports, configurable approved providers; school-funded SMS and 20% commission with billing basis TBD.
- FCM for native Android, browser Web Push/service worker and in-app delivery; no native iOS push now.
- OpenRouter AI via server-only adapter; R2 and Cloudflare domain adapters.
- Future: biometric/RFID, live GPS, Google Calendar, WhatsApp, approved government systems.
- Planned premium authenticated versioned REST API and webhooks; scoped service accounts, rate limits, retry, monitoring, audit and documented contracts.

## H. Additional explicitly required platform enablers (not counted as original 29)

| ID | Enabler | Scope / dependency |
|---|---|---|
| ENG-01 | Plugin Store & Runtime | Registry, verified versions, manifest, dependencies, per-tenant activation, entitlements, navigation, routes, widgets, settings, audit, rollback; shared core, no arbitrary uploaded code |
| ENG-02 | Event & Job Engine | Typed versioned domain events; transactional outbox, retry, idempotency, dead-letter queue, job status; used by notifications, reports, imports, integrations |
| ENG-03 | Notification Engine | Tenant/user/device targeting, FCM, Web Push, in-app inbox, preferences, read/unread, delivery, deep links, retry; SMS/email channel adapters |
| ENG-04 | Private File Service | R2 upload/download authorization, object metadata, private buckets, short-lived URL, secure validation and lifecycle |
| ENG-05 | Domain & Branding Engine | Verified host routing, public site, configurable school theme tokens and assets, admin preview/reset |
| ENG-06 | Shared App Shell & Android Build | React components reused across roles, tenant-aware router, Capacitor from Day 0, per-school signed build config and FCM registration |
| ENG-07 | Observability & Release Engine | GitHub source, managed Supabase migrations, controlled build/deploy, monitoring, backups, regression checks and rollback |

## Planning handoff

The implementation agent must inspect current repository and managed Supabase schema, identify existing/partial/missing capabilities by ID, map ownership and dependencies, group small independently testable slices into development phases, and present the plan to the owner. Do not delete later modules from the backlog because they are not MVP. Native iOS, future external integrations and arbitrary third-party runtime code execution are not current commitments. Design core security and Day 0 platform contracts before dependent UI; actual security enforcement is a backend-stage release gate. See `ROADMAP.md`.
