# Changelog

All notable changes to **CommitFX** will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- **Deep Reef Edition (`reef`):** Year-round bioluminescent ocean Theme Pack with 3 presets (*Abyssal Glow*, *Sunlit Coral*, *Kelp Twilight*), bathymetric glass viewport & depth ruler, swaying caustic rays, rising bubbles & cursor-swirling plankton, clickable Hydrothermal Vent wave ritual, wing-flapping Bioluminescent Manta Ray + fish school flyby, 5-tier Coral Reef Sanctuary, Giant Pearl Clam Dive Log, **Bathymetry Sonar** Activity Overview radar, and 2x PNG export.
- **Midnight City Edition (`tokyo-rain`):** Year-round rain-noir Theme Pack (zero violet/lavender) with 3 presets (*Sodium Rain*, *Cyan Crossing*, *Izakaya Dusk*), steel rain-glass frame, distant street bokeh, wet-asphalt column reflection strip, slanted rain & elliptical puddle ripples, clickable Crossing Breaker blackout + Power Surge wave, Midnight Shinkansen bullet train flyby, 5-tier Downtown Block / Landmark Spire, Retro Vending Machine Night Shift Log, octagonal **Metro Hub Schematic** radar, and 2x PNG export.
- **4-Tab Seasonal Craft Popup & Theme Metadata:** Extended `ThemeRegistry` with `has()` and `getMeta()`, expanded popup switcher to `Noel | Tet | Reef | City` with *Pelagic Glass* and *Wet Asphalt* matte palettes, and kept strict ASCII English compliance with zero `innerHTML` usage.

### Changed
- **Deep Reef & Midnight City v2 Parity Upgrade:**
  - Upgraded `Lv1`–`Lv2` commit cells with high-chroma jewel ramps (`glow1: 0.56–0.58`, `glow2: 0.78–0.80`) and bespoke micro-SVG artwork (droplets/bubbles/buds/spores for Reef; dim blinds/dual-pane flats/cyan strips/lantern bars for City), reflected across live graph, popup swatches, and 2x PNG export.
  - Replaced shared per-theme radars with **6 distinct per-preset instruments**: *Submarine CRT Sonar* (`abyssal`), *Atoll Reef Compass* (`coral`), *Golden Nautilus Scope* (`kelp`), *Shibuya Tower Oscilloscope* (`sodium`), *Crosswalk HUD Viewport* (`crossing`), and *Kumiko Lantern Lattice* (`izakaya`), framed with matching porthole rivets / steel L-brackets.
  - Added multi-layer stage depth: ocean-current contours, swaying top kelp corners, upward mini jellyfish & background neon fish (Reef); distant twinkling Tokyo skyline, catenary wires & glowing alley signs, 3-depth rain sheets, curb splashes & passing car headlight streaks (City).

## [0.6.0] - 2026-12-17

### Added
- **Radiant "Ngọc Sáng Đêm Xuân" Commit Cells:** Boosted high-chroma `Lv1–Lv4` hues across all 3 Tết presets, added crisp gold-rimmed crimson Lì Xì / luminous blossom / blazing lantern cell SVGs, double-layer bloom glow, and richer `Lv4` sparkle shimmer.
- **4x Blossom Shower + Rising Mini Lì Xì Envelopes:** Scaled `SnowEngine` Tet mode to **72 layered 5-petal blossoms & tumbling petals** + **36 upward-drifting Sky Lanterns & Glowing Mini Red Lì Xì Envelopes** (`18 + 18`) while maintaining 60fps performance.
- **Masterpiece "Trống Đồng Ngọc Lũ" Activity Radar:** Added counter-rotating ring of **8 stylized Đông Sơn Chim Lạc birds**, **12-ray Sun Star with alternating peacock-feather motifs**, tangent circle rim, **76° dual-layer gold-crimson comet sweep**, and matching **4-corner Gold Chữ Vạn Filigree** on the Activity Overview card.
- **Bát Tràng Ceramic Pot & 42-Blossom Cổ Thụ Bonsai Trees:** Upgraded `buildTetTree` (`viewBox 96x76`) with flared double-gold ceramic pot, carved wooden *chân quỳ* stand, glaze highlight, 3 flower sizes (full bloom, mid bloom, tender spring buds), and up to 5 swaying Lì Xì & wishing ribbons.

