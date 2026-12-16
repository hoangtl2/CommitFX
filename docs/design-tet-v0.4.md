# CommitFX v0.4.0 — Tết (Lunar New Year) Edition Design Specification

## Intent
Extend **CommitFX** into a true multi-season GitHub contribution graph decorator by introducing a luminous, craft-driven **Tết Edition ("Sơn Mài & Đêm Giao Thừa")** alongside the existing **Noel Edition**. Users switch seamlessly between `Noel` and `Tết` inside the popup without losing any Noel functionality.

## Visual Direction & Anti-Slop Principles
- **Vietnamese Lacquer & Lantern Craft (`Sơn Mài & Đêm Giao Thừa`):** Ground dark-mode cards in deep warm lacquer/rosewood/jade night tones so crimson, apricot gold, peach pink, and emerald commit cells radiate crisply while preserving `Lv0–Lv4` readability in both GitHub Dark and Light modes.
- **Zero Emoji Icons:** Every cell glyph, lantern, character, and popup icon is handcrafted vector SVG built with safe DOM APIs (`DOMParser` / `createElement` — zero `innerHTML` for Firefox AMO compliance).
- **Restrained Focal Motion:** One calm continuous ambient layer (wind-swept 3D-flip blossom petals + gold dust motes + gentle lantern sway) paired with purposeful interactive climax moments (choreographed Giao Thừa Fireworks, hover pollen dusting, clickable diorama characters, and Lì Xì Recap with Dev Fortune).

## Three Regional Vietnamese Presets
1. **`mai-vang` — Hoa Mai Phương Nam (Sơn Mài & Lì Xì):**
   - Deep lacquer brown-crimson backdrop (`#1b0c07` → `#221208`), warm amber-gold commit ramp, subtle 5-petal mai bud (`Lv3`), and **3D Red-and-Gold Bao Lì Xì** (`Lv4`).
   - Evolving tree: **Cây Mai Vàng** (5 tiers).
2. **`dao-xuan` — Hoa Đào Nhật Tân (Hồng Phấn & Đêm Xuân):**
   - Deep rosewood night backdrop (`#1d0a11` → `#220e15`), coral-to-blossom-pink ramp, tender peach bud (`Lv3`), and **5-Petal Blooming Peach Blossom** (`Lv4`).
   - Evolving tree: **Cây Đào Phai** (5 tiers).
3. **`hoi-an` — Phố Cổ Hội An (Đèn Lồng & Ngọc Lục Bảo):**
   - Deep Hoài River emerald-jade night transitioning to warm lantern glow (`#071917` → `#1c100d`), Bánh Chưng emerald to silk amber ramp, silk rib (`Lv3`), and **3D Glowing Hội An Lantern** (`Lv4`).
   - Evolving tree: **Cây Quất Trĩu Quả** (5 tiers).

## Interactive Features & Multi-Season Architecture
- **Top Roofline:** Silk festoon cord with alternating swaying Hội An lanterns and warm gold shimmer beads.
- **Canvas Particle & Fireworks Engine (`snow-engine.js`):** Extends the existing 60fps Canvas engine with `mode: 'tet'` for 3D-flipping petals, floating gold dust motes, rising tea steam, hover pollen dusting, and a 5-rocket choreographed **Giao Thừa Fireworks Show**.
- **Lunar New Year Highlight (2020–2030):** Automatically highlights `Mùng 1–3 Tết` cells (when commits > 0) with a radiant **Golden Lucky Coin** (`Đồng Xu Cát Tường`).
- **5-Tier Evolving Tết Tree:** Scales across `0–99` (*Chồi Non*), `100–199` (*Chớm Nụ*), `200–399` (*Khai Xuân*), `400–599` (*Rực Rỡ*), and `600+` (*Đại Thụ Đón Lộc* with hanging Lì Xì and golden aura).
- **Bottom Diorama (4 selectable layouts: `Full`, `Lion`, `Tea`, `Minimal`):**
  - Stylized auspicious cloud & blossom ground (`mây cát tường`).
  - Interactive **Lion Head (`Đầu Lân`)** with blinking eyes & confetti hop.
  - Interactive **Tea & Bánh Chưng** corner emitting live rising tea steam.
  - Interactive **Lì Xì & Gold Ingot Pile** opening the **Lì Xì Recap** glassmorphism toast with Peak Day, Longest Streak, Tree Tier, and a re-rollable **Quẻ Code Đầu Năm**.
- **Activity Overview Radar & 2x Retina PNG Export:** Automatically syncs `RadarFX` to each Tet preset and exports full-profile 2x PNG cards for both Noel and Tet editions.
