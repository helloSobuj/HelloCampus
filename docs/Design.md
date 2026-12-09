# HelloCampus — Design System

**Sequencing update (owner-approved, 9 December 2026):** Phase 0 initialization; Phase 1 shared design system; Phase 2 all role dashboards; Phase 3 module and plugin-store UI; Phase 4 public websites; Phase 5 complete interactive frontend review and partner presentation. Only after explicit frontend approval: Phase 6 managed Supabase foundation; Phase 7 authentication, RBAC/RLS and functional integrations; Phase 8 production readiness. During phases 0–5 use synthetic fixtures and typed mock adapters only; model tenant/role/plugin context for UX, not authorization. No live backend reads/writes, credentials, migrations, push delivery or payments. Architectural security and integration requirements below remain binding for backend and production stages.

**Version 1.0 · 9 December 2026.** The Lead Engineer approved the design direction and technical foundation at `7fccb74077384c5bce82d8eb5b8db947e04cd891`. The Project Owner approved its School Admin visual baseline.

## 1. Authority and reference

- Owner-approved inspiration: https://hellocampus-admin-studio.sobujhossen.chatgpt.site/
- On 9 December 2026 Playwright loaded the published School Admin overview (HTTP 200) in desktop Chrome on Windows. Measurements below use the English demo, default theme, CSS pixels, DPR 1 and loaded fonts. The mobile and tablet evidence uses resized browser viewports. The screenshots contain the reference site's demo content.
- This document supersedes the earlier instructions delegating design to Lovable. `context.md`, `PRD.md`, `MODULES.md` and `ARCHITECTURE.md` govern product scope and technical constraints. Latest owner decisions take precedence.
- Development sequence: initialization → shared design system → all role dashboards → module/plugin interfaces → public websites → frontend approval → real backend and security integration. No live backend calls, credentials or real school records in the frontend demo.

### Measured reference

| Feature | Desktop, 1440 × 900 | Tablet, 768 × 1024 | Mobile, 390 × 844 |
|---|---|---|---|
| Shell | Fixed 236 px rail, collapses to 70 px. Sticky 65 px top bar with workspace name, search, language, notifications and profile. | 192 px rail, 65 px header. School name truncates and the profile uses initials. | Sticky 62 px school header and fixed 60 px bottom tabs. Search is available in More. |
| Main content | Top/side padding 25/29 px. Attendance hero is 1146 × 184 px with a separate count panel at the right. | Top/side padding 25/19 px. Hero is 538 × 184 px. | Top/side padding 17/14 px and 92 px bottom space. Counts form a row below the percentage in a 362 × 203 px hero. |
| Metrics | Four equal columns, 12 px gaps, 119 px tall | Four columns, 12 px gaps, 131 px tall as labels wrap | Two columns, 8 px gaps, 95 px tall per tile |
| Analytics and feeds | 720/412 px cards, 14 px gap. Recent activity and upcoming events repeat the split below. | 307/217 px analytics cards. Attendance heading wraps, period selector truncates and date labels crowd together. | Single 362 px column in reading order. Activities and events follow the charts. |

The earlier draft estimated a 248/72 px rail, a 64 px bar and a 768 px mobile transition. Use the measurements above for shell comparisons. In particular, switching to bottom tabs at 768 px would remove the sidebar shown in the tablet capture. [Desktop](reference/phase-1/desktop.png) · [Tablet](reference/phase-1/tablet.png) · [Mobile overview](reference/phase-1/mobile.png) · [Lower mobile content](reference/phase-1/mobile-lower.png) · [Mobile More sheet](reference/phase-1/mobile-more.png)

