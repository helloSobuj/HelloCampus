# Student roster views

- Date: 2026-12-13 (Asia/Shanghai)
- Agent: Codex
- Base: 79fe0e6

Add a single toolbar for search, filters, sorting, and switching views. Both views share the same records, pagination and demo actions.

## Verification

- Chrome confirmed that the roster caption is visually hidden, search and sorting work in cards, and fee filtering carries across views. The toolbar stayed on one row at 360 px.
- Typecheck, lint, all 12 tests, production build and Android asset sync passed.
- Captures: output/playwright/student-toolbar-desktop.png and output/playwright/student-cards-mobile.png.

