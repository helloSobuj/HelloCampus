# HelloCampus — Design System

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Version:** 0.1 · 8 December 2026 · Draft for owner visual approval (retained; exact reference styling not verified)

## 1. Authority and reference

- Owner-approved inspiration: https://hellocampus-admin-studio.sobujhossen.chatgpt.site/
- Source inspection on 8 December 2026 confirmed the rendered page's textual structure, navigation, dashboard sections and demo data. Exact CSS, screenshots, interaction states, colors, typography, dimensions and responsive behavior were not available through that inspection. The numerical tokens below are proposed implementation defaults, not extracted source values. Validate them against desktop/mobile screenshots or original source before visual sign-off.
- This document supersedes the earlier instructions delegating design to Lovable. `context.md`, `PRD.md`, `MODULES.md` and `ARCHITECTURE.md` govern product scope and technical constraints. Latest owner decisions take precedence.
- Development sequence: initialization → shared design system → all role dashboards → module/plugin interfaces → public websites → frontend approval → real backend and security integration. No live backend calls, credentials or real school records in the frontend demo.

## 2. Design principles

- Desktop: a calm, professional, minimal enterprise workspace; prominent numbers, informative graphs and concise copy. Use density where data requires it, not decorative clutter.
- Mobile: native-first interactions, top app bar, bottom navigation, safe-area-aware sheets and controls. Preserve all important workflows, not a shrunken desktop screen.
- Consistency: compose shared primitives and feature patterns; avoid independent styling systems for roles, schools or plugins.
- Data visualization must communicate operational meaning, with readable labels and accessible text equivalents.
- Distinguish provider branding from school branding; tenant color and logo are configurable without changing core layouts or semantics.

## 3. Proposed foundation tokens (pending visual validation)

| Token | Proposed value / behavior |
|---|---|
| `brand-ink` | #0A0B28 (official logo) |
| `brand-primary` | #0448EF (official logo) |
| `tenant-primary` | Configurable, defaults to brand primary; derive accessible hover/active/tint/foreground tokens |
| `surface` / `canvas` | #FFFFFF / #F6F8FB |
| `text` / `text-muted` | #172033 / #526176 |
| `border` | #E2E8F0 |
| `success` / `warning` / `danger` | #15803D / #A16207 / #B91C1C |
| `info` | #0369A1 |
| `spacing` | 4, 8, 12, 16, 20, 24, 32, 40, 48 px |
| `radius` | 8 px controls, 12 px cards, 16 px sheets; pill only where meaningful |
| `shadow` | Restrained soft elevation for floating menus/dialogs; border-first cards |
| `font-en` | Inter or system sans-serif (proposal) |
| `font-bn` | Tiro Bangla from Google Fonts (required) |
| `type` | 12–14 px metadata, 14–16 px body, 18–20 px section title, 24–32 px page title/KPI; adapt Bangla line-height |
| `motion` | 120–200 ms for UI transitions; respect prefers-reduced-motion |

Implement semantic CSS custom properties with Tailwind mapping if used. Preserve semantic success/warning/danger distinctions across tenant themes. Validate WCAG AA contrast, including text on tenant-colored controls; provide safe fallback, theme preview and reset. Use a single consistent outline icon set (Lucide proposed). Avoid unapproved gradients or ornamental elements. Use official SVG at `assets/HelloCampus.svg`.

## 4. Responsive application shell

### Desktop

The reference confirms a grouped school workspace navigation, top search with Ctrl+K hint, language toggle, account identity and dashboard overview. Build a collapsible left sidebar with school identity and workspace/operations groups; active state, icon + text labels, tooltips in collapsed mode. Top bar holds context, search, language and account controls; main content contains title, filters and modular cards. Proposed expanded/collapsed widths: 248/72 px; top bar 64 px. Responsive grid with flexible main content; no fixed card height that clips translated content.

### Mobile

The reference includes Home, Students, Attendance, Fees, More navigation labels. For School Admin, use these as the initial bottom tabs; other roles choose their most-used destinations from a typed route registry. Use top app bar, bottom navigation, safe-area insets, full-width content, single-column cards and a More sheet/page for secondary navigation. Use touch targets of at least 44×44 CSS px, and test Android back, keyboard, scrolling and safe areas. Keep primary actions reachable without obscuring content. Proposed layout transition at 768 px, with intermediate tablet behavior validated separately.

