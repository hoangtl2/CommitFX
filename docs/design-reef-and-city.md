# CommitFX — Deep Reef & Midnight City Design Specification

## Intent & Motivation
While **Noel** and **Tết** celebrate specific seasonal holidays, **Deep Reef (`reef`)** and **Midnight City (`tokyo-rain`)** are year-round flagship Theme Packs built around daily visual reward: opening GitHub should feel calm, distinctive, and alive, turning every commit into visible progress across the diorama.

## Anti-Clone Structural Identity (vs. Tết v0.6.0)
Neither pack reuses Tết's frame (no `Chữ Vạn` corner filigree, no Đông Sơn sunburst, no top `Hoành Phi` plaque, no vertical scrolls, no balustrade, no horizontal dragon).

| Layer | Tết v0.6.0 | Deep Reef (`reef`) | Midnight City (`tokyo-rain`) |
| :--- | :--- | :--- | :--- |
| Spatial Frame | 4-corner filigree + plaque + scrolls | Recessed glass viewport + left depth ruler (`-10m` to `-40m`) | Crisp 1px steel rain-glass frame + wet-asphalt reflection strip |
| Ambient Backdrop | Rotating 12-ray sunburst | Diagonal sunlight caustic rays + surface meniscus | Distant out-of-focus street bokeh + elevated viaduct rail |
| Motion Physics | Falling blossoms + rising lanterns | Upward wobbling bubbles + cursor-swirling plankton | Slanted wind-driven rain + elliptical puddle ripples |
| Hero Progression (5 tiers) | Bát Tràng ceramic bonsai | Living Coral Reef Sanctuary (`Sandbed Sprout` to `Abyssal Sanctuary`) | Downtown Block & Tower (`Vacant Lot` to `Landmark Spire`) |
| Interactive Ritual #1 | Braided `Tràng Pháo Đỏ` | Hydrothermal Vent (bubble column + bioluminescent wave) | Crossing Signal Breaker (blackout flash + sequential Power Surge) |
| Interactive Ritual #2 | 26-segment Golden Dragon | Wing-flapping Bioluminescent Manta Ray + neon fish school | High-speed Shinkansen bullet train + headlight cone & tail trail |
| Recap Trigger | `Hũ Lì Xì` + *Quẻ Bói Dev* | Giant Pearl Clam (`Dive Log` depth & explorer rank) | Retro Vending Machine (`Night Shift Log` % power grid lit) |
| Activity Overview Radar | `Trống Đồng Ngọc Lũ` | **Bathymetry Sonar Scope** (dashed contours + sweep-triggered blips) | **Metro Hub Schematic** (octagonal grid + 45° vectors + station rings) |

## Design Guardrails (ui-ux-pro-max + design-taste-frontend + frontend-design)
- **Zero violet/lavender** in any dark or light palette token.
- **WCAG `4.5:1` minimum contrast** in both Dark and Light modes (including darkened amber/cyan inks on white radar cards).
- **Transform/opacity-only animations** for CSS motion and full `@media (prefers-reduced-motion: reduce)` compliance.
- **Strictly ASCII English** in `src/popup/*`, zero `innerHTML` / `outerHTML` / `insertAdjacentHTML` / `document.write`.
- **Popup height budget:** keep the 4-tab (`Noel | Tet | Reef | City`) Seasonal Craft popup safely under Chrome/Firefox's `600px` cap (target `~555px`–`568px`).

## Palettes & Presets

### Deep Reef (`reef`) — Matte Popup: *Pelagic Glass* (`#0a161a`, accent `#5cd6c8`)
1. **Abyssal Glow (`abyssal`):** *Abyss Trench* `#06212c`, *Bioluminescent Teal* `#14b8a6`, *Sea-Glass* `#2dd4bf`, *Luminous Foam* `#99f6e4`. `Lv3`: Polyp Anemone · `Lv4`: Moon Jellyfish. Light Mode: *Sunlit Lagoon* `#dcfaf7` / `#0f766e`.
2. **Sunlit Coral (`coral`):** *Lagoon Azure* `#072c3a`, *Reef Cyan* `#22b8cf`, *Living Coral* `#fb7185`, *Sunlit Pearl* `#fde68a`. `Lv3`: Sea Star · `Lv4`: Coral Fan.
3. **Kelp Twilight (`kelp`):** *Kelp Canopy* `#09241e`, *Jade* `#10b981`, *Spore Lime* `#84cc16`, *Amber* `#fde047`. `Lv3`: Kelp Spore · `Lv4`: Golden Nautilus.
- **Special date cell:** Luminous Sea Pearl (solstice & World Oceans Day `06-08`).

### Midnight City (`tokyo-rain`) — Matte Popup: *Wet Asphalt* (`#0f1215`, accent `#f5b041`)
1. **Sodium Rain (`sodium`):** *Wet Asphalt* `#0b1016`, *Sodium Amber* `#f59e0b`, *Warm Apartment Gold* `#fde047`, *Signal Vermilion* `#ef4444`. `Lv3`: Double-Pane Window · `Lv4`: Penthouse Window. Light Mode: *Overcast Morning* `#eaeff4` / `#92400e` (contrast-hardened).
2. **Cyan Crossing (`crossing`):** *Rain Glass* `#061218`, *Crossing Cyan* `#0891b2` / `#22d3ee`, *Soft White* `#cffafe`. `Lv3`: Office Pane · `Lv4`: Neon Crosswalk / Vending Sign.
3. **Izakaya Dusk (`izakaya`):** *Alley Charcoal* `#161010`, *Lantern Tangerine* `#fb923c`, *Crimson Rose* `#f43f5e`, *Pale Lime* `#bef264`. `Lv3`: Alley Doorway · `Lv4`: Split Noren Curtain.
- **Special date cell:** Shinkansen Signal Beacon (`01-01` & `12-31`).

## Preview Spike Refinements Applied
1. Multi-layer `<defs>` gradients, rooftop water tanks, striped awnings, balcony AC units, glowing pearl rims, and reflected asphalt silhouettes for both 5-tier hero centerpieces (matching Tết `v0.6.0` craft).
2. Tightened popup vertical rhythm to keep the 4-tab popup safely below `600px` (`~555px`–`568px`).
3. Boosted overcast rain visibility & wet-asphalt curb definition in Midnight City Light Mode, and darkened amber repo link contrast on white radar cards.
4. Pushed Bathymetry Sonar `N/E/S/W` cardinal labels outward so expanding blip rings never touch label glyphs.

## Architecture Approach
Extend `window.CommitFX.ThemeRegistry` with declarative theme metadata & capabilities (`noel`, `tet`, `reef`, `tokyo-rain`) rather than piling binary `isTet` branches into existing files. All scripts remain zero-build Manifest V3 ES scripts verified by `node --check`, `node --test tests/*.test.js`, and `./scripts/package.sh`.
