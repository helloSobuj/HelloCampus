# Progress log

## 2026-12-09 — Phase 0
- Owner-approved frontend-first, dashboard-first direction documented.
- Existing 13 project Markdown references reviewed; original logo retained; previous Lovable workflow archived.
- Repository initially contained a two-line README on main at 99372c95eb78cd4ed1de66dc890b24fecfe9653e.
- Documentation baseline prepared. Commit and verification evidence reported by lead separately; no application code or local build exists yet.
- Next: HC-P0-002 local scaffold in VS Code Codex, then lead review.
- Open: exact visual design tokens and responsive behavior need screenshots/source and owner approval; no live backend/schema verification performed.

### HC-P0-002 — Frontend initialization

- Branch `feat/p0-frontend-scaffold` from documentation baseline `dc4ca4b`. The placeholder loads the official SVG and a synthetic school context. English and Bangla copy are typed, and the Tiro Bangla font is bundled locally.
- Verified on Windows with Node.js 24.19.0, npm 11.17.0, Git 2.49.0.windows.1 and JDK 21.0.1. React and React DOM 19.3.1 are paired with React Router 8.5.3 and TanStack Query 5.108.7. Vite 8.4.2 pairs with its React plugin 6.3.1 and Tailwind CSS and the Vite plugin 4.3.5. TypeScript 6.0.3 fits typescript-eslint 8.75.0 and ESLint 10.16.0. Node's test runner executes the TypeScript smoke tests without a separate test framework.
- Passed `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` (2 tests), `npm run build` and `npm audit --audit-level=high` (0 findings). Exact dependency and type package versions are in `package.json` and `package-lock.json`.
- `npm run dev -- --host localhost --port 5173 --strictPort` and `npm run preview -- --host localhost --port 4173 --strictPort` both returned HTTP 200. Playwright verified the production preview in Chrome at 1440×900 and 390×844. The logo loaded, the language switch worked by keyboard in both directions, the focus indicator was visible, Tiro Bangla loaded, the mobile layout fit the viewport, and the browser reported zero errors or warnings. Local screenshots are `output/playwright/desktop-en.png` and `output/playwright/mobile-bn.png`.
- Capacitor Core, CLI and Android 8.6.3 share the same release and use the documented API 36 Android toolchain. `cap add android` generated the project and `npm run android:sync` copied the production build to Android successfully. The web and Android copies of `index.html` had identical SHA-256 hashes. The temporary package is `bd.com.hellocampus.demo`, with minimum API 24. No configured Android SDK or `adb` was found in the checked locations, so the APK build, instrumentation test and device installation remain unverified.
- Next is HC-P0-003 lead review of the initialization branch.

### Phase 0 closeout

The owner confirmed that the lead passed the source review for `d937622b5e95df3fc210e88380ab58df9ed18dd0`. Local and remote scaffold heads matched. Main fast-forwarded from `dc4ca4bf8c093a26535858cba82b785521f7692f` to that exact commit with no conflicts. Typecheck, lint, both smoke tests and the production build passed again during closeout. Android asset sync passed during initialization. Native compilation, instrumentation and device installation still require verification with a configured Android SDK.

### HC-P1-001 — Reference inspection and plan