| Extracted detail | Browser evidence |
|---|---|
| Reference palette | Root CSS declares canvas `#F0F4F2`, surface `#FFFFFF`, ink `#192E29`, muted `#536762`, subtle `#647972`, line `#DCE7E2`, forest `#112C28`, green `#116953`, lime `#D7F678`, mint `#DEEFE6` and amber `#EAB969`. The attendance hero computes to `#143B31`. Lime marks the active navigation item and the attendance figure. |
| Typography | CSS starts with Campus and CampusBangla. Chrome identified Noto Sans Display Bold on the English page title and Noto Serif Bengali Regular on the বাংলা control. Desktop title 37.44/40.44 px at CSS weight 780, tablet 29.6/31.97, mobile 25.12/27.13. Desktop hero figure 70.4 px, KPI figure 29.12 px, card title 18.4/22.08 px. Computed weights describe CSS requests. |
| Cards and controls | White KPI cards have a 1 px line, 13 px desktop radius (12 px mobile), tinted icon chip and contextual caption. Analytics cards use 18 px corners, a 1 px line and no box shadow. Desktop search is 158 × 40 px with 9 px corners. Mobile tabs carry a subtle upward shadow and translucent surface. |
| Chart and hero treatment | A single campus line illustration sits behind the attendance numbers. The seven-day trend uses a smoothed green line, pale area fill, horizontal grid, dashed period average and selected value marker. A native period selector switched to the previous seven school days. The desktop 142 px fee ring uses a conic gradient with green and amber segments, a centered percentage, adjacent amounts and a separate total-billed row. |
| Navigation and responsiveness | CSS has intermediate rules at 1090 and 950 px, a mobile rule at 760 px and narrow-screen adjustments at 365 px. Browser checks at 761 and 760 px confirmed the rail-to-tabs switch. Ctrl+K opened module search. More opened a dimmed bottom sheet with a close button, search and module links. |

## 2. Design principles

- Desktop: a calm, professional, minimal enterprise workspace; prominent numbers, informative graphs and concise copy. Use density where data requires it, not decorative clutter.
- Mobile: native-first interactions, top app bar, bottom navigation, safe-area-aware sheets and controls. Preserve all important workflows, not a shrunken desktop screen.
- Consistency: compose shared primitives and feature patterns; avoid independent styling systems for roles, schools or plugins.
- Data visualization must communicate operational meaning, with readable labels and accessible text equivalents.
- Distinguish provider branding from school branding; tenant color and logo are configurable without changing core layouts or semantics.

## 3. Proposed foundation tokens (pending visual validation)

**Approved for implementation.** Keep the official HelloCampus logo and provider palette. Use the measured forest/lime palette for the first sample school, with the measured card radii, grid gaps and heading hierarchy as the baseline. The table below records the original provider defaults and system proposals. The implemented school tokens and comparison notes are in section 10.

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
| `font-en` | Noto Sans Display for the school baseline, with system sans-serif fallback |
| `font-bn` | Tiro Bangla from Google Fonts (required) |
| `type` | 12–14 px metadata, 14–16 px body, 18–20 px section title, 24–32 px page title/KPI; adapt Bangla line-height |
| `motion` | 120–200 ms for UI transitions; respect prefers-reduced-motion |

Implement semantic CSS custom properties with Tailwind mapping if used. Preserve semantic success/warning/danger distinctions across tenant themes. Validate WCAG AA contrast, including text on tenant-colored controls; provide safe fallback, theme preview and reset. Use a single consistent outline icon set (Lucide proposed). Avoid unapproved gradients or ornamental elements. Use official SVG at `assets/HelloCampus.svg`.

## 4. Responsive application shell

### Desktop

Build a collapsible left sidebar with school identity, Workspace and School operations groups, a persistent active state and accessible names in compact mode. Use the measured 236/70 px rail and 65 px header as desktop targets. Keep search, language, notifications and profile controls stable as the rail changes. Allow content height to grow with translations.

### Mobile

Use Home, Students, Attendance, Fees and More as the initial School Admin tabs. Future roles select destinations from a typed route registry. Start with the measured 760 px mobile transition, two-column KPI grid and stacked analytics. Allow for safe-area insets and at least 44×44 CSS px interactive targets. The measured mobile language button is 40×42 px, so allow a larger hit area. Verify keyboard, scrolling and Android back handling when a device is available.

