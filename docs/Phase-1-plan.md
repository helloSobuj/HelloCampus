# Phase 1 implementation plan

**HC-P1-001 · Draft for Lead Engineer review.** HC-P1-002 begins after plan review. Its deliverables are the shared design system, a component showcase and one School Admin dashboard. Owner visual approval closes the phase. Measurements and comparison images are in [Design.md](Design.md#measured-reference).

## Proposed component ownership

Build inside the existing React, TypeScript, Vite, Tailwind, React Router, Query and Capacitor project. Paths below are proposed. Introduce a folder when its first consumer lands.

| Path | Owns | First consumer |
|---|---|---|
| `src/app/` | Providers, lazy routes, locale selection and composition of a role's navigation and tenant theme | App shell and proposed demo routes `/showcase` and `/demo/school-admin` |
| `src/core/` | Typed demo context, role and tenant identifiers, dashboard service and period contracts | Query keys scoped by demo tenant, role and period |
| `src/adapters/` | Deterministic synthetic records and adapters for populated, empty, delayed and failed responses | Showcase controls and School Admin overview |
| `src/shared/theme/` | Semantic CSS properties, Tailwind mappings, validated school theme input and defaults | Shared UI and school-scoped shell |
| `src/shared/i18n/` | Expand the existing typed messages, language tags, date, number and BDT formatting | Both routes and chart summaries |
| `src/shared/ui/` | Button, IconButton, Field, Select, Card, Badge, Dialog, Sheet and inline feedback. Keep native inputs and labels. | Showcase, filters, search and More |
| `src/shared/layout/` | AppShell, Sidebar, TopBar, BottomTabs, PageHeader and responsive grids. Navigation entries carry stable ids, labels, icons and destinations. | School Admin shell |
| `src/shared/data-display/` | MetricCard, DataTable, TrendChart, DonutSummary and feed rows. Props supply labeled values, units, periods and callbacks. | Showcase and overview |
| `src/modules/school-admin/` | Compose the overview, dashboard queries and domain labels. Supply the chart series, totals and activity items. | School Admin route |
| `src/app/showcase/` | Examples with locale, theme, viewport and data-state controls | Lead and owner review |

Platform owns provider-specific features and branding. Keep the original SVG in `assets/`. Theme input comes from local fixtures for this phase. Provider SDKs and credentials have no role in these components.

## Build sequence and acceptance

1. **Foundation and typography.** Map reference primitives to canvas, surface, border, text, muted text, nav surface, nav active, accent/on-accent, focus and chart series tokens. Keep semantic success, warning and danger independent of tenant accent. Apply a validated theme at the school shell root. Reject invalid colors, select a contrasting foreground, and fall back to the documented default pair if a combination fails. Exercise two synthetic school themes, switch back and verify the provider logo and neighboring preview. Bundle Tiro Bangla locally, set the document language, and compare long Bangla labels, mixed-script numerals and English headings against the reference at normal and enlarged text sizes.
2. **Primitives and showcase.** Build button emphasis and icon-only variants, labeled fields with hints and validation, select, card header/body/footer, status messages and modal surfaces. The showcase must demonstrate default, hover, focus, pressed, disabled, pending, empty, error with retry and confirmed success where applicable. Keep focus visible during updates, associate field errors with their input, announce asynchronous feedback once and respect reduced motion. Verify keyboard entry, Escape dismissal, focus containment and return to the opener.
3. **Responsive shell.** Drive desktop and mobile navigation from one School Admin route map. Implement expanded and compact desktop rails, active route semantics, keyboard-accessible compact labels, sticky header, search shortcut and language control. On mobile keep school identity in the header, five reachable tabs and secondary destinations in More. Reserve bottom space for tabs and device insets. Inside a sheet, scroll its contents independently and preserve focus and page scroll on close. Preview each proposed destination in the showcase or give it an explicit demo state.
4. **Data display patterns.** Build labeled KPI tiles, a table with scoped headers and a narrow-width strategy, and text-equivalent chart presentations. Support keyboard operation for selectable periods/days, a period-average line, selected value, labeled fee segments and a billed-total footer. Derive percentages, average and totals from the same fixture records. Define whether late students count towards attendance. Handle a zero denominator as unavailable, an empty period as empty, and a failed read with retry. Use the existing stack and simple SVG/CSS for these two charts. Review a library separately if later chart requirements justify one.
5. **School Admin visual baseline.** Assemble the school/date/session header, attendance hero, four KPIs, attendance trend and fee breakdown, then recent activity and upcoming events. Use an original, low-contrast campus motif in the hero if approved. Keep surface borders, metric captions, wide analytics column and accent placement aligned with the reference. Preserve the two-column mobile KPI grid. At tablet width, prioritize legible axis labels and localized controls: first space or thin displayed date ticks while retaining every accessible value, then stack analytics if content still collides. Document the visual difference with a comparison capture.
6. **Review and handoff.** Capture matched screenshots at 1440×900, 768×1024 and 390×844 at the same scroll position and fixture state. Compare rail/header geometry, type hierarchy, gaps, card proportions and mobile reading order. Also test 360 and 1280 px, both sides of 760 px, enlarged text, both languages and theme switching. Verify visible focus, skip link, meaningful landmarks, accessible chart alternatives, 44 px targets, text contrast (4.5:1 for normal text and 3:1 for large text), and control/focus contrast (3:1). Check horizontal overflow, empty/error recovery, dialog dismissal and restored focus. Run typecheck, lint, tests, production build and Android asset sync. Record device-only gaps separately until an SDK and device are available.

## Decisions for review

Approve the forest/lime sample-school theme, the English font choice, the original hero treatment and the tablet readability adjustment before establishing the visual baseline. Record accepted differences with the comparison images in Design.md. Keep the complete role catalogue, real authentication, backend integrations and public sites in their assigned roadmap phases.
