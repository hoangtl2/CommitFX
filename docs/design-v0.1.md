# CommitFX v0.1.0 — Noel Edition Design Specification

## Intent
Turn GitHub's contribution graph into a cohesive, joyful Christmas winter diorama that preserves commit readability while feeling crafted and interactive.

## Core Decisions
- **Platform:** Zero-build Vanilla WebExtension (Manifest V3), Firefox-first (free publishing on AMO) and Chrome/Edge compatible.
- **Color Harmony:** Avoid jarring hue jumps (such as green directly to harsh red). Every preset uses a perceptually smooth ramp from `Lv0` to `Lv4`:
  1. `evergreen`: Deep winter slate -> Pine green -> Glowing ornament (`Lv3`) -> 3D-lid emerald/champagne Gift Box (`Lv4`).
  2. `nordic`: Arctic night -> Glacier blues -> Crisp 6-point Ice Crystal (`Lv4`).
  3. `village`: Dark winter window -> Warm hearth amber -> Glowing lit cottage window with snow sill (`Lv4`).
- **3-Layer Diorama:**
  - Roofline: Soft snow overhang + alternating-pulse fairy lights.
  - Canvas FX: Dense 3-layer snow (fine dust, soft flakes, rotating 6-point crystals) with gentle mouse-wind drift and click burst particles.
  - Ground: Sleek bottom snowbank (slim profile) anchoring an interactive Snowman and Christmas Tree without overlapping any commit cells.
- **Performance & Accessibility:** `IntersectionObserver` auto-pause when offscreen, `prefers-reduced-motion` support, inline Pause button, SVG-only UI (no emoji icons).
