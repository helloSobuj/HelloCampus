# HelloCampus handoff

- Phase 2, HC-P2-003, Family Dashboards and Demo Data Expansion
- Branch **feat/p2-family-demo-expansion**
- Base **bdc56ef1dbfc0107aa5a5334527c674deb354e5c**, the existing academic feature head
- Last completed checkpoint **B**, deterministic school data foundation and live roster preview. Implementation commit **820206b94c52fcd0924fe5de257ee94a7606280a**.
- Session [development log](logs/2026-12-09-hc-p2-003-codex.md)

## Current state

A committed the portable agent instructions, handoff and log workflow at d971519. B added tenant-scoped records for Dhaka and Meghna and switched Students to the full roster with localized search, section filtering and pagination. The planned family routes remain in the role registry. There is no uncommitted implementation intended at closeout. Run git status --short to identify later edits before starting.

## Pending work in order

1. C. Implement the Guardian workspace at /demo/guardian. Build a typed mock projection using the tenant and actor from dashboardKey. Use the guardian links in src/adapters/demo-school-data.ts to project a combined family view and the selected child. Add leave and teacher message previews. Verify an unrelated or other-tenant child ID cannot participate.
2. D. Implement the Student workspace at /demo/student. Use the dataset's studentActor and return only that student's records and school/section announcements.
3. E. Expand the existing provider adapter and UI. Retain 24 or more schools and distinguish the two populated schools from provider-only summaries. Fill out subscription, transaction, support, plugin and user/usage detail records and previews. Label prices illustrative.
4. F. Build School Admin previews by consuming the shared records. Move the Teachers UI to full staff records and give primary modules search, filters, details and simulated actions. Keep production module implementation in Phase 3.
5. G. Verify both languages, mobile and desktop, teacher/guardian/student switch behavior and existing baselines. Capture screenshots and run web checks and Android asset sync.

## Known limitations and decisions

HC-P2-002 is implemented on the academic branch and still awaits Lead Engineer review. The family feature branch starts from that implementation for reuse. The academic walkthrough retains its three sample sections and eight sampled students per section so its existing actions and views remain familiar. The larger roster shares the sample IDs and baseline roll status. Phase 2 session mutations still live in the academic service, so later family and admin projections need a shared path for reading those changes. The provider and Teachers previews still use their existing view-specific records. Native Android compilation and installation remain pending SDK/device verification.

## Commands and actual results

- npm run typecheck, npm run lint, npm test (12 passed) and npm run build passed.
- npm run android:sync passed. The synced Android and production web index files had the same SHA-256.
- Chrome with Playwright checked the 1,248-student roster at 1440 × 900 and the 840-student roster at 390 × 844. Pagination, empty search results, a section filter, tenant URL selection and language switching worked. The Bangla mobile page fit the viewport and emitted no page errors.
- Screenshots are local and ignored by Git at output/playwright/family-students-desktop-en.png and output/playwright/family-students-mobile-bn.png.
- Pushed checkpoints A and B to the private GitHub task branch. The existing Super Admin, School Admin, Principal, Teacher and Class Teacher routes also rendered in Chrome without page errors.

## Local preview

Run npm ci if dependencies are absent, then npm run dev. The default dev URL is http://localhost:5173. For the production build, run npm run build then npm run preview. The verified production route is http://127.0.0.1:4173/demo/school-admin/students, with ?tenant=meghna for the second school. Other routes include /superadmin, /demo/school-admin, /demo/principal, /demo/teacher and /demo/class-teacher.

## Next agent

Read AGENTS.md, verify the branch and working tree and open a new session log. Start checkpoint C using the shared dataset and existing workspace shell. Keep family mock actions scoped to tenant and actor. Complete and log verification before committing and starting checkpoint D. Leave main for Lead Engineer review.
School Admin design follow-up started from 507a76d. Existing untracked design assets preserved.

