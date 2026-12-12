# School Admin English typography

- Date: 2026-12-13 (Asia/Shanghai)
- Agent: Codex
- Branch: feat/p2-family-demo-expansion
- Starting commit: d91ecac

Use Manrope for English UI text and Fraunces for headings in both School Admin themes. Keep the Original theme's Manrope-only preview and the Bangla typeface.

## Verification

- Lint, typecheck, 12 tests, production build and Android asset sync passed.
- Chrome loaded the bundled fonts in Original and Blue Glow at 1440 and 390 px. Tiro Bangla still rendered headings in Bangla. Both viewport widths stayed within the page bounds.
- Verified the Original theme's English font selector switches between the default pairing and Manrope only.
- Captures: output/playwright/school-admin-fonts-desktop.png and output/playwright/school-admin-fonts-mobile.png.
- Preview: http://127.0.0.1:5173/demo/school-admin.