## 5. School Admin reference dashboard

Preserve the observed information hierarchy:

1. School overview with date and academic session.
2. Today's attendance summary: percentage, comparison and present/late/absent breakdown.
3. Four KPI tiles: students, teachers, fees collected, admissions to review.
4. Attendance trend (daily series and period selection) and fee collection (collected/outstanding/total).
5. Recent activity and upcoming events with links to deeper views.

Workspace contains Overview, Students, Teachers and Admissions. School operations contains Attendance, Fees & accounts, Academics and Notices. All modules and Settings sit at the foot of the rail. Use the observed trend and fee ring for the first dashboard with synthetic figures, explicit periods and reconciled totals. See `MODULES.md` for the full catalogue.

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

## 9. Phase 1 visual baseline

[Phase 1 implementation plan and proposed folder architecture](Phase-1-plan.md). Begin HC-P1-002 after lead review. Compare the first implementation to the captured viewports and submit any intentional differences for owner visual review.

- Create one shared token/theme layer and component catalogue under the agreed `src/shared/` structure; use a component showcase route for review.
- Rebuild the School Admin reference as the first visual baseline before extending all role dashboards.
- Compare against owner-provided screenshots/source at 360/390, 768, 1280 and 1440 px; check navigation collapse and mobile tabs, theme changes, Bangla/English, keyboard access, charts and realistic data.
- Verify visual consistency across roles and modules, functional mock navigation and forms, build/type checks, no unintended horizontal overflow, no live backend access and no real personal data.
- Record screenshot comparisons and exceptions; update tokens and component decisions in this file. Only mark v1.0 after owner approves the visual baseline. Public marketing and school website design use the same brand principles later, but their page-specific layouts remain to be designed.

## 10. First implementation

- `/demo/school-admin` composes the attendance hero, KPI grid, trend, fee ring, activity and events through the shared workspace shell. `/showcase` exercises typography, actions, form validation, overlays, feedback, charts and a filterable table.
- `src/shared/theme` owns semantic values and tenant contrast validation. The default theme uses forest and lime. The alternate synthetic school uses indigo and lilac. The School Admin Settings screen and component showcase reuse the accent form. School changes are scoped to the current demo session. Noto Sans Display ships as a local Latin variable subset. Tiro Bangla supplies Bangla and the taka glyph. License notices ship in `public/licenses`.
- The desktop shell follows the measured rail and header widths. The original provider logo sits on a white backing to keep its official colors legible. The attendance motif is newly drawn. At 768 px the rail and four KPI tiles are retained, with the analytics cards stacked. The mobile layout retains the measured bottom tabs, two KPI columns and stacked content. Playwright uses desktop Chrome viewports to compare these layouts.
- Native selectors provide keyboard access to chart periods. A chart disclosure exposes every date and value in a labeled table. On mobile it also offers a date selector. Both schools use the same calculation rules for attendance and fees. The showcase can simulate loading, empty, error and successful reads.

| Viewport | Reference | Implementation |
|---|---|---|
| Desktop · 1440 × 900 | [Capture](reference/phase-1/desktop.png) | [Overview](visual-review/phase-1/desktop.png) |
| Tablet · 768 × 1024 | [Capture](reference/phase-1/tablet.png) | [Overview](visual-review/phase-1/tablet.png) |
| Mobile · 390 × 844 | [Capture](reference/phase-1/mobile.png) | [Overview](visual-review/phase-1/mobile.png) · [Lower content](visual-review/phase-1/mobile-lower.png) · [More sheet](visual-review/phase-1/mobile-more.png) |
| Small mobile · 360 × 800 | — | [English](visual-review/phase-1/mobile-360.png) · [Bangla](visual-review/phase-1/mobile-bangla.png) |
| Showcase · 1440 × 900 | — | [Component examples](visual-review/phase-1/showcase.png) |