The School Admin design follow-up is ready for owner review. The local preview is http://127.0.0.1:4173/demo/school-admin. Choose English font in Settings to preview Manrope. The Dhaka tenant uses the supplied crest and Meghna uses a monogram. Teacher roll call is scoped to school and demo date in the browser session. Lint, typecheck, 12 tests, build, Android sync and desktop/mobile Chrome verification passed. [Design follow-up log](logs/2026-12-09-school-admin-design-codex.md)
School Admin analytics reference follow-up started at fec1bea. Scope is the overview chart composition and presentation.

The School Admin overview now groups seven analytics cards in the order of the owner reference. Monthly fee history is illustrative and December reconciles with the school ledger. Invoice status uses the full school fixture. The local preview remains http://127.0.0.1:4173/demo/school-admin. Lint, 12 tests, typecheck, build, Android sync and Chrome checks passed. [Analytics session log](logs/2026-12-09-school-admin-analytics-codex.md)
School Admin chart interaction and spacing follow-up started from b216bc2. Existing untracked assets preserved.

The chart-interaction follow-up is ready for review at http://127.0.0.1:4173/demo/school-admin. Overview cards have wider gutters, and Teacher Attendance, Recent Activity and Coming Up share the final desktop row. Chrome checked all seven charts, pointer and keyboard selection, Bangla touch and mobile stacking. Lint, 12 tests, typecheck, build and Android sync passed. [Interaction session log](logs/2026-12-09-school-admin-chart-interactions-codex.md)
Blue Glow theme experiment started from 7992b33. Existing untracked design assets preserved.

Blue Glow is available from the floating switch on the School Admin dashboard at http://127.0.0.1:4173/demo/school-admin. Original remains the default. The switch remembers each school's choice within its browser session. The experiment uses the supplied tokens and shared workspace. Lint, 12 tests, typecheck, build, Android sync and Chrome verification passed. [Theme guidance](docs/Blue-Glow.md) · [Session log](logs/2026-12-09-school-admin-blue-glow-codex.md)
School Admin chart tooltip follow-up started from a454cb2.
School Admin overview graphs now show values in plot tooltips through hover, keyboard focus and touch. The preview remains http://127.0.0.1:4173/demo/school-admin. Lint, 12 tests, typecheck, build, Android asset sync and Chrome verification passed.

School Admin Recharts redesign started from d0c0f67. Scope is the seven overview plots and the shared School Admin attendance trend.

The seven Recharts plots are ready at http://127.0.0.1:5173/demo/school-admin. Chart colors follow the system preference and work in Original and Blue Glow. See [the session log](logs/2026-12-13-school-admin-recharts-codex.md) for verification.

School Admin day chart palette fix started from dd2dd75.

The School Admin charts now inherit the dashboard color scheme. Chrome confirmed white chart surfaces in Original and Blue Glow with the system set to dark. See [the session log](logs/2026-12-13-school-admin-day-charts-codex.md).

School Admin English typography update started from d91ecac.

School Admin now uses Manrope for English UI text and Fraunces for headings in Original and Blue Glow. Settings retains the Manrope-only preview for Original. See [the typography session log](logs/2026-12-13-school-admin-fonts-codex.md).

School Admin roster table update started from 407e3ee.

The School Admin roster now shows photo, name, ID, class and section, guardian, attendance, fees, daily status, and row actions. Edit and confirmed removal apply to the mounted demo roster. See [the roster session log](logs/2026-12-13-school-admin-roster-codex.md).

School Admin student toolbar and card view started from 79fe0e6.

Students now has a single roster toolbar and list/card views. Both share search, class-section and fee filters, sorting, pagination, and row actions.

Student roster grouping and mobile list follow-up started from 896e9a8. List and card presentations now group students by class and section, and mobile list mode uses compact identity rows with an expandable details panel. See [the mobile roster session log](logs/2026-12-13-student-mobile-grouping-codex.md). Typecheck, lint and production build passed.

