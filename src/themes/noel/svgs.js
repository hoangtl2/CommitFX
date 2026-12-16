(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  function toDataUri(svg) {
    const compact = svg.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
    const encoded = encodeURIComponent(compact).replace(/'/g, '%27');
    return `url('data:image/svg+xml,${encoded}')`;
  }

  function parseSvgNode(svgString) {
    if (!svgString) return null;
    const withNs = svgString.includes('xmlns=')
      ? svgString
      : svgString.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
    const doc = new DOMParser().parseFromString(withNs, 'image/svg+xml');
    const svgEl = doc.documentElement;
    if (!svgEl || svgEl.nodeName.toLowerCase() !== 'svg') return null;
    return document.importNode(svgEl, true);
  }

  function setSvgContent(container, svgString) {
    container.replaceChildren();
    const node = parseSvgNode(svgString);
    if (node) container.appendChild(node);
  }

  // Crafted 12x12 commit cell SVGs (rendered via CSS background-image so GitHub <td> tooltips remain intact)
  const GIFT_EVERGREEN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <path d="M6 3 C4.4 0.8 2.8 2.2 4.6 3.2 Z" fill="#fef9c3"/>
    <path d="M6 3 C7.6 0.8 9.2 2.2 7.4 3.2 Z" fill="#fef9c3"/>
    <rect x="1.4" y="4.8" width="9.2" height="6.4" rx="1.2" fill="#0d9488"/>
    <rect x="0.8" y="3" width="10.4" height="2.4" rx="0.8" fill="#2dd4bf"/>
    <rect x="1.4" y="5.3" width="9.2" height="0.8" fill="rgba(0,0,0,0.22)"/>
    <rect x="5.2" y="3" width="1.6" height="8.2" fill="#fef08a"/>
    <circle cx="6" cy="3.1" r="0.95" fill="#fbbf24"/>
  </svg>`;

  const ORNAMENT_DOT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3.6" fill="#fde047" opacity="0.24"/>
    <circle cx="6" cy="6" r="2.1" fill="#fef08a" opacity="0.94"/>
  </svg>`;

  const ICE_CRYSTAL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <polygon points="6,1.2 10.8,6 6,10.8 1.2,6" fill="rgba(255,255,255,0.25)"/>
    <path d="M6 1.8V10.2M2.3 3.9L9.7 8.1M9.7 3.9L2.3 8.1" stroke="#ffffff" stroke-width="1.05" stroke-linecap="round"/>
    <circle cx="6" cy="6" r="1.25" fill="#e0f2fe"/>
  </svg>`;

  const SNOWFLAKE_SUBTLE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <path d="M6 2.4V9.6M2.4 6H9.6M3.5 3.5L8.5 8.5M8.5 3.5L3.5 8.5" stroke="rgba(240,249,255,0.8)" stroke-width="0.95" stroke-linecap="round"/>
  </svg>`;

  const WINDOW_LIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="0.8" y="0.8" width="10.4" height="10.4" rx="1.6" fill="#f59e0b"/>
    <rect x="1.8" y="1.8" width="3.7" height="3.6" rx="0.5" fill="#fef9c3"/>
    <rect x="6.5" y="1.8" width="3.7" height="3.6" rx="0.5" fill="#fef08a"/>
    <rect x="1.8" y="6.3" width="3.7" height="3.5" rx="0.5" fill="#fde047"/>
    <rect x="6.5" y="6.3" width="3.7" height="3.5" rx="0.5" fill="#fef08a"/>
    <rect x="0.6" y="10.2" width="10.8" height="1.5" rx="0.7" fill="#f1f5f9"/>
  </svg>`;

  const WINDOW_WARM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <line x1="6" y1="1.5" x2="6" y2="10.5" stroke="rgba(69,26,3,0.45)" stroke-width="1"/>
    <line x1="1.5" y1="6" x2="10.5" y2="6" stroke="rgba(69,26,3,0.45)" stroke-width="1"/>
  </svg>`;

  const XMAS_STAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <polygon points="6,0.9 7.3,4.2 11,4.5 8.1,6.9 9,10.5 6,8.6 3,10.5 3.9,6.9 1,4.5 4.7,4.2" fill="#fde047"/>
  </svg>`;

  // Upgraded bigger, storybook-illustrated Snowman (42x48px)
  const SNOWMAN = `<svg width="42" height="48" viewBox="0 0 44 50" fill="none" aria-hidden="true">
    <!-- Ground shadow -->
    <ellipse cx="22" cy="46.5" rx="13" ry="2.4" fill="rgba(148,163,184,0.46)"/>
    <!-- Twig arms with cute red mittens (gentle idle wave) -->
    <g class="cfx-snowman-arm-l">
      <path d="M12.5,31 L4.5,24.5 M7.5,27 L5,28.5" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="4.2" cy="24.2" r="2.1" fill="#dc2626"/>
    </g>
    <g class="cfx-snowman-arm-r">
      <path d="M31.5,31 L39.5,24.5 M36.5,27 L39,28.5" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="39.8" cy="24.2" r="2.1" fill="#dc2626"/>
    </g>
    <!-- Lower plush snowball with soft icy shading -->
    <circle cx="22" cy="36.5" r="10.2" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.7"/>
    <path d="M13.5,41.2 A10.2,10.2 0 0,0 31.8,38.5 A10.8,9.6 0 0,1 13.5,41.2 Z" fill="#dbeafe" opacity="0.85"/>
    <!-- Coal buttons -->
    <circle cx="22" cy="33" r="1.25" fill="#1e293b"/>
    <circle cx="22" cy="37.2" r="1.25" fill="#1e293b"/>
    <circle cx="22" cy="41.4" r="1.2" fill="#1e293b"/>
    <!-- Head snowball -->
    <circle cx="22" cy="19.5" r="7.6" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.7"/>
    <path d="M15.8,23.2 A7.6,7.6 0 0,0 29.2,21.5 A8,7 0 0,1 15.8,23.2 Z" fill="#e0f2fe" opacity="0.75"/>
    <!-- Rosy cheeks -->
    <ellipse cx="17.2" cy="21" rx="1.7" ry="1.1" fill="#fb7185" opacity="0.52"/>
    <ellipse cx="26.8" cy="21" rx="1.7" ry="1.1" fill="#fb7185" opacity="0.52"/>
    <!-- Expressive eyes with catchlights -->
    <circle cx="19.2" cy="18" r="1.35" fill="#0f172a"/>
    <circle cx="18.8" cy="17.5" r="0.45" fill="#ffffff"/>
    <circle cx="24.8" cy="18" r="1.35" fill="#0f172a"/>
    <circle cx="24.4" cy="17.5" r="0.45" fill="#ffffff"/>
    <!-- Cheerful dotted smile -->
    <circle cx="19.5" cy="22.8" r="0.55" fill="#334155"/>
    <circle cx="21.2" cy="23.4" r="0.55" fill="#334155"/>
    <circle cx="22.9" cy="23.4" r="0.55" fill="#334155"/>
    <circle cx="24.5" cy="22.8" r="0.55" fill="#334155"/>
    <!-- Sculpted carrot nose -->
    <path d="M22,19.4 L29.2,20.8 C29.6,20.9 29.5,21.7 29,21.8 L22,21.6 Z" fill="#f97316"/>
    <path d="M22,19.6 L28.4,20.7 L22,20.5 Z" fill="#fdba74" opacity="0.6"/>
    <!-- Cozy knitted red & cream striped scarf -->
    <rect x="14.2" y="25.2" width="15.6" height="4" rx="2" fill="#dc2626"/>
    <rect x="17.2" y="25.2" width="2" height="4" fill="#fef3c7" opacity="0.85"/>
    <rect x="24.8" y="25.2" width="2" height="4" fill="#fef3c7" opacity="0.85"/>
    <path d="M25.2,27.6 L29.4,27.6 L30.8,35.6 L26.4,35.6 Z" fill="#b91c1c"/>
    <path d="M26.2,31.2 L30,31.2 L30.3,32.7 L26.4,32.7 Z" fill="#fef3c7" opacity="0.85"/>
    <!-- Festive tilted top hat with holly berry sprig -->
    <g transform="rotate(-7 22 12)">
      <rect x="14.5" y="3.2" width="15" height="9.2" rx="1.8" fill="#1e293b"/>
      <rect x="14.5" y="9.8" width="15" height="2.6" fill="#dc2626"/>
      <rect x="11" y="11.8" width="22" height="2.6" rx="1.3" fill="#0f172a"/>
      <!-- Snow dust on hat top -->
      <path d="M15.8,3.6 Q22,2.2 28.2,3.6" stroke="#f8fafc" stroke-width="1.4" stroke-linecap="round" opacity="0.85"/>
      <!-- Holly leaves + berries -->
      <ellipse cx="26.5" cy="11.2" rx="2.4" ry="1.1" transform="rotate(-24 26.5 11.2)" fill="#22c55e"/>
      <ellipse cx="29.4" cy="11.5" rx="2.2" ry="1.05" transform="rotate(20 29.4 11.5)" fill="#16a34a"/>
      <circle cx="27.8" cy="11.4" r="1.05" fill="#ef4444"/>
      <circle cx="29.2" cy="12.3" r="0.9" fill="#ef4444"/>
    </g>
  </svg>`;

  function getTreeTier(totalContributions) {
    const n = Number(totalContributions) || 0;
    if (n >= 600) {
      return { tier: 5, name: 'Royal Pine', range: '600+', nextAt: null };
    }
    if (n >= 400) {
      return { tier: 4, name: 'Radiant Pine', range: '400–599', nextAt: 600 };
    }
    if (n >= 200) {
      return { tier: 3, name: 'Festive Pine', range: '200–399', nextAt: 400 };
    }
    if (n >= 100) {
      return { tier: 2, name: 'Young Pine', range: '100–199', nextAt: 200 };
    }
    return { tier: 1, name: 'Sapling Pine', range: '0–99', nextAt: 100 };
  }

  function buildChristmasTree(tier = 3) {
    // Tier 1 (0–99): Sapling pine
    if (tier <= 1) {
      return `<svg width="32" height="36" viewBox="0 0 36 40" fill="none" aria-hidden="true">
        <ellipse cx="18" cy="37.2" rx="8.5" ry="1.8" fill="rgba(148,163,184,0.4)"/>
        <polygon points="18,6 19.2,8.6 22,9 19.8,10.8 20.4,13.6 18,12.1 15.6,13.6 16.2,10.8 14,9 16.8,8.6" fill="#fde68a"/>
        <polygon points="18,12 10.5,23 25.5,23" fill="#166534"/>
        <polygon points="18,19 8,32.5 28,32.5" fill="#15803d"/>
        <path d="M13,23 Q18,21.5 23,23" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round" opacity="0.72"/>
        <rect x="15.8" y="32.5" width="4.4" height="4.5" rx="0.8" fill="#78350f"/>
        <g class="cfx-tree-lights">
          <circle class="cfx-twinkle-a" cx="16" cy="21" r="1.4" fill="#fde047"/>
          <circle class="cfx-twinkle-b" cx="20.5" cy="28" r="1.4" fill="#38bdf8"/>
        </g>
      </svg>`;
    }

    // Tier 2 (100–199): Young 3-tier pine
    if (tier === 2) {
      return `<svg width="38" height="42" viewBox="0 0 42 46" fill="none" aria-hidden="true">
        <ellipse cx="21" cy="43.2" rx="10" ry="2" fill="rgba(148,163,184,0.42)"/>
        <polygon points="21,3 22.4,6.2 25.8,6.6 23.2,8.8 24,12.2 21,10.4 18,12.2 18.8,8.8 16.2,6.6 19.6,6.2" fill="#fde047"/>
        <polygon points="21,10 13,20.5 29,20.5" fill="#14532d"/>
        <polygon points="21,16.5 10.5,29 31.5,29" fill="#166534"/>
        <polygon points="21,24 7.5,38 34.5,38" fill="#15803d"/>
        <path d="M15.5,20.5 Q21,18.8 26.5,20.5" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
        <path d="M13,29 Q21,27 29,29" stroke="#e0f2fe" stroke-width="1.2" stroke-linecap="round" opacity="0.75"/>
        <rect x="18.5" y="38" width="5" height="5" rx="0.9" fill="#78350f"/>
        <g class="cfx-tree-lights">
          <circle class="cfx-twinkle-a" cx="18.5" cy="18" r="1.4" fill="#fde047"/>
          <circle class="cfx-twinkle-b" cx="24" cy="24.5" r="1.4" fill="#fb7185"/>
          <circle class="cfx-twinkle-a" cx="15.5" cy="31.5" r="1.4" fill="#38bdf8"/>
          <circle class="cfx-twinkle-b" cx="25.5" cy="34" r="1.4" fill="#fde047"/>
        </g>
      </svg>`;
    }

    // Tier 3 (200–399): Festive 3-tier pine + 1 gift
    if (tier === 3) {
      return `<svg width="44" height="48" viewBox="0 0 48 52" fill="none" aria-hidden="true">
        <ellipse cx="22" cy="49" rx="12" ry="2.2" fill="rgba(148,163,184,0.44)"/>
        <polygon points="22,2 23.8,5.8 28,6.3 24.8,9 25.8,13.2 22,11 18.2,13.2 19.2,9 16,6.3 20.2,5.8" fill="#fde047"/>
        <polygon points="22,10 13,22 31,22" fill="#14532d"/>
        <polygon points="22,17.5 10,32 34,32" fill="#166534"/>
        <polygon points="22,26 6.5,43 37.5,43" fill="#15803d"/>
        <path d="M15.5,22 Q22,20 28.5,22" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
        <path d="M12.5,32 Q22,29.8 31.5,32" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity="0.78"/>
        <rect x="19.2" y="43" width="5.6" height="5.6" rx="0.9" fill="#78350f"/>
        <!-- 1 Gift at base -->
        <rect x="31" y="41.5" width="9.5" height="7" rx="1.2" fill="#0d9488"/>
        <rect x="30.2" y="40" width="11" height="2.4" rx="0.8" fill="#2dd4bf"/>
        <rect x="35" y="40" width="1.6" height="8.5" fill="#fef08a"/>
        <g class="cfx-tree-lights">
          <circle class="cfx-twinkle-a" cx="19" cy="18.5" r="1.5" fill="#fde047"/>
          <circle class="cfx-twinkle-b" cx="25.5" cy="24" r="1.5" fill="#fb7185"/>
          <circle class="cfx-twinkle-a" cx="16" cy="29" r="1.5" fill="#38bdf8"/>
          <circle class="cfx-twinkle-b" cx="27.5" cy="34.5" r="1.5" fill="#fde047"/>
          <circle class="cfx-twinkle-a" cx="14.5" cy="38.5" r="1.5" fill="#fb7185"/>
          <circle class="cfx-twinkle-b" cx="23" cy="39.5" r="1.5" fill="#34d399"/>
        </g>
      </svg>`;
    }

    // Tier 4 (400–599): Radiant 4-tier pine + garland + 2 gifts
    if (tier === 4) {
      return `<svg width="50" height="54" viewBox="0 0 54 58" fill="none" aria-hidden="true">
        <ellipse cx="26" cy="54.8" rx="15" ry="2.4" fill="rgba(148,163,184,0.44)"/>
        <circle class="cfx-star-halo" cx="26" cy="7.5" r="6.5" fill="rgba(253,224,71,0.28)"/>
        <polygon points="26,1.5 28,5.8 32.8,6.3 29.2,9.3 30.3,14 26,11.5 21.7,14 22.8,9.3 19.2,6.3 24,5.8" fill="#fde047"/>
        <polygon points="26,10.5 17,22 35,22" fill="#14532d"/>
        <polygon points="26,17 13.5,31 38.5,31" fill="#166534"/>
        <polygon points="26,24.5 10,40.5 42,40.5" fill="#15803d"/>
        <polygon points="26,33 7,48.5 45,48.5" fill="#16a34a"/>
        <!-- Snow tips -->
        <path d="M19,22 Q26,20.2 33,22" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
        <path d="M16,31 Q26,28.8 36,31" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
        <path d="M12.5,40.5 Q26,38.2 39.5,40.5" stroke="#e0f2fe" stroke-width="1.3" stroke-linecap="round" opacity="0.8"/>
        <!-- Golden garland -->
        <path d="M17.5,25 Q26,29.5 34.5,24.5" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.85"/>
        <path d="M13.5,35.5 Q26,41 38.5,35" stroke="#fde68a" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.85"/>
        <rect x="23" y="48.5" width="6" height="6" rx="1" fill="#78350f"/>
        <!-- 2 Gifts -->
        <rect x="9" y="47.5" width="9" height="6.8" rx="1.2" fill="#dc2626"/>
        <rect x="8.3" y="46" width="10.4" height="2.2" rx="0.7" fill="#ef4444"/>
        <rect x="12.7" y="46" width="1.6" height="8.3" fill="#fef08a"/>
        <rect x="35.5" y="47" width="10" height="7.3" rx="1.2" fill="#0d9488"/>
        <rect x="34.7" y="45.5" width="11.6" height="2.3" rx="0.7" fill="#2dd4bf"/>
        <rect x="39.7" y="45.5" width="1.6" height="8.8" fill="#fef08a"/>
        <g class="cfx-tree-lights">
          <circle class="cfx-twinkle-a" cx="23" cy="18.5" r="1.6" fill="#fde047"/>
          <circle class="cfx-twinkle-b" cx="29.5" cy="23.5" r="1.6" fill="#fb7185"/>
          <circle class="cfx-twinkle-a" cx="19.5" cy="28" r="1.6" fill="#38bdf8"/>
          <circle class="cfx-twinkle-b" cx="31.5" cy="33.5" r="1.6" fill="#fde047"/>
          <circle class="cfx-twinkle-a" cx="16.5" cy="38" r="1.6" fill="#fb7185"/>
          <circle class="cfx-twinkle-b" cx="26.5" cy="39" r="1.6" fill="#38bdf8"/>
          <circle class="cfx-twinkle-a" cx="35.5" cy="43.5" r="1.6" fill="#fde047"/>
          <circle class="cfx-twinkle-b" cx="20.5" cy="44.5" r="1.6" fill="#fb7185"/>
        </g>
      </svg>`;
    }

    // Tier 5 (600+): Royal Christmas Tree — grand 4-tier, radiant golden star halo, shimmer garland & 3 royal gifts
    return `<svg width="58" height="62" viewBox="0 0 62 66" fill="none" aria-hidden="true">
      <ellipse cx="31" cy="62.5" rx="20" ry="2.6" fill="rgba(148,163,184,0.45)"/>
      <!-- Radiant golden star aura -->
      <circle class="cfx-star-halo" cx="31" cy="8.5" r="8.5" fill="rgba(253,224,71,0.34)"/>
      <circle cx="31" cy="8.5" r="5.2" fill="rgba(254,249,195,0.45)"/>
      <polygon points="31,1 33.4,6 39,6.6 34.8,10.2 36.1,15.8 31,12.8 25.9,15.8 27.2,10.2 23,6.6 28.6,6" fill="#fde047"/>
      <!-- 4 lush royal evergreen tiers -->
      <polygon points="31,11.5 20.5,24.5 41.5,24.5" fill="#14532d"/>
      <polygon points="31,18.5 16.5,34.5 45.5,34.5" fill="#166534"/>
      <polygon points="31,26.5 12,45 50,45" fill="#15803d"/>
      <polygon points="31,35.5 7.5,55 54.5,55" fill="#16a34a"/>
      <!-- Crisp snow accents on branches -->
      <path d="M23,24.5 Q31,22.4 39,24.5" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round" opacity="0.86"/>
      <path d="M19,34.5 Q31,32 43,34.5" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round" opacity="0.86"/>
      <path d="M14.5,45 Q31,42.2 47.5,45" stroke="#e0f2fe" stroke-width="1.5" stroke-linecap="round" opacity="0.86"/>
      <!-- Royal golden garland ribbons -->
      <path d="M21,27.5 Q31,32.5 41,27" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.9"/>
      <path d="M16.5,38.5 Q31,44.5 45.5,38" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.9"/>
      <path d="M12,49.5 Q31,55.5 50,49" stroke="#fde047" stroke-width="1.5" stroke-linecap="round" fill="none" opacity="0.9"/>
      <!-- Trunk -->
      <rect x="27.5" y="55" width="7" height="6.8" rx="1.2" fill="#78350f"/>
      <!-- 3 Stacked Royal Gifts at base -->
      <rect x="7" y="53.5" width="11" height="8" rx="1.4" fill="#dc2626"/>
      <rect x="6.2" y="51.8" width="12.6" height="2.5" rx="0.8" fill="#ef4444"/>
      <rect x="11.6" y="51.8" width="1.8" height="9.7" fill="#fef08a"/>
      <rect x="43" y="53" width="11.5" height="8.5" rx="1.4" fill="#0d9488"/>
      <rect x="42.2" y="51.2" width="13.1" height="2.6" rx="0.8" fill="#2dd4bf"/>
      <rect x="47.8" y="51.2" width="1.9" height="10.3" fill="#fef08a"/>
      <rect x="33.5" y="55.2" width="8.5" height="6.3" rx="1.2" fill="#0284c7"/>
      <rect x="32.9" y="53.8" width="9.7" height="2.1" rx="0.7" fill="#38bdf8"/>
      <rect x="37" y="53.8" width="1.5" height="7.7" fill="#e0f2fe"/>
      <!-- 10 Twinkling Royal Ornaments -->
      <g class="cfx-tree-lights">
        <circle class="cfx-twinkle-a" cx="27.5" cy="20.5" r="1.8" fill="#fde047"/>
        <circle class="cfx-twinkle-b" cx="35" cy="25.5" r="1.8" fill="#fb7185"/>
        <circle class="cfx-twinkle-a" cx="23.5" cy="30.5" r="1.8" fill="#38bdf8"/>
        <circle class="cfx-twinkle-b" cx="37.5" cy="36" r="1.8" fill="#fde047"/>
        <circle class="cfx-twinkle-a" cx="20.5" cy="40.5" r="1.8" fill="#fb7185"/>
        <circle class="cfx-twinkle-b" cx="31" cy="41.5" r="1.8" fill="#38bdf8"/>
        <circle class="cfx-twinkle-a" cx="42" cy="43" r="1.8" fill="#fde047"/>
        <circle class="cfx-twinkle-b" cx="16.5" cy="49.5" r="1.8" fill="#38bdf8"/>
        <circle class="cfx-twinkle-a" cx="28" cy="50.5" r="1.8" fill="#fb7185"/>
        <circle class="cfx-twinkle-b" cx="44" cy="50.5" r="1.8" fill="#fde047"/>
      </g>
    </svg>`;
  }

  const CHRISTMAS_TREE = buildChristmasTree(3);

  const SLEIGH = `<svg width="60" height="20" viewBox="0 0 60 20" fill="none" aria-hidden="true">
    <circle cx="4" cy="12" r="1.2" fill="#fde047" opacity="0.7"/>
    <circle cx="10" cy="9" r="1" fill="#fde047" opacity="0.9"/>
    <path d="M14 14 L26 14 C28 14 29 12 29 10 L26 10 L25 12 L16 12 Z" fill="#dc2626"/>
    <path d="M13 16 L28 16 C30 16 31 14.5 31 13" stroke="#fbbf24" stroke-width="1.2" stroke-linecap="round"/>
    <circle cx="20" cy="8.5" r="2.2" fill="#dc2626"/>
    <circle cx="17.5" cy="7.5" r="1" fill="#f8fafc"/>
    <line x1="28" y1="11" x2="40" y2="10" stroke="#fbbf24" stroke-width="0.75" opacity="0.85"/>
    <rect x="40" y="9" width="8.5" height="4.2" rx="1.5" fill="#b45309"/>
    <rect x="46.5" y="6.2" width="4.2" height="3.6" rx="1" fill="#b45309"/>
    <circle cx="51.2" cy="8" r="1.2" fill="#ef4444"/>
    <path d="M47.5 6.2 L46.3 3.5 M49 6.2 L50.2 3.5" stroke="#fde68a" stroke-width="0.95" stroke-linecap="round"/>
  </svg>`;

  const COZY_CABIN = `<svg width="56" height="52" viewBox="0 0 70 66" fill="none" aria-hidden="true">
    <!-- Warm golden light spill reflected on snow -->
    <g class="cfx-cabin-glow">
      <ellipse cx="35" cy="60" rx="22" ry="4.5" fill="rgba(253,224,71,0.26)"/>
      <ellipse cx="35" cy="60" rx="14" ry="2.4" fill="rgba(254,240,138,0.34)"/>
    </g>
    <!-- Stone chimney (smoke origin at x~0.70, y~0.24) -->
    <rect x="45.5" y="19" width="6.5" height="14" rx="1" fill="#64748b"/>
    <rect x="44.5" y="17.5" width="8.5" height="2.4" rx="0.8" fill="#94a3b8"/>
    <rect x="45.2" y="17" width="7" height="1.2" rx="0.6" fill="#f8fafc"/>
    <!-- Dark timber A-frame walls -->
    <polygon points="35,12 12,58 58,58" fill="#451a03"/>
    <polygon points="35,14 15,58 55,58" fill="#78350f"/>
    <!-- Stone foundation -->
    <rect x="14" y="54" width="42" height="4.5" rx="1" fill="#475569"/>
    <!-- Glowing A-frame upper & lower windows (toggle hearth light on click) -->
    <g class="cfx-cabin-glow">
      <polygon points="35,21 25,38 45,38" fill="#f59e0b"/>
      <polygon points="35,23 27.5,37 42.5,37" fill="#fef08a"/>
      <line x1="35" y1="21" x2="35" y2="38" stroke="#451a03" stroke-width="1.3"/>
      <rect x="20.5" y="41" width="12" height="11" rx="1" fill="#f59e0b"/>
      <rect x="21.5" y="42" width="4.5" height="4" fill="#fef9c3"/>
      <rect x="27" y="42" width="4.5" height="4" fill="#fef08a"/>
      <rect x="21.5" y="47" width="4.5" height="4" fill="#fde047"/>
      <rect x="27" y="47" width="4.5" height="4" fill="#fef08a"/>
    </g>
    <!-- Wooden front door + holiday wreath -->
    <rect x="37" y="41" width="10.5" height="14.5" rx="1.2" fill="#2e1103" stroke="#92400e" stroke-width="0.9"/>
    <circle cx="42.2" cy="46" r="2.2" stroke="#22c55e" stroke-width="1.2" fill="none"/>
    <circle cx="42.2" cy="44" r="0.7" fill="#ef4444"/>
    <circle cx="45.2" cy="49.5" r="0.9" fill="#fde047"/>
    <!-- Crisp snow-laden A-frame roof edges -->
    <path d="M35,8.5 L8.5,56.5 C7.8,57.8 9.2,59 10.6,58.2 L14,56.5 L35,16.5 L56,56.5 L59.4,58.2 C60.8,59 62.2,57.8 61.5,56.5 Z" fill="#f8fafc"/>
    <path d="M35,8.5 L10,55.5 L13.5,55.5 L35,14.5 L56.5,55.5 L60,55.5 Z" fill="#bae6fd" opacity="0.55"/>
    <!-- Subtle eaves fairy lights -->
    <g class="cfx-cabin-glow">
      <circle class="cfx-twinkle-a" cx="23" cy="36" r="1.5" fill="#fde047"/>
      <circle class="cfx-twinkle-b" cx="35" cy="15" r="1.7" fill="#fb7185"/>
      <circle class="cfx-twinkle-a" cx="47" cy="36" r="1.5" fill="#38bdf8"/>
    </g>
  </svg>`;

  // Upgraded bigger, storybook-illustrated Rudolph Reindeer (48x50px)
  const RUDOLPH = `<svg width="48" height="50" viewBox="0 0 54 56" fill="none" aria-hidden="true">
    <!-- Ground shadow -->
    <ellipse cx="29" cy="52.6" rx="16.5" ry="2.6" fill="rgba(148,163,184,0.46)"/>
    <!-- Graceful sculpted golden-oak antlers -->
    <path d="M18.5,15 C16.5,10 14,7.5 11.5,5.5 M14.2,8.4 L10,9.2 M16,10.5 L15.8,4.2" stroke="#fde68a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24.5,15 C26.8,9.8 29.8,7.2 33,5.2 M28.8,8.5 L33.5,9.6 M27,10.5 L28,3.8" stroke="#f59e0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M24.5,15 C26.8,9.8 29.8,7.2 33,5.2 M28.8,8.5 L33.5,9.6 M27,10.5 L28,3.8" stroke="#fef08a" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/>
    <!-- Back legs (darker warm chestnut) -->
    <path d="M25.5,38 L24.5,49.5 C24.4,50.4 25.2,51 26.2,51 L27.6,51 C28.4,51 29,50.3 29,49.4 L29.2,38 Z" fill="#78350f"/>
    <path d="M39.5,38 L40.5,49.5 C40.6,50.4 41.4,51 42.4,51 L43.8,51 C44.6,51 45.2,50.3 45,49.4 L43.4,38 Z" fill="#78350f"/>
    <!-- Front legs -->
    <path d="M20.2,37 L19.4,50 C19.3,50.9 20.1,51.6 21.1,51.6 L22.7,51.6 C23.6,51.6 24.2,50.9 24.2,50 L24.6,37 Z" fill="#92400e"/>
    <path d="M35.2,37 L36.2,50 C36.3,50.9 37.1,51.6 38.1,51.6 L39.7,51.6 C40.6,51.6 41.2,50.9 41.1,50 L39.8,37 Z" fill="#92400e"/>
    <!-- Hooves -->
    <rect x="19.3" y="49.2" width="4.9" height="2.6" rx="1.1" fill="#1e293b"/>
    <rect x="24.5" y="48.8" width="4.5" height="2.4" rx="1" fill="#1e293b"/>
    <rect x="36.2" y="49.2" width="4.9" height="2.6" rx="1.1" fill="#1e293b"/>
    <rect x="40.5" y="48.8" width="4.5" height="2.4" rx="1" fill="#1e293b"/>
    <!-- Fluffy white-tipped tail -->
    <path d="M44.5,30 C48.5,27 51,28.8 49.5,32.5 C48.2,34.8 45.5,34.8 44,33.2 Z" fill="#92400e"/>
    <path d="M47,29 C49.6,28 51,29.5 49.6,32.2 C48.6,33.8 46.8,33.6 46,32.5 Z" fill="#fef3c7"/>
    <!-- Soft curved reindeer body with warm belly & chest fur -->
    <ellipse cx="32.5" cy="34.5" rx="13.5" ry="7.8" fill="#92400e"/>
    <ellipse cx="33" cy="32.5" rx="11.2" ry="4.5" fill="#b45309" opacity="0.65"/>
    <ellipse cx="32.2" cy="39.5" rx="8.8" ry="3.2" fill="#fde68a" opacity="0.72"/>
    <!-- Neck & fluffy cream chest tuft -->
    <path d="M18.5,21.5 C18.5,19 25.5,19 26.8,22.5 L29,34.5 C26.5,37.8 20.5,37.8 18.8,34 Z" fill="#92400e"/>
    <path d="M19.2,29.5 C21,28 24.2,28.5 24.8,31.2 C25.2,33.5 23.2,36.2 21,36.2 C18.8,36.2 18,33 19.2,29.5 Z" fill="#fef3c7" opacity="0.9"/>
    <!-- Festive red collar scarf + gleaming gold jingle bell -->
    <path d="M17.5,26.2 Q23.2,29.5 28.5,25.8 L29.2,29.2 Q23.2,32.8 17,29.5 Z" fill="#dc2626"/>
    <path d="M24.2,29.4 L28,28.4 L29.5,35.2 L25.6,35.6 Z" fill="#b91c1c"/>
    <circle cx="21.5" cy="31.8" r="2.6" fill="#f59e0b"/>
    <circle cx="21.5" cy="31.5" r="2.1" fill="#fde047"/>
    <circle cx="20.7" cy="30.7" r="0.65" fill="#fef9c3"/>
    <!-- Ears -->
    <ellipse cx="26.8" cy="16.5" rx="4.2" ry="2.2" transform="rotate(-24 26.8 16.5)" fill="#78350f"/>
    <ellipse cx="26.8" cy="16.6" rx="2.6" ry="1.1" transform="rotate(-24 26.8 16.6)" fill="#fca5a5" opacity="0.7"/>
    <!-- Sculpted head & soft warm muzzle -->
    <circle cx="20.5" cy="19.2" r="6.8" fill="#b45309"/>
    <ellipse cx="13.8" cy="21.2" rx="5.5" ry="4.1" fill="#d97706"/>
    <ellipse cx="13.2" cy="22.4" rx="4.2" ry="2.5" fill="#fef3c7" opacity="0.65"/>
    <!-- Rosy cheek -->
    <ellipse cx="19.6" cy="22.4" rx="1.8" ry="1.1" fill="#fb7185" opacity="0.45"/>
    <!-- Expressive shiny eye with gentle periodic blink -->
    <g class="cfx-rudolph-eye">
      <circle cx="18.6" cy="17.8" r="1.75" fill="#0f172a"/>
      <circle cx="18" cy="17.2" r="0.6" fill="#ffffff"/>
      <circle cx="19.2" cy="18.4" r="0.3" fill="#ffffff"/>
    </g>
    <!-- Cute gentle smile -->
    <path d="M11.6,23.2 Q13.6,24.6 15.8,23.5" stroke="#78350f" stroke-width="1" stroke-linecap="round" fill="none"/>
    <!-- Radiant Rudolph jewel-red nose -->
    <circle class="cfx-rudolph-nose-halo" cx="8.6" cy="20" r="5.5" fill="rgba(239,68,68,0.45)"/>
    <circle class="cfx-rudolph-nose" cx="8.6" cy="20" r="3.1" fill="#ef4444"/>
    <circle cx="7.7" cy="19" r="1" fill="#fecaca"/>
  </svg>`;

  const GIFT_PILE = `<svg width="34" height="24" viewBox="0 0 34 24" fill="none" aria-hidden="true">
    <ellipse cx="17" cy="22" rx="13" ry="1.8" fill="rgba(148,163,184,0.4)"/>
    <!-- Larger gift left -->
    <path d="M11 8.5 C9.2 6 7.4 7.6 9.6 8.8 Z" fill="#fef08a"/>
    <path d="M11 8.5 C12.8 6 14.6 7.6 12.4 8.8 Z" fill="#fef08a"/>
    <rect x="5" y="11" width="12" height="10" rx="1.4" fill="#dc2626"/>
    <rect x="4" y="8.5" width="14" height="3" rx="0.9" fill="#ef4444"/>
    <rect x="10.1" y="8.5" width="1.8" height="12.5" fill="#fde68a"/>
    <!-- Smaller gift right -->
    <path d="M23.5 12.5 C22.1 10.6 20.8 11.8 22.4 12.7 Z" fill="#e0f2fe"/>
    <path d="M23.5 12.5 C24.9 10.6 26.2 11.8 24.6 12.7 Z" fill="#e0f2fe"/>
    <rect x="18.5" y="14.5" width="10" height="6.8" rx="1.2" fill="#0284c7"/>
    <rect x="17.8" y="12.5" width="11.4" height="2.4" rx="0.8" fill="#38bdf8"/>
    <rect x="22.8" y="12.5" width="1.4" height="8.8" fill="#e0f2fe"/>
  </svg>`;

  // Sleek, slightly thinner 2-layer bottom snowbank (per user feedback: lighter ground drift)
  function buildSnowbank(isLightMode) {
    const backFill = isLightMode ? 'rgba(125, 211, 252, 0.34)' : 'rgba(186, 230, 253, 0.28)';
    const frontFill = isLightMode ? 'rgba(241, 245, 249, 0.96)' : 'rgba(241, 245, 249, 0.88)';
    const rimStroke = isLightMode ? '#bae6fd' : '#ffffff';
    return `<svg viewBox="0 0 800 32" preserveAspectRatio="none" class="cfx-snowbank-svg" aria-hidden="true">
      <path d="M0,21 Q110,12 230,19 Q370,27 520,16 Q660,10 800,19 L800,32 L0,32 Z" fill="${backFill}"/>
      <path d="M0,24 Q140,17 280,23 Q440,29 600,19 Q710,14 800,22 L800,32 L0,32 Z" fill="${frontFill}"/>
      <path d="M0,24 Q140,17 280,23 Q440,29 600,19 Q710,14 800,22" fill="none" stroke="${rimStroke}" stroke-width="1.25" opacity="0.85"/>
    </svg>`;
  }

  function buildRoofline(bulbColors, isLightMode) {
    const snowColor = isLightMode ? 'rgba(186, 230, 253, 0.42)' : 'rgba(241, 245, 249, 0.24)';
    const wireColor = isLightMode ? '#94a3b8' : '#475569';
    const bulbs = [];
    for (let i = 0; i < 20; i++) {
      const x = 20 + i * 40;
      const y = i % 2 === 0 ? 12 : 10.5;
      const color = bulbColors[i % bulbColors.length];
      const cls = i % 2 === 0 ? 'cfx-bulb-a' : 'cfx-bulb-b';
      bulbs.push(`<circle cx="${x}" cy="${y}" r="2.6" fill="${color}" style="color:${color}" class="${cls}"/>`);
    }
    return `<svg viewBox="0 0 800 24" preserveAspectRatio="none" class="cfx-roofline-svg" aria-hidden="true">
      <path d="M0,0 L800,0 L800,5 Q750,10 700,4 Q640,11 580,4 Q520,10 460,4 Q400,11 340,4 Q280,10 220,4 Q160,11 100,4 Q50,10 0,4 Z" fill="${snowColor}"/>
      <path d="M0,7 Q40,15 80,7 T160,7 T240,7 T320,7 T400,7 T480,7 T560,7 T640,7 T720,7 T800,7" fill="none" stroke="${wireColor}" stroke-width="1"/>
      <g>${bulbs.join('')}</g>
    </svg>`;
  }

  root.NoelSVGs = {
    toDataUri,
    parseSvgNode,
    setSvgContent,
    GIFT_EVERGREEN,
    ORNAMENT_DOT,
    ICE_CRYSTAL,
    SNOWFLAKE_SUBTLE,
    WINDOW_LIT,
    WINDOW_WARM,
    XMAS_STAR,
    SNOWMAN,
    CHRISTMAS_TREE,
    getTreeTier,
    buildChristmasTree,
    COZY_CABIN,
    RUDOLPH,
    GIFT_PILE,
    SLEIGH,
    buildSnowbank,
    buildRoofline
  };
})();