## 11. Provider workspace

The Lead Engineer and Project Owner approved the Super Admin baseline at `acb78918f30ccc3ffe158fdd2ad9580f28663f75`. Subscription prices and provider revenue in this demo are illustrative.

The Super Admin overview uses the shared shell, metric cards, trend chart, distribution list, tables, badges and dialogs. It uses official navy `#0A0B28` for the sidebar and overview banner and official blue `#0448EF` for actions, chart marks and active navigation. Provider and school routes apply their own theme values. Desktop pairs the chart with plan distribution and the registration table with plugin adoption. At tablet and mobile sizes these sections stack, with mobile navigation for Home, Schools, Subscriptions, Support and More.

Account → Switch demo role opens the role picker. School workspaces show a separate school picker. Planned roles show their own navigation and an explicit dashboard status. Provider actions are marked as simulations and use the current browser session.

| Preview | Capture |
|---|---|
| Super Admin desktop · 1440 × 900 | [Overview](visual-review/phase-2/provider-desktop.png) · [Operations](visual-review/phase-2/provider-operations.png) |
| Super Admin tablet · 768 × 1024 | [Overview](visual-review/phase-2/provider-tablet.png) |
| Super Admin mobile · 390 × 844 | [Overview](visual-review/phase-2/provider-mobile.png) |
| Super Admin small mobile · 360 × 800 | [English](visual-review/phase-2/provider-small-mobile.png) · [Bangla](visual-review/phase-2/provider-bangla.png) |
| Approved School Admin regression | [Desktop](visual-review/phase-2/school-desktop.png) · [Tablet](visual-review/phase-2/school-tablet.png) · [Mobile](visual-review/phase-2/school-mobile.png) · [New role picker](visual-review/phase-2/school-role-switch.png) |

## 12. Academic workspaces

- **Principal** leads with institutional monitoring. Attendance and finance reconcile with the starting school snapshot. Class performance compares three sampled sections by assessment term. Approvals, operational alerts, exams and events support school-wide review.
- **Teacher** leads with a daily schedule and quick attendance action. The schedule filters by day and assigned section. Homework submissions and pending marks have their own review queues. Calendar and notices follow the teacher's assigned sections and subjects.
- **Class Teacher** leads with the assigned section and live demo attendance counts. The roster filters by name, roll and status. The dashboard includes absence and late alerts, class results, homework completion, leave requests and a guardian draft preview.

All three use the current school's theme, the shared shell and locally bundled English and Bangla typography. Review layouts stack on tablet and mobile and retain the role-specific bottom tabs. The provider's prices and the academic financial figures are illustrative. The dashboard previews use a fixed sample school day and changes last for the current browser session. The approved School Admin and Super Admin layouts were checked against their saved captures.

| Role | Desktop · 1440 px full page | Tablet · 768 × 1024 | Mobile · 390 × 844 | Bangla · 360 × 800 |
|---|---|---|---|---|
| Principal | [Desktop](visual-review/phase-2-academic/principal-desktop.png) | [Tablet](visual-review/phase-2-academic/principal-tablet.png) | [Mobile](visual-review/phase-2-academic/principal-mobile.png) | [Bangla](visual-review/phase-2-academic/principal-bangla.png) |
| Teacher | [Desktop](visual-review/phase-2-academic/teacher-desktop.png) | [Tablet](visual-review/phase-2-academic/teacher-tablet.png) | [Mobile](visual-review/phase-2-academic/teacher-mobile.png) | [Bangla](visual-review/phase-2-academic/teacher-bangla.png) |
| Class Teacher | [Desktop](visual-review/phase-2-academic/class-teacher-desktop.png) | [Tablet](visual-review/phase-2-academic/class-teacher-tablet.png) | [Mobile](visual-review/phase-2-academic/class-teacher-mobile.png) | [Bangla](visual-review/phase-2-academic/class-teacher-bangla.png) |
