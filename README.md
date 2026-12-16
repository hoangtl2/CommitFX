<div align="center">
  <img src="assets/icons/icon.svg" alt="CommitFX" width="84" height="84" />
  <h1>CommitFX</h1>
  <p>
    <strong>Seasonal dioramas, crafted commit cells, and an Aurora Pulse Radar for your GitHub profile.</strong>
  </p>
  <p>
    <img src="https://img.shields.io/badge/version-0.3.0-14b8a6?style=flat-square" alt="Version 0.3.0" />
    <img src="https://img.shields.io/badge/manifest-V3-38bdf8?style=flat-square" alt="Manifest V3" />
    <img src="https://img.shields.io/badge/browser-Firefox%20%7C%20Chrome%20%7C%20Edge-f59e0b?style=flat-square" alt="Browsers" />
    <img src="https://img.shields.io/badge/dependencies-zero-22c55e?style=flat-square" alt="Zero Dependencies" />
    <img src="https://img.shields.io/badge/license-MIT-94a3b8?style=flat-square" alt="MIT License" />
  </p>
</div>

---

**CommitFX** is a lightweight, zero-dependency WebExtension (Manifest V3) that turns GitHub's Contribution Graph and Activity Overview into a living winter diorama — while preserving native hover tooltips, accessibility, Dark/Light mode compatibility, and smooth performance.

> **Tip:** Use CommitFX's built-in **Export PNG (2x Retina)** button in the popup to generate a high-res showcase image of your profile and drop it right into `docs/preview.png`!

## Highlights — Noel Edition

### 1. Three Harmonious Noel Presets (Dark & Light Mode)
Smooth, luminous color ramps from `Lv0` to `Lv4` with glass specular highlights and soft glow — zero abrupt color clashing:
- **Evergreen & 3D Gift** — Pine greens glowing into warm ornament dots (`Lv3`) and crafted 3D-lid gift boxes with champagne bows (`Lv4`).
- **Nordic Frost** — Arctic midnight ramping into glacier blue and crisp 6-point ice crystals.
- **Snow Village Windows** — Turns contribution cells into cozy winter village windows glowing from dark to warm hearth light with snow-dusted sills.
- **Dec 24–25 Holiday Highlight** — Active contributions on Christmas Eve and Christmas Day shine with a golden star.

### 2. Living Winter Diorama
- **5-Tier Evolving Christmas Tree** — Automatically evolves based on your real yearly contributions parsed directly from GitHub's DOM:

| Yearly Contributions | Tier | Tree Name | Visual Details |
| :--- | :---: | :--- | :--- |
| `0 – 99` | Lv.1 | **Cây thông Mầm** | Compact 2-tier sapling, soft star, 2 lights |
| `100 – 199` | Lv.2 | **Cây thông Non** | 3-tier young pine, snow tips, 4 lights |
| `200 – 399` | Lv.3 | **Cây thông Lễ hội** | Lush 3-tier festive pine, 6 lights + 1 gift |
| `400 – 599` | Lv.4 | **Cây thông Lấp lánh** | 4-tier radiant pine, golden garland, 8 lights + 2 gifts |
| `600+` | Lv.5 | **Cây thông Hoàng Gia** | Grand 4-tier royal pine, glowing star halo, 3 garlands, 10 lights + 3 royal gifts |

- **Nordic A-Frame Chalet with Live Chimney Smoke** — Snow-laden A-frame roof, glowing triangular attic window, warm snow reflection, eaves fairy lights, and real rising `<canvas>` smoke drifting with mouse wind. Click the cabin to toggle its hearth light & smoke.
- **Illustrated Snowman & Rudolph Reindeer** — Snowman with holly top hat, striped scarf, rosy cheeks, and gently waving mittened arms; Rudolph with curved antlers, golden jingle bell, blinking eyes, and glowing red nose. Click either character for interactive hops and sparkle bursts.
- **4 Diorama Layouts** — Switch anytime in the popup between **Đầy đủ (Full Village)**, **Nhà gỗ (Cabin)**, **Tuần lộc (Rudolph)**, and **Cổ điển (Classic)**.
- **Dense 3-Layer Snowfall, Starfield & 2-Ribbon Aurora** — Up to ~186 flakes across fine dust, glowing snowballs, and rotating 6-point crystals, paired with twinkling night stars and slow-drifting preset-matched Aurora Borealis.
- **Interactive Hover Snow Dusting** — Soft white snow caps settle on `Lv3`/`Lv4` cells and scatter into micro snow-dust particles as you brush across them.
- **Glassmorphism Holiday Stats Badge** — Click the bottom-right gift pile to open a frosted glass summary showing your **Peak Commit Day**, **Longest Streak**, **Yearly Total**, and **Christmas Tree Tier** (no API keys or tokens required).
- **Reindeer Sleigh Easter Egg** — Summon Santa's sleigh across the roofline from the quick toolbar or popup.

