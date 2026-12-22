# CommitFX — Deep Reef & Midnight City v2 Parity Upgrade

## Problem Statement (from live GitHub testing)
After shipping v1 of Deep Reef (`reef`) and Midnight City (`tokyo-rain`), three gaps stood out next to Tết Edition `v0.6.0`:
1. **`Lv1` and `Lv2` commit cells felt muted/flat** compared to Tết's radiant jewel tones (`glow1: 0.54–0.56`, `glow2: 0.76–0.78`).
2. **Activity Overview Radars looked identical across presets** inside each theme (only color swapped).
3. **Stage depth felt sparser** than Tết's layered diorama (sunburst backdrop, corner branches, multi-entity particles, card corner chrome).

## Scope (Approach 1 — Reef & City only; Tết & Noel unchanged)

### 1. Luminous `Lv1` & `Lv2` Jewel Ramp + Micro-Art SVGs (`--cfx-img-1`, `--cfx-img-2`)
- Raise Dark Mode `glow1` to `0.50–0.62` and `glow2` to `0.72–0.84` while preserving clean monotonic brightness (`Lv0 < Lv1 < Lv2 < Lv3 < Lv4`).
- **Deep Reef:**
  - `abyssal`: `Lv1` sea-glass droplet glint · `Lv2` bioluminescent bubble pair
  - `coral`: `Lv1` bright coral speck · `Lv2` twin coral buds
  - `kelp`: `Lv1` jade spore dot · `Lv2` glowing kelp vein
- **Midnight City:**
  - `sodium`: `Lv1` warm dimmed blind window · `Lv2` glowing dual-pane flat
  - `crossing`: `Lv1` rain-lit cyan pane · `Lv2` dual-strip monitor glow
  - `izakaya`: `Lv1` amber doorway slit · `Lv2` twin lantern bar

### 2. Six Distinct Per-Preset Activity Overview Radars
| Theme | Preset | `radarVariant` | Unique Silhouette, Hub & Vertex Beacon |
| :--- | :--- | :--- | :--- |
| `reef` | `abyssal` | `sonar` | Dashed depth contours, `N/E/S/W`, trailing ghost blips, jellyfish-ring beacons, porthole rivets |
| `reef` | `coral` | `atoll` | Organic wavy bezier contours, 16-point compass rose, current arcs, 5-arm sea-star beacons |
| `reef` | `kelp` | `nautilus` | Logarithmic Fibonacci spiral, counter-rotating spore tick ring, coiled shell beacons |
| `tokyo-rain` | `sodium` | `tower` | Chamfered octagon, rim equalizer ticks, diamond window beacons, blinking red tower hub |
| `tokyo-rain` | `crossing` | `crosswalk` | Rounded-square HUD viewport, diagonal zebra hatching, dual counter-sweeping laser brackets, reticle beacons |
| `tokyo-rain` | `izakaya` | `kumiko` | Hexagonal wooden lattice (`kumiko`), dual lantern wash, oval paper-lantern beacons, ember dot hub |

### 3. Multi-Layer Stage Depth Parity (Zero Tết Cloning)
- **Deep Reef:** faint ocean-current contour backdrop, asymmetric swaying top kelp curtains + bathysphere rivets, taller `60px` shelf, upward mini translucent jellyfish + horizontal background neon fish.
- **Midnight City:** layered distant Tokyo skyline silhouette with twinkling windows, overhead catenary power lines + glowing mini alley signs (`04`, `LINE-A`), steel L-brackets, taller `60px` shelf, 3-depth rain sheets + curb splashes + passing car headlight glints.

## Guardrails
- Zero violet/lavender palette hexes in either theme.
- WCAG `4.5:1` Light Mode readability and subdued backdrop opacity so commit cells stay the hero.
- `transform`/`opacity`-only CSS animations + full `@media (prefers-reduced-motion: reduce)` support.
- Zero `innerHTML` injection; strictly ASCII English in `src/popup/*`.
