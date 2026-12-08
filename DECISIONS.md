# Engineering decision log

| ID | Status | Decision |
|---|---|---|
| ADR-001 | Owner approved | GitHub canonical repository; ChatGPT leads, owner coordinates, VS Code Codex implements; Codex Cloud and ChatGPT Work support. Lovable is not primary. |
| ADR-002 | Owner approved | Frontend-first; design system then all role dashboards, module/plugin UI, public websites, frontend approval, then backend. |
| ADR-003 | Owner approved | React/TypeScript, Capacitor Android-first, managed Supabase/Postgres, Cloudflare hosting/R2, OpenRouter server-side; no local Supabase or Lovable Cloud. |
| ADR-004 | Owner approved | Approved inspiration is ChatGPT Sites admin studio; reusable components, school theme, Tiro Bangla and native-style mobile. Exact tokens remain draft. |
| ADR-005 | Lead proposal | Vite + npm lockfile + Tailwind + TanStack Query + React Router; confirm compatible versions in scaffold and report deviations. |
| ADR-006 | Lead decision | Root operational files and docs/ technical references; historical Lovable instructions archived; scoped branches and review before merge. |
| ADR-007 | Lead decision | Typed mock adapters and synthetic data; frontend role/tenant/plugin switches for demo only, never proof of authorization. Real enforcement gated by backend phases. |

All material changes need explicit owner approval. No production deployment or database changes authorized by this record.
