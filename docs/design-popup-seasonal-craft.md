# CommitFX Popup — Seasonal Craft Redesign Spec

## Intent
Replace the generic dark-slate Tailwind-style popup chrome (card-on-card boxes, monospace headings, glowing pill badges, truncated preset descriptions, raw HTML checkboxes, and hardcoded `#38bdf8` focus rings) with a calm, tactile **Seasonal Craft** panel (**Direction B**) that keeps all v0.6.0 features while putting visual focus on the live diorama preview.

## Requirements
- **Strict English UI:** All visible popup text (labels, season pills, preset names, toggles, actions, and status messages) uses plain English with no Vietnamese copy.
- **No regressions:** Preserve every v0.6.0 setting, storage key, theme registry lookup, and message trigger (`COMMITFX_EXPORT_PNG`, `COMMITFX_TRIGGER_SLEIGH`, `COMMITFX_TRIGGER_FIRECRACKER`, `COMMITFX_TRIGGER_DRAGON`).
- **Keep `src/themes/` untouched:** Content scripts and preset data files remain unchanged; popup maps concise English display titles locally.
- **Fits inside extension popup height cap:** Keep total height safely under `600px` so Chrome and Firefox show no vertical scrollbar by default.

## Visual Direction — Seasonal Craft Atelier
- **Noel (`Winter Pine`):** Matte alpine charcoal (`#101514`), elevated tint (`#171e1c`), hairline rules (`rgba(235, 231, 222, 0.11)`), parchment ink (`#ede9e0`), champagne brass accent (`#d4b472`), muted spruce switch (`#3b7f62`).
- **Tet (`Spring Lacquer`):** Matte lacquer espresso-burgundy (`#180d0c`), elevated tint (`#231311`), warm bronze hairlines (`rgba(226, 190, 120, 0.18)`), ivory ink (`#f7efe2`), antique gold accent (`#dfb45e`), burnished gold switch (`#b88228`).
- **Typography:** Editorial serif wordmark (`Georgia, "Iowan Old Style", "Palatino Linotype", serif`) for `CommitFX` only; clean system sans everywhere else. Monospace is limited to status feedback.
- **Hierarchy:** One framed shadow-box diorama window (`inset` bevel + subtle depth). Everything around it sits flat on the matte canvas separated by thin horizontal rules instead of nested rounded cards.
- **Controls:**
  - Compact header pill switcher (`Noel` / `Tet`) + master power switch.
  - Borderless radio-ring palette rows with 5-cell SVG swatch strips (no truncated descriptions).
  - Inline `Label — Options` rows for particle density (`Off` / `Light` / `Heavy`) and diorama scene.
  - Custom matte mini toggle switches for all 6 layer controls.
  - Solid accent primary button (`Export Snapshot`) + outlined secondary triggers (`Sleigh` or `Firecrackers` / `Dragon`, and `Pause` / `Resume`).

## Accessibility & Motion
- Theme-matched `:focus-visible` outlines using `var(--accent)` (replacing hardcoded `#38bdf8`).
- `@media (prefers-reduced-motion: reduce)` disables CSS transitions and sunburst rotation.
- Preview `<canvas>` loop listens to `prefers-reduced-motion` and `document.hidden` to avoid unnecessary animation.
- Zero `innerHTML` usage; preserve `replaceChildren` and `setSvgContent`.

## English Copy Mapping
| Key | Noel | Tet |
| :--- | :--- | :--- |
| Edition subtitle | `Winter Pine` | `Spring Lacquer` |
| Presets | `Evergreen & Gift`, `Nordic Frost`, `Snow Village` | `Imperial Lacquer`, `Peach Blossom`, `Lantern River` |
| Density label | `Snowfall` | `Particles` |
| Aurora toggle | `Night sky aurora` | `Sunburst sky motif` |
| Lights toggle | `Roofline fairy lights` | `Branches & firecrackers` |
| Diorama toggle | `Snowbank, cast & tree` | `Lion, drum & bonsai` |
| Dusting toggle | `Hover snow dusting` | `Hover blossom pollen` |
| Radar toggle | `Aurora pulse radar` | `Bronze drum radar` |
| Burst toggle | `Click particle bursts` | `Click firework bursts` |
| Primary CTA | `Export Snapshot` | `Export Snapshot` |
| Special trigger | `Sleigh` | `Firecrackers` / `Dragon` |

## Approaches Considered
- **A — Native GitHub Inspector:** Very crisp Primer styling (`#0d1117`, `6px` radius), collapsed layer drawer; traded away seasonal warmth.
- **B — Seasonal Craft Atelier (Chosen):** Matte seasonal materials, serif wordmark, shadow-box preview, open hairline rows; best balance of restraint and CommitFX character.
- **C — Compact Studio:** Neutral graphite instrument panel with 2x3 toggle chips; smallest height, but felt more utilitarian than handcrafted.
