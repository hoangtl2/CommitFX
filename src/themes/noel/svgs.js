(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  function toDataUri(svg) {
    const compact = svg.replace(/\s+/g, ' ').replace(/>\s+</g, '><').trim();
    const encoded = encodeURIComponent(compact).replace(/'/g, '%27');
    return `url('data:image/svg+xml,${encoded}')`;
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

  // Interactive diorama props
  const SNOWMAN = `<svg width="26" height="32" viewBox="0 0 26 32" fill="none" aria-hidden="true">
    <ellipse cx="13" cy="29.5" rx="6.5" ry="1.8" fill="rgba(148,163,184,0.42)"/>
    <rect x="8" y="2" width="10" height="5.5" rx="1" fill="#1e293b"/>
    <rect x="6" y="7" width="14" height="2" rx="1" fill="#dc2626"/>
    <circle cx="13" cy="12.5" r="4.4" fill="#ffffff" stroke="#cbd5e1" stroke-width="0.6"/>
    <circle cx="11.4" cy="11.8" r="0.85" fill="#0f172a"/>
    <circle cx="14.6" cy="11.8" r="0.85" fill="#0f172a"/>
    <polygon points="13,12.5 17.5,13.5 13,14.2" fill="#f97316"/>
    <rect x="9" y="16.2" width="8" height="2.2" rx="1" fill="#dc2626"/>
    <rect x="14" y="17.4" width="2.2" height="4.2" rx="0.8" fill="#dc2626"/>
    <circle cx="13" cy="23.2" r="5.8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="0.6"/>
    <circle cx="13" cy="21.5" r="0.85" fill="#0f172a"/>
    <circle cx="13" cy="24.5" r="0.85" fill="#0f172a"/>
    <line x1="7.4" y1="21.2" x2="2.5" y2="17.8" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>
    <line x1="18.6" y1="21.2" x2="23.5" y2="17.8" stroke="#78350f" stroke-width="1.4" stroke-linecap="round"/>
  </svg>`;

  const CHRISTMAS_TREE = `<svg width="30" height="34" viewBox="0 0 30 34" fill="none" aria-hidden="true">
    <ellipse cx="14" cy="31.5" rx="8" ry="1.8" fill="rgba(148,163,184,0.42)"/>
    <polygon points="14,1 15.3,3.8 18.4,4.2 16,6.2 16.7,9.2 14,7.6 11.3,9.2 12,6.2 9.6,4.2 12.7,3.8" fill="#fde047"/>
    <polygon points="14,7 7.5,15.5 20.5,15.5" fill="#14532d"/>
    <polygon points="14,12.5 5.5,22 22.5,22" fill="#166534"/>
    <polygon points="14,18 3.5,27.5 24.5,27.5" fill="#15803d"/>
    <path d="M10.5,15.5 Q14,14 17.5,15.5" stroke="#e0f2fe" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
    <path d="M8,22 Q14,20.2 20,22" stroke="#e0f2fe" stroke-width="1.1" stroke-linecap="round" opacity="0.72"/>
    <rect x="12" y="27.5" width="4" height="3.8" rx="0.6" fill="#78350f"/>
    <rect x="21" y="25.5" width="7" height="5.5" rx="1" fill="#0f766e"/>
    <rect x="20.4" y="24.5" width="8.2" height="1.8" rx="0.6" fill="#14b8a6"/>
    <rect x="24" y="24.5" width="1.2" height="6.5" fill="#fde68a"/>
    <g class="cfx-tree-lights">
      <circle class="cfx-twinkle-a" cx="12" cy="13.5" r="1.2" fill="#fde047"/>
      <circle class="cfx-twinkle-b" cx="16.5" cy="17.5" r="1.2" fill="#fb7185"/>
      <circle class="cfx-twinkle-a" cx="10" cy="20.5" r="1.2" fill="#38bdf8"/>
      <circle class="cfx-twinkle-b" cx="17.5" cy="24" r="1.2" fill="#fde047"/>
      <circle class="cfx-twinkle-a" cx="12.5" cy="25" r="1.2" fill="#fb7185"/>
    </g>
  </svg>`;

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
    GIFT_EVERGREEN,
    ORNAMENT_DOT,
    ICE_CRYSTAL,
    SNOWFLAKE_SUBTLE,
    WINDOW_LIT,
    WINDOW_WARM,
    XMAS_STAR,
    SNOWMAN,
    CHRISTMAS_TREE,
    GIFT_PILE,
    SLEIGH,
    buildSnowbank,
    buildRoofline
  };
})();
