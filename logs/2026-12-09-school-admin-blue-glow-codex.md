# School Admin Blue Glow experiment

- Date: 2026-12-09, Asia/Shanghai
- Agent: Codex
- Task: HC-P2-003 School Admin design experiment
- Starting commit: 7992b33
- Scope: Alternate token-driven theme, floating toggle and comparison guidance.

Added School Admin theme switching with per-school session storage and a scoped Blue Glow token layer. The supplied external reference URL was inaccessible through browsing, so implementation used the supplied design brief and existing HelloCampus components. Documented tokens, states, content and testable acceptance.

- npm run lint, npm test (12 tests), typecheck, build and npm run android:sync passed.
- Chrome verified keyboard and touch, tenant and role scope, reload, Original restoration, Manrope and Tiro Bangla, reduced motion, chart interaction and the teacher attendance dialog.
- Representative normal-text contrast ratios measured 14.98:1, 6.24:1, 17.31:1 and 10.49:1.
- Mobile switch cleared bottom navigation with no page overflow at 320 px and 390 px.
- Screenshots: output/playwright/school-admin-blue-glow-desktop.png and output/playwright/school-admin-blue-glow-mobile.png.
- Next: owner visual comparison. Commit reference: git log -1 -- logs/2026-12-09-school-admin-blue-glow-codex.md.
