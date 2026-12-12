# School Admin Recharts redesign

- Date: 2026-12-13 (Asia/Shanghai)
- Agent: Codex
- Branch: feat/p2-family-demo-expansion
- Starting commit: d0c0f67. Existing untracked design assets are outside scope.

Recharts will own seven responsive plots backed by existing fixture data. Chart interactions stay local. Data disclosures provide a text alternative, and chart tokens support system light and dark preferences.

## Implementation and evidence

- Converted the seven overview charts and the School Admin attendance trend to Recharts. Data, route and dashboard-grid ownership stayed in the existing modules.
- Added floating plot tooltips, text disclosures for Cartesian charts, and invoice status buttons for keyboard access to the donut. Recharts respects reduced motion.
- `npm run typecheck`, `npm run lint`, `npm test` (12 passed), `npm run build` and `npm run android:sync` succeeded.
- Chrome rendered seven plots at 1440 px. Verified pointer, keyboard and 390 px touch interactions, the previous attendance period, Bangla and Blue Glow. The checked dark mobile viewport had no horizontal overflow and the preview emitted no uncaught page errors.
- Local captures: output/playwright/recharts-desktop.png and output/playwright/recharts-mobile-dark.png.
- Preview: http://127.0.0.1:5173/demo/school-admin.
