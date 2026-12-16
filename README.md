<div align="center">
  <img src="assets/icons/icon.svg" alt="CommitFX" width="76" height="76" />
  <h1>CommitFX</h1>
  <p><strong>Seasonal dioramas, crafted commit cells, and an Aurora Pulse Radar for GitHub.</strong></p>
  <p>
    <img src="https://img.shields.io/badge/version-0.3.0-14b8a6?style=flat-square" alt="Version 0.3.0" />
    <img src="https://img.shields.io/badge/manifest-V3-38bdf8?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/browser-Firefox%20%7C%20Chrome%20%7C%20Edge-f59e0b?style=flat-square" alt="Browsers" />
    <img src="https://img.shields.io/badge/license-MIT-94a3b8?style=flat-square" alt="MIT License" />
  </p>
</div>

---

A lightweight, zero-dependency WebExtension that transforms your GitHub Contribution Graph and Activity Overview into a living winter diorama — preserving native tooltips, Dark/Light themes, and `prefers-reduced-motion`.

## Features (Noel Edition)

- **3 Harmonious Presets:** *Evergreen & 3D Gift*, *Nordic Frost*, and *Snow Village Windows* — smooth luminous `Lv0–Lv4` ramps with a golden star highlight on Dec 24–25.
- **Living Winter Diorama:**
  - **5-Tier Evolving Christmas Tree** driven by your real yearly commits: `0–99` *Sapling* → `100–199` *Young* → `200–399` *Festive* → `400–599` *Radiant* → `600+` *Royal Pine*.
  - **Nordic A-Frame Chalet** with live rising chimney smoke, **Rudolph Reindeer**, **Snowman**, **Reindeer Sleigh**, and 4 selectable diorama layouts (*Full*, *Cabin*, *Rudolph*, *Classic*).
  - **3-Layer Snowfall, Starfield & 2-Ribbon Aurora** plus **Hover Snow Dusting** on `Lv3`/`Lv4` cells.
  - **Holiday Recap Badge:** Click the gift pile to view your peak commit day, longest streak, and tree tier (parsed locally, zero API keys).
- **Aurora Pulse Radar (Activity Overview):** Upgrades GitHub's 4-axis chart with polar rings, 15° compass ticks, a 2-layer rotating aurora sweep, traveling energy pulses, and star beacons.
- **2x Retina PNG Snapshot:** One-click export from the popup capturing both the Contribution Diorama and the Activity Overview Radar (`commitfx-<username>-<year>.png`).

## Quick Install

### Firefox
1. Clone this repo and open `about:debugging#/runtime/this-firefox`.
2. Click **Load Temporary Add-on...** and select `manifest.json`.
3. Open any GitHub profile (`https://github.com/<username>`) and click the **CommitFX** toolbar icon.

### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode**.
2. Click **Load unpacked** and select the `CommitFX` folder.

### Build Release Packages
```bash
./scripts/package.sh   # outputs Firefox (.xpi) & Chrome (.zip) into dist/
```

## Roadmap

- **v0.4.0:** Animated 4s WebM/GIF clip exporter, GitHub Pages live demo, and automated GitHub Releases.
- **v1.0.0:** Multi-season Theme Packs (*Lunar New Year*, *Sakura Spring*, *Cyberpunk Neon*, *Halloween*) + Auto-Season mode.

## Contributing & License

New Theme Packs and PRs are welcome — see [CONTRIBUTING.md](CONTRIBUTING.md) and [docs/architecture.md](docs/architecture.md).
Released under the [MIT License](LICENSE).