### 3. Activity Overview — Aurora Pulse Radar
Transforms GitHub's plain 4-axis Activity Overview cross into a synchronized **Aurora Pulse Radar**:
- Reads exact axis geometry and real percentages (`Commits`, `Pull requests`, `Issues`, `Code review`) straight from GitHub's SVG.
- Adds 3 concentric polar rings, 15° Nordic compass ticks, a **2-layer rotating aurora sweep** with a crisp leading scanner ray, an expanding center sonar ping, traveling energy pulses along active axes, and glowing 4-point star beacons at data vertices.
- Automatically adapts to all 3 presets and both Dark & Light modes.

### 4. One-Click 2x Retina PNG Snapshot Exporter
Click **Chụp ảnh bảng Noel (PNG 2x)** in the popup to download a crisp `commitfx-<username>-<year>.png` card rendered via pure Canvas 2D (immune to CORS/CSP issues):
- Captures **both** the full Noel Contribution Diorama (header with `@username`, year, total commits, streak pill, cells, snowfall, evolved tree, A-Frame chalet with chimney smoke, Snowman & Rudolph) **and** the **Activity Overview + Aurora Pulse Radar** panel below.
- Ready to embed in GitHub profile READMEs, Discord, X/Twitter, or year-end recaps.

---

## Performance & Accessibility

- **Zero DOM corruption:** Cell artwork uses CSS custom properties + SVG data URIs (`background-image`), leaving GitHub's `<td>` elements, screen-reader text, and native hover tooltips 100% intact.
- **Battery & CPU friendly:** Canvas animations pause automatically when scrolled out of view (`IntersectionObserver`), respect `prefers-reduced-motion`, and include a one-click **Pause** button.
- **GitHub Turbo SPA ready:** Automatically re-attaches when switching years or navigating profiles.

---

## Installation

### Firefox (Local Testing — 5 seconds)
1. Clone or download this repository:
   ```bash
   git clone git@github.com:hoangtl2/CommitFX.git
   ```
2. Open `about:debugging#/runtime/this-firefox` in Firefox.
3. Click **Load Temporary Add-on...** and select `manifest.json`.
4. Open any GitHub profile (`https://github.com/<username>`) and click the **CommitFX** toolbar icon.

### Chrome / Edge / Brave
1. Open `chrome://extensions` (or `edge://extensions`).
2. Enable **Developer mode**.
3. Click **Load unpacked** and select the `CommitFX` folder.

### Packaging for Release (`.xpi` / `.zip`)
Build ready-to-upload packages for Firefox Add-ons (AMO) and Chrome/Edge into `dist/`:

```bash
./scripts/package.sh
```

---

## Project Structure

```text
CommitFX/
├── manifest.json                     # WebExtension MV3 manifest (Firefox gecko + Chrome)
├── assets/icons/                     # Vector master icon + 16/48/128 PNG icons
├── docs/                             # Architecture, design spec & roadmap
├── scripts/package.sh                # Zero-dependency .xpi / .zip packager
└── src/
    ├── shared/
    │   ├── storage.js                # Cross-browser storage.sync wrapper & defaults
    │   └── theme-registry.js         # Plug-in registry for seasonal Theme Packs
    ├── themes/noel/
    │   ├── svgs.js                   # Cell SVGs, 5-tier trees, A-Frame chalet, Snowman, Rudolph
    │   ├── presets.js                # 3 Noel presets (Dark/Light cells, aurora & radar tokens)
    │   └── index.js                  # Registers Noel Theme Pack
    ├── content/
    │   ├── stats-parser.js           # Zero-API GitHub DOM stats & streak parser
    │   ├── snow-engine.js            # 3-layer snow, stars, chimney smoke & particle bursts
    │   ├── radar-fx.js               # Activity Overview Aurora Pulse Radar enhancer
    │   ├── exporter.js               # Pure Canvas 2x Retina PNG exporter (Graph + Radar)
    │   ├── injector.js               # GitHub DOM injector, Turbo SPA & popup message bridge
    │   └── styles.css                # Scoped styles, glassmorphism toast & animations
    └── popup/
        ├── popup.html                # OLED dev-tool popup with live mini preview
        ├── popup.css
        └── popup.js
```

---

## Roadmap

See [docs/roadmap.md](docs/roadmap.md) for upcoming milestones:
- **v0.4.0:** Animated 4s WebM/GIF clip exporter, GitHub Pages live interactive demo, and GitHub Actions automated `.xpi`/`.zip` releases.
- **v1.0.0:** Multi-season Theme Packs (**Tết / Lunar New Year**, **Sakura Spring**, **Cyberpunk Neon**, **Halloween**) + Auto-Season mode.

## Contributing & License

Contributions and new Theme Packs are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.
Released under the [MIT License](LICENSE).
