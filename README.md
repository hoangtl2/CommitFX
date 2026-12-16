# CommitFX

> Seasonal themes, crafted commit cells, and interactive diorama effects for your GitHub contribution graph.

Zero-dependency **Manifest V3 WebExtension** built for **Firefox** (and compatible with Chrome / Edge / Brave).

## Features (v0.3.0 — Noel Living Winter Edition)

- **3 Harmonious Noel Presets** (smooth vibrant color ramps with luminous `Lv1–Lv4` glow & glass specular highlights):
  1. **Evergreen & 3D Gift** — Pine greens glowing into warm fairy-light ornaments (`Lv3`) and crafted 3D-lid gift boxes (`Lv4`).
  2. **Nordic Frost** — Arctic midnight ramping cleanly into glacier blue and crisp 6-point ice crystals.
  3. **Snow Village Windows** — Turns contribution cells into winter village windows glowing from dark to cozy fireplace warmth with snow-dusted sills.
- **Living Winter Diorama & Atmosphere:**
  - **5-Tier Evolving Christmas Tree** driven by your real yearly commits (`0–99`, `100–199`, `200–399`, `400–599`, and `600+` Royal Pine with golden star halo, garland, and 3 royal gifts).
  - **Interactive Snow Dusting:** Soft white snow caps settle on `Lv3`/`Lv4` cells and burst into micro snow-dust particles when brushed with your mouse.
  - **Longest Streak Luminous Trail:** A soft golden light wave travels along your longest consecutive contribution streak.
  - **Animated 2-Ribbon Aurora Borealis** synced to each preset's palette + subtle twinkling night starfield.
  - Dense 3-layer `<canvas>` snowfall (~186 flakes in Heavy mode) + roofline fairy lights + interactive Snowman & Gift Pile.
  - **Glassmorphism Holiday Stats Badge:** Click the gift pile to see your peak commit day, longest streak, yearly count, and Christmas tree tier.
  - **One-Click 2x Retina PNG Export:** Capture a clean shareable PNG snapshot straight from the popup.
- **Performance & Accessibility First:**
  - Preserves GitHub's native tooltips, DOM semantics, and click navigation (`pointer-events: none` on the FX canvas).
  - Auto-pauses animations when scrolled out of view (`IntersectionObserver`).
  - Respects `prefers-reduced-motion` and includes a one-click Pause toggle.
  - Works seamlessly across GitHub Turbo SPA navigation, year switching, and Dark/Light themes.

## Quick Install (Local Testing)

### Firefox (Recommended)
1. Open `about:debugging#/runtime/this-firefox` in Firefox.
2. Click **Load Temporary Add-on...**.
3. Select `manifest.json` inside the `CommitFX` folder.
4. Visit any GitHub profile (e.g., `https://github.com/<your-username>`) and click the **CommitFX** icon in the toolbar.

### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `CommitFX` folder.

## Packaging for Release

Run the zero-dependency packager to generate `.xpi` (Firefox) and `.zip` (Chrome/Edge) archives in `dist/`:

```bash
./scripts/package.sh
```

## Project Structure

```text
CommitFX/
├── manifest.json                 # WebExtension MV3 manifest (Firefox + Chrome)
├── assets/icons/                 # Extension SVG master & PNG icons
├── docs/                         # Architecture, design spec & roadmap
├── scripts/package.sh            # Build .xpi / .zip packages
└── src/
    ├── shared/                   # Cross-browser storage & theme registry
    ├── themes/noel/              # Noel Theme Pack (presets, SVGs, registration)
    ├── content/                  # Snow canvas engine, GitHub DOM injector, styles
    └── popup/                    # OLED dev-tool popup with live mini preview
```

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for upcoming updates:
- **v0.2.0:** Hover snow-dusting sweep + subtle Aurora Borealis backdrop
- **v0.3.0:** Data-driven evolving Christmas tree + interactive gift summary toast
- **v0.4.0:** One-click PNG Snapshot export for README & social sharing
- **v1.0.0:** New Theme Packs (Lunar New Year / Tet, Sakura, Cyberpunk, Halloween)

## License

[MIT](LICENSE)