### Changed
- **Top-Left Tràng Pháo Đỏ Placement:** Relocated the interactive braided red firecracker string to the top-left corner so it never obscures recent right-side GitHub commits.

## [0.5.0] - 2026-12-17

### Added
- **Tết v0.5 — "Đại Hội Khai Xuân" Architectural Overhaul:** Distinct Vietnamese visual identity breaking completely away from Noel's winter layout:
  - **4-Corner Gold Meander Filigree (`Chữ Vạn`)**, asymmetric **Corner Blossom Branches** with swaying Lì Xì/lanterns, centered **Hoành Phi Plaque**, and responsive left/right **Vertical Calligraphic Scrolls (`Câu Đối Đỏ`)**.
  - **Rotating 12-Ray Đông Sơn Sunburst** backdrop + authentic **Mặt Trống Đồng Đông Sơn** Activity Overview Radar (12-ray sun core, 36-tooth sawtooth outer ring, and 5-petal blossom beacons).
  - **Opposite-Gravity Motion:** Warm glowing **Sky Lanterns (`Thiên Đăng`)** drifting upward alongside diagonal wind-swept 5-petal blossoms.
  - **Clickable Braided Red Firecracker String (`Tràng Pháo Đỏ`):** Burns up with sequential pops, showers red/pink paper confetti (`xác pháo`), and culminates in Giao Thừa Fireworks.
  - **Golden Imperial Dragon Flyby (`Rồng Vàng Du Xuân`):** 16-segment undulating golden dragon chasing a glowing pearl (`Ngọc Châu`) with stardust trail.
- **Upgraded Hero Art Craft:**
  - **Lush Full-Bloom 5-Tier Bonsai Trees (`Mai Vàng`, `Đào Phai`, `Quất Trĩu Quả`):** Sculpted imperial porcelain pot with gold medallion & mossy rim, overflowing with 12–34 multi-tone 5-petal blossoms and swaying Lì Xì envelopes.
  - **Majestic Lion Head & Red Festival Drum (`Đầu Lân & Trống Hội Đỏ`):** Multi-shaded dimensional crimson-gold Lion with scrolled horn, pearl mirror, blinking eyes, fluffy collar, and interactive festival drum.
- **Radiant Imperial Palettes:** Upgraded presets (`Sơn Son Hoàng Kim`, `Vườn Đào Nắng Xuân`, `Đêm Hội Phố Cổ`) with vivid lacquer crimson/rosewood/emerald tones and warm *Giấy Điệp* Light Mode, reflected across live graph, popup, and 2x PNG export.

## [0.4.0] - 2026-12-17

### Added
- **Tết (Lunar New Year) Edition (`src/themes/tet/`):** Full multi-season Theme Pack alongside Noel with a 1-click **Tết ↔ Noel** season switcher and adaptive lacquer/OLED popup palette.
- **3 Vietnamese Regional Presets:** **Hoa Mai Phương Nam** (*Sơn Mài & 3D Bao Lì Xì*), **Hoa Đào Nhật Tân** (*5-Petal Peach Blossoms*), and **Phố Cổ Hội An** (*Emerald River & Glowing Silk Lanterns*) with full GitHub Dark/Light mode and Activity Overview Radar sync.
- **Canvas Blossom Petals & Giao Thừa Fireworks:** Upgraded `snow-engine.js` with 3D-flipping petals, floating gold dust motes, hover golden pollen dusting, rising tea steam, and a 5-rocket choreographed **Giao Thừa Fireworks Show**.
- **Interactive Tết Diorama & 5-Tier Evolving Spring Trees:** Swaying silk lantern roofline, auspicious cloud carpet, blinking **Lion Head (`Đầu Lân`)**, **Tea & Bánh Chưng** with live steam, **5-tier evolving Mai / Đào / Quất trees**, **Mùng 1–3 Tết (2020–2030)** golden lucky coin highlight, and **Lì Xì Recap** with re-rollable **Quẻ Code Đầu Năm**.
- **Tết 2x Retina PNG Export:** `exporter.js` now captures full-profile Tết cards (lanterns, cell art, petals, cloud diorama, evolving spring tree, and Hoa Đăng Pulse Radar).