Preparation branched from Phase 0 closeout `e69bf72a741e9f531074a34cd26baeecfe45a7f5` on main. Playwright inspected the published English overview in Chrome and captured desktop, tablet, mobile, lower mobile content and the More sheet. CSS measurements and font inspection supersede the earlier text-only estimates. The lead can review the [findings and screenshots](docs/Design.md#measured-reference) and [implementation plan](docs/Phase-1-plan.md). Theme, typography and tablet adaptations await review before implementation.

### HC-P1-002 — Implemented, pending visual approval

- The lead approved HC-P1-001 at `693714bb2dc684b007d80746ee1f239eb7cf7a8a`. The feature branch now includes the shared design system, School Admin overview and component showcase. School Settings validates an accent for each synthetic school in the current session. The showcase exercises the same form, localized controls, tables, charts and data states.
- `npm run typecheck`, `npm run lint`, `npm test` (5 tests), and `npm run build` passed. `npm run android:sync` passed and the copied Android index matched the production index by SHA-256. The existing Android SDK limitation still applies to native build and device verification.
- Playwright on the local production build passed at 1440 × 900, 768 × 1024, 390 × 844 and 360 × 800. It also checked responsive boundaries, 200% text at 360 px, keyboard focus and dialog dismissal, locale and theme switching, per-school accent isolation, module search and navigation, attendance periods and dates, and demo data recovery. The browser reported zero errors and made only local requests. [Visual review captures and comparison notes](docs/Design.md#10-first-implementation)

### Phase 1 closeout

The Lead Engineer approved the design direction and technical foundation and the Project Owner approved the School Admin visual baseline at `7fccb74077384c5bce82d8eb5b8db947e04cd891`. The local and remote feature heads matched the approved commit. Main fast-forwarded from `e69bf72` to the reviewed commit without conflicts. Design.md v1.0 records the approved baseline.

### HC-P2-001 — Lead and owner approved

The Lead Engineer approved commit `acb78918f30ccc3ffe158fdd2ad9580f28663f75` and the Project Owner approved its Super Admin visual baseline. Local and remote feature heads matched. Main fast-forwarded from `95bfdea` to the approved commit.

- Phase 2 branched from the Phase 1 completion commit `95bfdea561ddbbc121c6330f8863965539418df2`. The role registry drives one workspace shell for Super Admin and the school roles. A school context must resolve its role and tenant before rendering. An invalid selection returns a recovery screen. Query keys include workspace scope, provider or tenant ID, role and actor ID. The typed translation catalogue supplies English and Bangla across both workspaces and the showcase.
- `/superadmin` displays the synthetic provider snapshot with 24 schools, including 20 active and 4 inactive, 18,599 students, 23,993 user accounts and ৳1,80,500 monthly recurring revenue. Registrations, plan counts, revenue and growth derive from the same fixtures. Registration, ticket resolution and alert acknowledgement simulations update the provider session. School preferences use their own session state.
- `npm run typecheck`, `npm run lint`, `npm test` (6 passed), production build and `npm run android:sync` passed. The synced Android index matches the web build by SHA-256. Native build and device verification remain pending the Android SDK.
- Playwright verified English and Bangla, the role and tenant pickers, invalid context recovery, school-theme isolation, provider branding, navigation, chart counts, filter results, keyboard focus, and simulated actions. At 1440 × 900, 768 × 1024 and 390 × 844, fewer than 0.02% of School Admin pixels differed from the approved captures by more than 10 in any RGB channel. The provider also fit at 360 × 800. [Visual evidence](docs/Design.md#11-provider-workspace)

### HC-P2-002 — Implemented, pending Lead Engineer review

- The academic branch starts at the Super Admin approval commit `db28b52e72057aa9558aad702c81636e9d353962`. Principal, Teacher and Class Teacher have distinct dashboards, role navigation and English and Bangla copy. The general Academics module shows a preview label while the dashboard workflows work with the demo fixture.
- Each tenant has linked sections, student rolls, teachers, subject assignments, lessons, homework, marks, events and approvals. Teacher projections use the assigned lessons and subjects. Class Teacher receives a single section, its roster and its requests and notices. Principal receives institution aggregates and three sample sections for comparison. A simulated roll-call change updates the three academic views for that school. Teacher reviews, approvals and guardian drafts stay in the browser session.
- `npm run typecheck`, `npm run lint`, `npm test` (9 passed), production build and `npm run android:sync` passed. The Android index matches the production index by SHA-256. APK compilation and device verification remain pending SDK setup.
- Playwright checked each dashboard at 1440 × 900, 768 × 1024 and 390 × 844, plus Bangla at 360 × 800. It exercised schedule days and sections, assessment periods, roster search and status filters, role and tenant switching, attendance reconciliation, task review, principal and leave approvals, and the guardian draft dialog. School Admin and Super Admin each matched their saved desktop, tablet and mobile captures within 10 levels per RGB channel for every pixel. Browser requests stayed local. [Academic visual evidence](docs/Design.md#12-academic-workspaces)

## HC-P2-003 — School Admin roster and profiles

- The roster keeps its desktop columns and shows name, photo, class, roll and attendance in a compact layout on narrow screens. Each name and photo opens a school-scoped demo profile with room, attendance and term results. Portraits are generated demo assets.
- Passed `npm run typecheck`, `npm run lint`, `npm test` (10 tests) and `npm run build`. Chromium checks at 1440 and 360 px covered link activation, reload, browser Back, rejection of a profile ID from another school and localized roll search in Bangla.

## HC-P2-004 — School Admin teacher roster and profiles

- Added a searchable, subject-filtered roster with generated demo portraits. Teacher names and photos open profiles for the current school with subjects and assigned sections from the academic fixtures.
- Passed `npm run typecheck`, `npm run lint`, `npm test` (10 tests) and `npm run build`. Chromium checks at 1440 and 360 px covered photos, both profile link targets, reload, Back, school isolation, Bangla search, subject filtering and the Students roster.

## HC-P2-005 — School Admin attendance

- Added student roll call with school-scoped, date-specific demo marks saved in browser session storage. Filters cover class/section, date and saved status. Summary cards cover the selected date and class, and exports contain the filtered rows.
- Added UTF-8 CSV and downloadable, paginated A4 PDF reports. PDFs use browser-rendered text as images to preserve Bangla typography. The tab retains the school-wide sample history as a separate view.
- Passed typecheck, lint, all 10 tests and the production build. The dependency audit reported zero vulnerabilities. Chromium at 1440 and 360 px verified edits, save, reload, school isolation, class/date/status filters, filtered CSV, and English and Bangla PDF downloads.

### HC-P2-005 layout follow-up

- Simplified School Admin headers and removed back links from the admin tabs and roster profiles. Attendance uses a single filter and export row, native icon radios with immediate session saves, and a donut summary with the assigned class teacher.
- Verified desktop and 360 px mobile layouts in Chromium, including Bangla, keyboard radio changes, filtered CSV/PDF downloads, school isolation, and student and teacher profile navigation with browser Back.

- Updated mobile roll call with the date beside the title, class chips, and one-line student rows with four status buttons. Tapping the selected status again clears it. Verified 320, 357 and 390 px widths, Bangla, CSV, profile navigation, and desktop keyboard radios.
