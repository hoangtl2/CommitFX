# CommitFX

> Seasonal themes, crafted commit cells, and interactive diorama effects for your GitHub contribution graph.

Zero-dependency **Manifest V3 WebExtension** built for **Firefox** (and compatible with Chrome / Edge / Brave).

## Features (v0.1.0 — Noel Edition)

- **3 Harmonious Noel Presets** (smooth color ramps, zero abrupt clashing):
  1. **Evergreen & 3D Gift** — Pine greens glowing into warm fairy-light ornaments (`Lv3`) and crafted 3D-lid gift boxes (`Lv4`).
  2. **Nordic Frost** — Arctic midnight ramping cleanly into glacier blue and crisp 6-point ice crystals.
  3. **Snow Village Windows** — Turns contribution cells into winter village windows glowing from dark to cozy fireplace warmth with snow-dusted sills.
- **3-Layer Winter Diorama:**
  - Roofline fairy lights with gentle snow overhang.
  - 3-layer `<canvas>` snowfall (fine dust, soft flakes, rotating 6-point crystals) reacting subtly to mouse wind.
  - Sleek bottom snowbank with an interactive **Snowman** (click to hop & burst snow) and **Christmas Tree** (click to toggle tree lights).
  - Special **Dec 24–25** golden star highlight on holiday commits.
  - Click any commit cell (especially `Lv4`) for a festive particle burst, or summon the **Reindeer Sleigh** from the popup.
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
