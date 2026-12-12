# School Admin roster table

- Date: 2026-12-13 (Asia/Shanghai)
- Agent: Codex
- Base: 407e3ee on feat/p2-family-demo-expansion

Use existing demo guardian, attendance and invoice fixtures for the roster columns. Keep edit and confirmed removal local to the demo roster.

## Verification

- Typecheck, lint and all 12 tests passed.
- Chrome exercised profile navigation, name editing, confirmed removal, and the second school on a 390 px viewport. Desktop and mobile captures are in output/playwright/student-roster-desktop.png and output/playwright/student-roster-mobile.png.
- Attendance includes present and late marks over the available demo history. Fee badges derive from the current invoice balance and amount paid. Additional portraits reuse existing synthetic demo assets.
- Preview: http://127.0.0.1:5173/demo/school-admin/students.
- Production build and Android asset sync passed.
