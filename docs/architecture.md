# CommitFX Architecture

## Zero-Build Namespace Pattern

CommitFX runs as a zero-dependency Manifest V3 WebExtension. Scripts share a single namespaced global (`window.CommitFX`) loaded in deterministic order by `manifest.json` (on GitHub) and `src/popup/popup.html` (in the popup):

1. `src/shared/storage.js` — Cross-browser (`browser` / `chrome`) `storage.sync` wrapper with defaults and change listener.
2. `src/shared/theme-registry.js` — Central registry holding Theme Packs and their presets.
3. `src/themes/<pack>/*` — Self-contained theme packs (`noel`, `tet`, `reef`, and `tokyo-rain`, each with `svgs.js`, `presets.js`, `index.js`).
4. `src/content/snow-engine.js` — Lightweight `<canvas>` particle renderer supporting Noel 3-layer snow, Tết blossoms/sky lanterns/dragon, Deep Reef buoyant bubbles/plankton/Manta Ray, and Midnight City slanted rain/puddle ripples/Shinkansen.
5. `src/content/injector.js` — GitHub DOM discovery, Turbo SPA re-attachment, CSS variable & data-URI cell styling, lunar/Christmas holiday highlighting, and multi-season diorama mounting.

## Preserving GitHub DOM Semantics

GitHub's modern contribution calendar uses `<td class="ContributionCalendar-day" data-date="YYYY-MM-DD" data-level="0..4">` with screen-reader spans and linked `<tool-tip>` elements.

To avoid breaking tooltips or accessibility:
- Cell artwork (3D Gift Box, Ice Crystal, Lit Village Window, Holiday Star) is applied via CSS custom properties + SVG data URIs (`background-image`), never by mutating `<td>` innerHTML.
- The falling snow `<canvas>` uses `pointer-events: none` so hover and click events pass straight through to GitHub's cells.
- Diorama props (roofline lights, bottom snowbank, Snowman, Christmas Tree) mount in dedicated non-overlapping slots around `.js-calendar-graph`.