## [Unreleased]

### Added
- **Activity Overview — Aurora Pulse Radar** (`src/content/radar-fx.js`): concentric polar rings, 15° compass ticks, 2-layer rotating aurora sweep with leading ray, sonar ping, traveling energy pulses, and star vertex beacons synced to all 3 presets.
- **Nordic A-Frame Chalet with Live Chimney Smoke** and **Redesigned Larger Snowman & Rudolph** (with subtle idle animations) + 4 selectable diorama layouts (`Full`, `Cabin`, `Rudolph`, `Classic`).
- **Full-Profile 2x Retina PNG Export:** `exporter.js` now captures both the Noel Contribution Diorama and the Activity Overview Aurora Pulse Radar panel together.

### Changed
- Removed yellow outline overlay on longest-streak grid cells to keep cell artwork crisp (streak count remains in the Holiday Stats badge and PNG header).
- Increased diorama footer clearance below GitHub's legend text so the Royal Pine's star sits cleanly without overlap.

## [0.3.0] - 2026-12-16

### Added
- **5-Tier Evolving Christmas Tree** scaled by yearly contributions (`0–99` Sapling, `100–199` Young, `200–399` Festive, `400–599` Radiant, `600+` Royal Pine with golden star halo, shimmer garland, and 3 royal gifts) — synced across the live graph, Holiday Stats badge, and 2x PNG export.
- **Interactive Snow Dusting on Hover:** Delicate white snow caps settle on `Lv3`/`Lv4` cells, scatter into micro snow-dust particles when brushed by the pointer, and gently re-accumulate.
- **Longest Streak Luminous Trail:** A soft golden light wave sequentially highlights your longest consecutive contribution streak (`>= 3` days) on both live GitHub and PNG exports.
- Dedicated Popup toggles for **Snow Dusting** and **Longest Streak Glow**.

## [0.2.0] - 2026-12-16

### Added
- **Animated 2-Ribbon Aurora Borealis** synced to each preset's winter palette (with a dedicated popup toggle).
- **Interactive Holiday Stats Badge** (Glassmorphism): click the bottom-right gift pile to view real peak commit day, longest streak, and yearly total parsed directly from the GitHub DOM.
- **2x Retina PNG Snapshot Exporter** directly in the popup (`commitfx-<username>-<year>.png` with `@username`, contribution count, aurora, lights, cells, snowfall, and diorama props).
- **Subtle night starfield** and staggered `Lv4` cell shimmer.

### Changed
- Upgraded heavy snowfall density (~186 flakes across 3 layers with soft snow halos).
- Boosted luminance, glass specular highlights, and glow across `Lv1–Lv4` on all 3 Noel presets.
- Moved `Sleigh / Pause` quick controls cleanly outside the contribution card and added a balanced Gift Pile on the right side of the bottom snowbank.

## [0.1.0] - 2026-12-16

### Added
- Initial **Noel Edition** release with Theme Pack architecture.
- Three harmonious Noel presets: **Evergreen & 3D Gift**, **Nordic Frost**, and **Snow Village Windows**.
- 3-layer `<canvas>` snow engine with mouse-wind drift, click burst particles, and `IntersectionObserver` auto-pause.
- Winter diorama props: roofline fairy lights, sleek bottom snowbank, interactive Snowman, interactive Christmas Tree, and Reindeer Sleigh Easter egg.
- Special highlight for Dec 24–25 contributions.
- OLED dev-tool popup with live mini preview, preset selector, snow density control, and toggles.
- Cross-browser Manifest V3 setup (Firefox `gecko` + Chrome/Edge) and `scripts/package.sh`.
