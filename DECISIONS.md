# Engineering decision log

| ID | Status | Decision |
|---|---|---|
| ADR-001 | Owner approved | GitHub canonical repository; ChatGPT leads, owner coordinates, VS Code Codex implements; Codex Cloud and ChatGPT Work support. Lovable is not primary. |
| ADR-002 | Owner approved | Frontend-first; design system then all role dashboards, module/plugin UI, public websites, frontend approval, then backend. |
| ADR-003 | Owner approved | React/TypeScript, Capacitor Android-first, managed Supabase/Postgres, Cloudflare hosting/R2, OpenRouter server-side; no local Supabase or Lovable Cloud. |
| ADR-004 | Owner approved | Approved inspiration is ChatGPT Sites admin studio. The School Admin visual baseline in Design.md v1.0 includes reusable components, school branding, Tiro Bangla and native-style mobile navigation. |
| ADR-005 | Lead proposal | Vite + npm lockfile + Tailwind + TanStack Query + React Router; confirm compatible versions in scaffold and report deviations. |
| ADR-006 | Lead decision | Root operational files and docs/ technical references; historical Lovable instructions archived; scoped branches and review before merge. |
| ADR-007 | Lead decision | Typed mock adapters and synthetic data; frontend role/tenant/plugin switches for demo only, never proof of authorization. Real enforcement gated by backend phases. |
| ADR-008 | Implemented for lead review | Pin the HC-P0-002 application dependencies and use Node.js 24 with npm 11. Keep Capacitor Core, CLI and Android at 8.6.3 with the template's API 36 compile target and temporary demo application ID. Pin the CLI's transitive `tar` to 8.1.5 to clear advisories in its 7.x dependency range. |
| ADR-009 | Approved Phase 1 baseline | Scope validated semantic theme values to the school shell. Use forest and lime in the primary fixture and an indigo school for comparison. Preserve the official provider artwork. Bundle Noto Sans Display and Tiro Bangla with their OFL notices. Draw the attendance hero motif as original SVG. Stack the analytics cards at constrained tablet widths to keep date and period labels readable. |
| ADR-010 | Approved Phase 1 baseline | Daily attendance counts present and late roll calls. The chart average uses the arithmetic mean of the displayed school days. The fee ring divides collected fees by the sum of collected and outstanding fees. Zero totals render as unavailable. |
| ADR-011 | Lead and owner approved | Design.md v1.0 closes Phase 1 at the reviewed app commit `7fccb74077384c5bce82d8eb5b8db947e04cd891`. |
| ADR-012 | Implemented for Lead Engineer review | Model provider and school demo contexts as distinct types. Use the route to identify the role and an explicit tenant selection for school data. An unrecognized role or tenant renders recovery options. Derive cache keys from scope, workspace ID, role and actor. Demo switching changes only the fixture view. |
| ADR-013 | Implemented for Lead Engineer review | Apply the provider navy and blue tokens at the provider workspace root. Compute simulated MRR from active plans, and compute registrations, cumulative growth and plan counts from the same school records. Keep prices and simulated actions in the review fixture. |
| ADR-014 | Lead and owner approved | Accept the role foundation and Super Admin visual baseline at `acb78918f30ccc3ffe158fdd2ad9580f28663f75`. Provider subscription prices remain illustrative. |
| ADR-015 | Implemented for Lead Engineer review | Use one academic fixture per synthetic tenant and project separate views for Principal, Teacher and Class Teacher. Teacher projections follow lesson and subject assignments. Class Teacher projections follow the assigned section. Principal sees school totals and sample-section performance. Apply roll-call changes to the same fixture and refresh the affected academic queries for that tenant. Guardian messages are stored as demo drafts for the current browser session. |
| ADR-016 | Owner directed | AGENTS.md and HANDOFF.md are shared entry points for any coding agent. Maintain session logs and recoverable commits in the canonical GitHub repository. Use separate branches and worktrees for concurrent edits. |
| ADR-017 | Implemented for Lead Engineer review | The two demo school fixtures expand the existing academic sample IDs and reconcile to the approved baseline totals. Preserve the academic walkthrough's sample projection while using the full dataset for new school and family views. |
| ADR-018 | Owner requested | Use school identity in the School Admin rail, place session details in the header, offer a per-school Manrope preview and expose class analytics and simulated teacher attendance. |
| ADR-019 | Owner requested | Blue Glow is an optional School Admin appearance scoped to each school and browser session. Original is the default, and both appearances share the same dashboard and controls. |

All material changes need explicit owner approval. No production deployment or database changes authorized by this record.

- 2026-12-13: School Admin analytics uses Recharts and Lucide. Chart cards follow system light or dark preferences independently of the existing dashboard theme switch.

- 2026-12-13: School Admin charts inherit the dashboard color scheme. This replaces the earlier decision to let charts follow the system preference independently.

- 2026-12-13: School Admin defaults to Manrope for English UI text and Fraunces for headings in both themes. Original keeps its per-school Manrope-only preview.