## 5. School Admin reference dashboard

Preserve the observed information hierarchy:

1. School overview with date and academic session.
2. Today's attendance summary: percentage, comparison and present/late/absent breakdown.
3. Four KPI tiles: students, teachers, fees collected, admissions to review.
4. Attendance trend (daily series and period selection) and fee collection (collected/outstanding/total).
5. Recent activity and upcoming events with links to deeper views.

Sidebar reference groups: Overview, Students, Teachers, Admissions; Attendance, Fees & accounts, Academics, Notices; All modules, Settings. Treat the published reference as design inspiration, not the final feature scope. All required modules remain in `MODULES.md`. Chart types, colors and card grid proportions must be visually validated against the approved reference; line and donut charts are proposed defaults. Use coherent synthetic metrics and clear period/denominator labels. Links and filters should operate in demo mode.

## 6. Role-specific dashboards

| Role | Primary information and actions |
|---|---|
| Super Admin | Tenants, subscription status, platform usage, plugin releases, support, operational health |
| School Admin | Reference dashboard above, daily school operations, users, branding and module management |
| Principal / School Owner | Academic and financial summaries, approvals, exceptions and trends |
| Teacher | Today's classes, routine, attendance, homework, marks, notices |
| Class Teacher | Assigned class, attendance and corrections, class progress, guardian contact and notices |
| Finance Officer | Collections, invoices, due balances, receipts, reconciliation and approvals where assigned |
| Admissions Officer | Applications pipeline, pending review, assessments, admission conversion |
| Guardian | Multi-child selector, attendance, homework, fees, results, routine and notices |
| Student (optional account) | Own classes, assignments, results, attendance and notices |
| Operational staff | Shared shell with role/module-specific actions for library, HR, transport, hostel, health and inventory; no unrelated sensitive fields |

Use role-scoped navigation configurations, not duplicated dashboard apps. Provide a labeled demo-only role and synthetic school switcher, including multi-child guardian. Real authorization, tenant isolation and permission enforcement are explicitly deferred to backend stage; frontend controls are not security boundaries.

## 7. Shared component catalogue

- Layout: app shell, sidebar, app bar, bottom tabs, breadcrumbs, page header, section header, grid, responsive container.
- Data: KPI tile, trend indicator, chart wrapper, legend, status badge, data table, mobile record card, filters, pagination, empty/error/loading states, skeletons and timestamps.
- Interaction: button, icon button, link, text/number/date inputs, select, checkbox, radio, switch, tabs, search, tooltip, menu, dialog, drawer/bottom sheet, toast and confirmation.
- Domain: school switcher, child switcher, session/class filters, attendance bulk editor, invoice/receipt summary, activity feed, event list, plugin card, module launcher, permission preview and branding preview.
- All components support keyboard, focus, labels, disabled/loading states and localization. Tables use sticky headers where useful, accessible sorting and row actions, responsive cards or constrained scroll on small screens. Charts provide text/numeric alternatives, tooltips and non-color cues. Destructive actions confirm impact; failures explain recovery.

## 8. Localization and data contracts

English and Bangla translations use resource keys, no hardcoded visible product copy. Render Bangla in Tiro Bangla; test long translated labels and mixed-script data. Use locale-aware BDT currency, dates and Asia/Dhaka business context. Support print-friendly layouts as required by the PRD. Establish stable TypeScript interfaces and mock service adapters; keep UI independent of eventual Supabase query implementation. No real children/guardian records, payment actions, push delivery or AI calls in the demo. Show explicit demo mode and simulate success/failure/empty/loading flows.

## 9. Design-system implementation gate

- Create one shared token/theme layer and component catalogue under the agreed `src/shared/` structure; use a component showcase route for review.
- Rebuild the School Admin reference as the first visual baseline before extending all role dashboards.
- Compare against owner-provided screenshots/source at 360/390, 768, 1280 and 1440 px; check navigation collapse and mobile tabs, theme changes, Bangla/English, keyboard access, charts and realistic data.
- Verify visual consistency across roles and modules, functional mock navigation and forms, build/type checks, no unintended horizontal overflow, no live backend access and no real personal data.
- Record screenshot comparisons and exceptions; update tokens and component decisions in this file. Only mark v1.0 after owner approves the visual baseline. Public marketing and school website design use the same brand principles later, but their page-specific layouts remain to be designed.
