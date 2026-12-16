# CommitFX v0.5.0 — Tết "Đại Hội Khai Xuân" Overhaul Design Specification

## Why v0.5.0?
While v0.4.0 introduced Tết presets and props, its structural skeleton (top horizontal wire + horizontal aurora ribbons + downward-falling particles + bottom shelf) still echoed the Noel winter diorama. **v0.5.0** gives Tết a completely distinct Vietnamese architectural identity, opposite particle physics, radiant imperial lacquer palettes, and exclusive interactive rituals.

## Key Architectural & Visual Breakthroughs
1. **4-Corner Vietnamese Architectural Frame (Zero Noel Wire Reskin):**
   - Crisp **Gold Meander Corner Filigree** (`Họa tiết Chữ Vạn`) at all 4 inner corners.
   - Asymmetric **Corner Blossom Branches** (`Cành Mai / Cành Đào / Đèn Lồng Hội An`) sweeping organically from top-left and top-right with swaying miniature red Lì Xì tags.
   - Centered **Hoành Phi Plaque** (`VẠN SỰ NHƯ Ý` / `KHAI XUÂN ĐẠI CÁT` / `AN KHANG THỊNH VƯỢNG`).
   - Slim left/right **Vertical Calligraphic Scrolls** (`XUÂN AN KHANG` · `TẾT THỊNH VƯỢNG`), auto-hidden on narrow viewports so zero commit cells are ever covered.
2. **Rotating 12-Ray Đông Sơn Bronze Drum Sunburst Backdrop:**
   - Replaces horizontal aurora bands with a slow-rotating golden 12-ray **Mặt Trống Đồng Đông Sơn** mandala + warm crimson-gold inner glow.
3. **Opposite-Gravity Motion Physics:**
   - Warm glowing **Sky Lanterns (`Thiên Đăng`)** drift **upward** from bottom to top (opposite to Noel's falling snow), paired with diagonal wind-swept **5-petal blossoms**.
4. **Two Exclusive Vietnamese Interactive Climax Moments:**
   - **Clickable Braided Red Firecracker String (`Tràng Pháo Đỏ`):** Mounted in top-right corner; clicking ignites a sequential fuse pop with bright flashes, showers red/pink paper confetti (`xác pháo`), and culminates in a grand **Giao Thừa Fireworks** volley.
   - **Golden Imperial Dragon Flyby (`Rồng Vàng Du Xuân`):** Undulating 16-segment golden-scaled dragon chasing a glowing pearl (`Ngọc Châu`) with stardust trail across the contribution sky.
5. **Upgraded Hero Art Craft:**
   - **Lush Multi-Layered 5-Tier Bonsai Trees (`Mai Vàng`, `Đào Phai`, `Quất Trĩu Quả`):** Sculpted imperial porcelain pot with gold medallion & mossy rim, sweeping asymmetric branches overflowing with dense multi-tone 5-petal blossom clusters, spring leaf sprigs, and hanging Lì Xì tags.
   - **Majestic Lion Head & Red Festival Drum (`Đầu Lân & Trống Hội Đỏ`):** Multi-shaded dimensional lacquer crimson & metallic gold Lion with scrolled horn, pom-pom crest, forehead mirror, blinking eyes, fluffy white-gold collar, paired with a gilded red festival drum that beats & bursts confetti on click.
6. **Authentic Đông Sơn Bronze Drum Activity Overview Radar:**
   - Dedicated Tet geometry in `radar-fx.js`: rotating 12-ray Đông Sơn Sun Star center hub, 36-tooth geometric sawtooth outer ring, warm golden sweep beam, and 5-petal blossom vertex beacons.
7. **Radiant Imperial Palettes (Dark & Light):**
   - `mai-vang` (**Sơn Son Hoàng Kim**): Radiant lacquer crimson (`#4f0b12 → #27050a → #420e09`) + warm Giấy Điệp Light Mode.
   - `dao-xuan` (**Vườn Đào Nắng Xuân**): Luminous spring rosewood (`#480b20 → #240712 → #3c0c18`) + blush paper Light Mode.
   - `hoi-an` (**Đêm Hội Phố Cổ**): Cinematic emerald Hoài River to glowing crimson-amber lantern night (`#07332c → #101e1c → #45150c`).
