# Contributing to CommitFX

Contributions are welcome — especially new **Theme Packs** (Lunar New Year, Halloween, Sakura, Cyberpunk, Matrix, etc.) and performance improvements!

## Adding a New Theme Pack

CommitFX uses a lightweight zero-build Theme Registry (`src/shared/theme-registry.js`).

1. Create a new folder under `src/themes/<your-theme>/`:
   - `svgs.js` — Inline SVG builders (prefer crisp vector SVGs over emojis).
   - `presets.js` — Color ramps (`levels[0..4]`) with smooth visual progression across both Dark and Light modes.
   - `index.js` — Call `window.CommitFX.ThemeRegistry.register(...)`.
2. Add your theme scripts to `manifest.json` (`content_scripts[0].js`) and `src/popup/popup.html`.
3. Test on Firefox (`about:debugging#/runtime/this-firefox`) on a GitHub profile page, including year switching and Dark/Light mode.

## Design Guidelines

- **Respect the data:** Never obscure contribution cells or break GitHub's native hover tooltips.
- **Smooth color ramps:** Ensure `data-level` `0` through `4` progresses naturally in brightness/saturation.
- **Zero jank:** Use `<canvas>` or GPU-composited `transform`/`opacity` animations, pause off-screen, and honor `prefers-reduced-motion`.
