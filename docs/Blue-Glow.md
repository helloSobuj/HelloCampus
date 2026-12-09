# Blue Glow design experiment

## Context and goals

Blue Glow adapts the supplied Alpha Academic Care token brief to the existing HelloCampus School Admin dashboard. It should make daily figures and actions easy to scan using cool white cards, a deep blue rail, and restrained background glow. The product identity, tenant logo, dashboard data and workflows are shared across both appearances.

The supplied brief lists 62 links, 9 cards, 8 buttons, 4 navigation regions, 1 input and 1 list as reference density. These are context for review. The rendered counts vary by route, viewport, tenant and open controls.

## Design tokens and foundations

| Role | Blue Glow mapping |
| --- | --- |
| Text and borders | Use --ink for primary text, --muted for supporting text, --line for separators and --control-border for input boundaries. Supporting text uses a deeper blue-gray than the reference secondary token to improve contrast. |
| Surfaces | Use --surface for cards and overlays, --canvas for the pale blue workspace, --glow-raised for subtle controls and --glow-strong for the rail hover state. The reference black token contributes to the deep navy rail. |
| Emphasis | Use --series and --series-soft for charts and supporting highlights, --accent and --on-accent for active navigation and primary controls, and --focus for visible keyboard focus. Preserve semantic success, warning and error colors. |
| Typography | English uses locally bundled Manrope. Bangla uses Tiro Bangla. The base is 16 px at 400 weight with 24 px line height. The supplied supporting scale is 11, 12, 14, 15, 16 and 30 px. |
| Spacing | Reference scale is 4, 6, 8, 10, 12, 16, 24 and 32 px. Overview gaps use the 16–24 px range. Prefer shared component spacing. |
| Shape and depth | Control, tile and card radii are 18.4, 20.4 and 22.4 px. Use a fully rounded shape for the switch. Use --glow-shadow-card for cards and --glow-shadow-hero for the attendance hero. |
| Motion | Switch feedback uses 150 ms transitions. Larger optional transitions should use 300 ms. Reduced-motion preferences must suppress transitions. |

## Component rules

| Component | Anatomy and responsive behavior | States and input |
| --- | --- | --- |
| Floating theme switch | A single labeled toggle with a state indicator. It must stay above mobile navigation and clear the device safe area. It must remain usable at 320 px and with longer translated labels. | Default is Original. Hover lifts the control, focus shows an outline, and pressing activates it immediately. The pressed state indicates Blue Glow. Enter, Space, click and tap must toggle the same state. Selection is local to each school for the browser session. If storage is blocked, the switch must work in memory. No loading state is needed. |
| Rail and navigation | Show the existing school mark, destination labels and active destination. Mobile uses the bottom bar. Long names must wrap or fit inside the shell. | Links must show hover, focus and the current route. Keyboard and pointer activation must use the same destinations. |
| Cards and charts | Use existing headings, measures, chart controls and supplementary data. Responsive columns must stack without horizontal page overflow. Plot labels and readouts should wrap where needed. | Hover previews values, and touch or keyboard must provide equivalent access through the chart controls. Use existing loading, empty and error feedback when data is unavailable. |
| Forms and dialogs | Reuse the existing labels, controls, close action and body. Long content must scroll inside the dialog. | Buttons and fields must retain hover, visible focus, active, disabled and invalid states. Dialogs must support Escape and return focus to the opener. Accent and English font controls apply to Original. |

## Accessibility acceptance

- Normal text must reach at least 4.5:1 contrast against its surface. Large text must reach at least 3:1. Check representative text on white, blue, and navy surfaces.
- The theme button must expose a stable accessible name and its pressed state. Verify focus remains on it after switching and that Space and Enter work.
- Focus must remain visible on the rail, surface and floating control. The toggle and mobile navigation targets must measure at least 44 CSS px in height.
- At 320 and 390 CSS px, the floating control must clear the bottom navigation, page width must fit the viewport, and every dashboard card must remain reachable by scrolling.
- With reduced motion enabled, CSS transition duration must be effectively zero. Bangla must still render using Tiro Bangla.

## Content and tone

Use short, descriptive labels such as “Blue Glow theme”, “Take attendance” and “Chart data”. Status should communicate what happened, such as “Demo attendance saved.” Existing English and Bangla translation keys must be reused when their meaning fits.

## Anti-patterns and migration

- Components must use semantic tokens for theme styling. Keep palette values within the theme layer.
- Color must not be the only indication of selection, chart category or validation.
- The experiment must use the existing routes and data. The Original appearance must be available from the same switch, with its tenant accent and font preference retained.
- Tenant, role and language switches must keep their existing behavior. The theme control belongs to School Admin.

## QA checklist

- [ ] Compare Original and Blue Glow on the same tenant and route.
- [ ] Toggle with mouse, touch, Space and Enter. Reload the tab and check per-school state.
- [ ] Verify both languages, responsive layouts, high-contrast focus, and reduced motion.
- [ ] Exercise a chart, attendance dialog and settings in both appearances.
- [ ] Run lint, typecheck, tests, production build and Android asset sync.
