# HISTORICAL — superseded; do not follow as active instructions

# HelloCampus — Development documentation pack

**Version:** 1.0 · 6 December 2026 · Planning baseline (not an implemented system)

HelloCampus is a Bangladesh-focused multi-tenant school operating platform. This pack is the product and engineering reference for the existing Lovable project, connected to the owner's managed Supabase project. GitHub is the source of truth.

## Start here

1. Commit these Markdown files and `assets/HelloCampus.svg` to the GitHub repository connected to Lovable. Preserve existing application files and repository history. If placing documents in a `docs/` folder, preserve their relative links and update the instruction paths accordingly.
2. Copy the contents of [LOVABLE_PROJECT_INSTRUCTIONS.md](LOVABLE_PROJECT_INSTRUCTIONS.md) into Lovable's project instructions/knowledge field. If the field has a length limit, retain the non-negotiables and repository references first.
3. In Lovable Plan Mode, use [context.md](context.md), [PRD.md](PRD.md), [MODULES.md](MODULES.md) and the engineering specifications to inspect the existing repository and propose the dependency-based development phases. Do not generate all modules in one pass.
4. Ask Lovable to complete [pluginSDK.md](pluginSDK.md), reconcile the data model and permission matrix against the actual implementation, and produce a reviewable [ROADMAP.md](ROADMAP.md) before functional development. Use the plan prompt in the roadmap file.
5. Review the plan and approve changes in small, testable batches. Use managed Supabase; no local Supabase setup. Do not use real school data until the security and release gates pass.

## Document map

| File | Purpose |
|---|---|
| [context.md](context.md) | Complete project background, confirmed decisions, commercial constraints, open issues |
| [PRD.md](PRD.md) | Product requirements, personas, workflows, quality and acceptance requirements |
| [MODULES.md](MODULES.md) | All 29 original feature areas plus explicit platform engines and plugin boundaries |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Domains, app topology, modular architecture, integrations, release strategy |
| [DATABASE.md](DATABASE.md) | Proposed relational model, tenant invariants, indexing and migrations |
| [SECURITY.md](SECURITY.md) | Threat model, roles, authorization, RLS, storage, audit and recovery |
| [PLUGIN.md](PLUGIN.md) | Store, publishing, tenant activation, lifecycle, commercial rules |
| [pluginSDK.md](pluginSDK.md) | Draft SDK contract; Lovable must complete and validate it against the codebase |
| [OPTIMIZATION.md](OPTIMIZATION.md) | Database, caching, R2, cost control and monitoring |
| [TESTING.md](TESTING.md) | Test matrix, quality gates and pilot readiness |
| [ROADMAP.md](ROADMAP.md) | Planning brief and dependency rules; phase assignment reserved for Lovable Plan Mode |
| [LOVABLE_PROJECT_INSTRUCTIONS.md](LOVABLE_PROJECT_INSTRUCTIONS.md) | Copy-ready persistent project instructions |
| [assets/HelloCampus.svg](assets/HelloCampus.svg) | Original official logo, unmodified |

No `DESIGN.md` is included: Lovable is responsible for the visual system and design implementation, subject to product UI requirements in the PRD and project instructions.

## Authority and change control

- Latest explicit owner decisions supersede the earlier October 2026 product catalogue and roadmap illustrations where they conflict.
- The 29 original feature areas are all retained. Additional platform engines are distinguished from the original catalogue; they are not a change to the product-area count.
- Confirmed requirements are marked as such; schema names, interfaces, operational thresholds and some implementation details are proposals to validate. No exact release dates, feature-to-phase assignments, provider prices or final commercial plan limits are implied.
- Source basis: `School_Management_SaaS_Detailed_Feature_List.docx` v1.0, 27 October 2026 (18 pages); the two supplied feature-roadmap images; original logo SVG; later HelloCampus architecture, budget and owner decisions from December 2026. Original requirement files are not duplicated in this pack (logo is included).
- Keep all specifications synchronized with the actual code and migrations. Document material changes in Git; surface conflicts to the owner instead of silently changing requirements.
- This is documentation only. No Lovable project, GitHub repository, managed Supabase project, DNS, OpenRouter account or mobile app has been changed or tested.
