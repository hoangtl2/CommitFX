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

  // Highlight World Oceans Day (Jun 8) and Solstice dates (Jun 21 / Dec 21)
  function isReefSpecialDate(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') return false;
    return isoDate.endsWith('-06-08') || isoDate.endsWith('-06-21') || isoDate.endsWith('-12-21');
  }

  // 5-tier Coral Reef Sanctuary progression (0-99 -> 600+)
  function getTreeTier(totalContributions) {
    const count = Number(totalContributions) || 0;
    if (count >= 600) {
      return { tier: 5, name: 'Abyssal Sanctuary', depthMeters: 420, nextAt: null };
    }
    if (count >= 400) {
      return { tier: 4, name: 'Kelp Cathedral', depthMeters: 280, nextAt: 600 };
    }
    if (count >= 200) {
      return { tier: 3, name: 'Sea Fan Terrace', depthMeters: 165, nextAt: 400 };
    }
    if (count >= 100) {
      return { tier: 2, name: 'Staghorn Shelf', depthMeters: 85, nextAt: 200 };
    }
    return { tier: 1, name: 'Sandbed Sprout', depthMeters: 28, nextAt: 100 };
  }

  const DIVE_FACTS = [
    'Twilight Zone reached: bioluminescence cuts through the dark.',
    'Steady current detected: your longest streak kept the reef glowing.',
    'High-tide bloom: peak commit days lit up the coral canopy.',
    'Hydrothermal energy: fresh commits feed the entire sanctuary.',
    'Deep trench clarity: clean PRs leave calm water behind.',
    'Pearl cycle active: keep stacking active days to unlock Tier 5.'
  ];

  // Crafted Lv1-Lv2 luminous micro-artwork (keeps heatmap hierarchy crisp & stops flat muddy squares)
  const DROPLET_GLINT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6.2" r="3.4" fill="#2dd4bf" opacity="0.28"/>
    <circle cx="6" cy="6.2" r="1.9" fill="#5eead4" opacity="0.72"/>
    <circle cx="5.2" cy="5.4" r="0.8" fill="#ecfeff"/>
  </svg>`;

  const BUBBLE_PAIR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="4.5" cy="7" r="2.6" fill="rgba(153,246,228,0.22)" stroke="#99f6e4" stroke-width="0.7"/>
    <circle cx="3.8" cy="6.2" r="0.7" fill="#ffffff"/>
    <circle cx="7.9" cy="4.4" r="1.8" fill="rgba(204,251,241,0.25)" stroke="#ccfbf1" stroke-width="0.65"/>
    <circle cx="7.4" cy="3.9" r="0.5" fill="#ffffff"/>
  </svg>`;

  const CORAL_SPECK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3.5" fill="#67e8f9" opacity="0.24"/>
    <circle cx="6" cy="6" r="1.55" fill="#fda4af" opacity="0.85"/>
    <circle cx="5.5" cy="5.5" r="0.65" fill="#fff1f2"/>
  </svg>`;

  const CORAL_BUDS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <path d="M6,9.5 L6,5.2 M6,7 L3.6,4.8 M6,7 L8.4,4.8" stroke="#fecdd3" stroke-width="1" stroke-linecap="round"/>
    <circle cx="3.6" cy="4.6" r="1.1" fill="#fde68a"/>
    <circle cx="6" cy="4.4" r="1.15" fill="#fff1f2"/>
    <circle cx="8.4" cy="4.6" r="1.1" fill="#fda4af"/>
  </svg>`;

  const SPORE_DOT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3.3" fill="#6ee7b7" opacity="0.28"/>
    <circle cx="6" cy="6" r="1.55" fill="#bef264" opacity="0.85"/>
    <circle cx="5.5" cy="5.4" r="0.6" fill="#fef9c3"/>
  </svg>`;

  const KELP_VEIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <ellipse cx="6" cy="6" rx="2.4" ry="3.6" transform="rotate(-24 6 6)" fill="#34d399" opacity="0.38" stroke="#bef264" stroke-width="0.65"/>
    <line x1="4.7" y1="8.7" x2="7.3" y2="3.3" stroke="#fef08a" stroke-width="0.85" stroke-linecap="round"/>
  </svg>`;

  // Crafted 12x12 luminous underwater commit cells (CSS background-image safe)
  const MOON_JELLYFISH = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="4.9" r="4.8" fill="#2dd4bf" opacity="0.26"/>
    <path d="M1.9,5.8 C1.9,2.1 10.1,2.1 10.1,5.8 C10.1,6.7 8.4,7 6,7 C3.6,7 1.9,6.7 1.9,5.8 Z" fill="#5eead4" stroke="#ccfbf1" stroke-width="0.6"/>
    <ellipse cx="6" cy="4.1" rx="2.3" ry="1.25" fill="#ecfeff" opacity="0.9"/>
    <ellipse cx="6" cy="5.5" rx="1.2" ry="0.65" fill="#0d9488" opacity="0.65"/>
    <path d="M3.7,6.9 Q3.2,8.9 4.0,10.8 M5.9,7.0 Q6.4,9.1 5.6,11.1 M8.2,6.9 Q8.7,8.8 7.9,10.6" fill="none" stroke="#99f6e4" stroke-width="0.85" stroke-linecap="round"/>
  </svg>`;

  const POLYP_ANEMONE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="4.2" fill="#2dd4bf" opacity="0.25"/>
    <path d="M6,6 L6,2.2 M6,6 L8.9,3.4 M6,6 L9.4,6.4 M6,6 L7.9,9.3 M6,6 L4.1,9.3 M6,6 L2.6,6.4 M6,6 L3.1,3.4" stroke="#5eead4" stroke-width="0.85" stroke-linecap="round"/>
    <circle cx="6" cy="6" r="1.95" fill="#99f6e4"/>
    <circle cx="6" cy="6" r="0.9" fill="#ffffff"/>
  </svg>`;

  const CORAL_FAN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="4.9" fill="#fb7185" opacity="0.26"/>
    <path d="M6,10.9 L6,5.5 M6,7.7 L2.9,4.7 M6,7.7 L9.1,4.7 M4.1,5.9 L2.5,3.0 M7.9,5.9 L9.5,3.0 M6,5.5 L6,2.0" fill="none" stroke="#fda4af" stroke-width="1.25" stroke-linecap="round"/>
    <circle cx="2.5" cy="3.0" r="1.05" fill="#fde68a"/>
    <circle cx="6" cy="2.0" r="1.15" fill="#fff1f2"/>
    <circle cx="9.5" cy="3.0" r="1.05" fill="#fde68a"/>
    <circle cx="2.9" cy="4.7" r="0.9" fill="#fb7185"/>
    <circle cx="9.1" cy="4.7" r="0.9" fill="#fb7185"/>
    <circle cx="6" cy="7.4" r="0.85" fill="#fecdd3"/>
  </svg>`;

  const SEA_STAR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="4.4" fill="#fb7185" opacity="0.24"/>
    <path d="M6,1.8 L7.15,4.6 L10.2,4.9 L7.9,6.95 L8.6,9.95 L6,8.35 L3.4,9.95 L4.1,6.95 L1.8,4.9 L4.85,4.6 Z" fill="#fda4af" stroke="#fff1f2" stroke-width="0.45" stroke-linejoin="round"/>
    <circle cx="6" cy="6" r="1.1" fill="#fde68a"/>
  </svg>`;

  const GOLDEN_NAUTILUS = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="5" fill="#fde047" opacity="0.24"/>
    <circle cx="6" cy="6" r="4.1" fill="#059669" stroke="#fef08a" stroke-width="0.9"/>
    <path d="M6,6 m-2.75,0 a2.75,2.75 0 1,1 5.5,0 a1.95,1.95 0 1,1 -3.9,0 a1.15,1.15 0 1,1 2.3,0" fill="none" stroke="#fef9c3" stroke-width="0.95" stroke-linecap="round"/>
    <circle cx="6.5" cy="5.7" r="0.8" fill="#fde047"/>
  </svg>`;

  const KELP_SPORE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <ellipse cx="6" cy="6" rx="2.9" ry="4.2" fill="#34d399" opacity="0.34"/>
    <path d="M6,9.8 C4.8,7.4 7.2,4.8 6,2.2" fill="none" stroke="#6ee7b7" stroke-width="1" stroke-linecap="round"/>
    <circle cx="6" cy="5.4" r="1.45" fill="#fef08a"/>
  </svg>`;

  const SEA_PEARL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="5.1" fill="#fde68a" opacity="0.36"/>
    <circle cx="6" cy="6" r="3.9" fill="#f59e0b" opacity="0.3"/>
    <circle cx="6" cy="6" r="3.2" fill="#fef9c3" stroke="#ffffff" stroke-width="0.7"/>
    <circle cx="4.8" cy="4.7" r="1.2" fill="#ffffff"/>
    <circle cx="7.4" cy="7.3" r="0.6" fill="#99f6e4"/>
  </svg>`;

  // Multi-layer Hydrothermal Vent (clickable bottom-left ritual prop: 50x48px)
  const HYDROTHERMAL_VENT = `<svg width="50" height="48" viewBox="0 0 54 52" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="cfxVentRock" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#1e4959"/>
        <stop offset="52%" stop-color="#0e2c36"/>
        <stop offset="100%" stop-color="#061920"/>
      </linearGradient>
      <radialGradient id="cfxVentGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ecfeff"/>
        <stop offset="45%" stop-color="#2dd4bf"/>
        <stop offset="100%" stop-color="#0d9488" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <ellipse cx="27" cy="48.5" rx="22" ry="3.2" fill="rgba(0,0,0,0.45)"/>
    <ellipse cx="27" cy="18" rx="13" ry="8" fill="url(#cfxVentGlow)" opacity="0.75"/>
    <!-- Flanking mineral chimneys -->
    <path d="M5,47 L11,28 L16,27 L19,47 Z" fill="url(#cfxVentRock)" stroke="rgba(94,234,212,0.38)" stroke-width="0.8"/>
    <path d="M35,47 L38,24 L43,25 L49,47 Z" fill="url(#cfxVentRock)" stroke="rgba(94,234,212,0.34)" stroke-width="0.8"/>
    <!-- Primary caldera stack -->
    <path d="M12,47 L18,19 L23,17.5 L31,17.5 L36,19 L42,47 Z" fill="url(#cfxVentRock)" stroke="#5eead4" stroke-width="1"/>
    <!-- Mineral crust striations & glowing fissures -->
    <path d="M19,29 Q24,27 29,31 M21,37 Q27,34 34,38" stroke="rgba(153,246,228,0.42)" stroke-width="1" stroke-linecap="round"/>
    <path d="M25,22 L24,29 L26,35" stroke="#5eead4" stroke-width="1.2" stroke-linecap="round" opacity="0.78"/>
    <!-- Vent aperture glow -->
    <ellipse cx="27" cy="18.2" rx="7.6" ry="2.7" fill="#0f766e" stroke="#99f6e4" stroke-width="0.9"/>
    <ellipse cx="27" cy="18.2" rx="4.8" ry="1.5" fill="#ccfbf1" class="cfx-reef-pulse"/>
    <!-- Rising shimmer bubbles -->
    <circle cx="23" cy="11.5" r="2.1" fill="none" stroke="#ccfbf1" stroke-width="0.9" opacity="0.82"/>
    <circle cx="29.5" cy="7.5" r="2.6" fill="none" stroke="#99f6e4" stroke-width="0.9" opacity="0.68"/>
    <circle cx="25.5" cy="3.2" r="1.4" fill="#ffffff" opacity="0.78"/>
    <!-- Base barnacles -->
    <circle cx="15" cy="45" r="2.2" fill="#155e75" stroke="#5eead4" stroke-width="0.6"/>
    <circle cx="38" cy="45.2" r="1.9" fill="#155e75" stroke="#5eead4" stroke-width="0.6"/>
  </svg>`;

  // Multi-layer Giant Pearl Clam (clickable Dive Log recap prop: 52x40px)
  const GIANT_CLAM = `<svg width="52" height="40" viewBox="0 0 56 44" fill="none" aria-hidden="true">
    <defs>
      <linearGradient id="cfxClamTop" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#22d3ee"/>
        <stop offset="35%" stop-color="#0e7490"/>
        <stop offset="100%" stop-color="#0c4a6e"/>
      </linearGradient>
      <linearGradient id="cfxClamLip" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#0d9488"/>
        <stop offset="50%" stop-color="#5eead4"/>
        <stop offset="100%" stop-color="#0d9488"/>
      </linearGradient>
      <radialGradient id="cfxPearlCore" cx="38%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="48%" stop-color="#fef9c3"/>
        <stop offset="100%" stop-color="#fde68a"/>
      </radialGradient>
    </defs>
    <ellipse cx="28" cy="40.5" rx="20" ry="3" fill="rgba(0,0,0,0.42)"/>
    <!-- Fluted upper valve -->
    <path d="M7,29 C6,13 16,6 28,6 C40,6 50,13 49,29 Z" fill="url(#cfxClamTop)" stroke="#99f6e4" stroke-width="1.1"/>
    <path d="M14,27 L19,10 M21,28 L23.5,8 M28,28 L28,7 M35,28 L32.5,8 M42,27 L37,10" stroke="rgba(204,251,241,0.45)" stroke-width="1"/>
    <!-- Inner luminous mantle -->
    <path d="M8,29 C16,22 40,22 48,29 C40,34 16,34 8,29 Z" fill="#083344"/>
    <path d="M10,29 C18,24 38,24 46,29" stroke="#fb7185" stroke-width="1.3" stroke-linecap="round" opacity="0.72"/>
    <!-- Iridescent radiant pearl -->
    <circle cx="28" cy="25.8" r="9.5" fill="#fde68a" opacity="0.22" class="cfx-reef-pulse"/>
    <circle cx="28" cy="25.8" r="5.6" fill="url(#cfxPearlCore)" stroke="#ffffff" stroke-width="0.8"/>
    <circle cx="26.1" cy="23.9" r="1.8" fill="#ffffff"/>
    <!-- Lower scalloped shell -->
    <path d="M5,29 C13,38 43,38 51,29 C43,32 13,32 5,29 Z" fill="url(#cfxClamLip)" stroke="#ccfbf1" stroke-width="0.8"/>
    <path d="M11,31.5 C16,35 22,35.5 28,35.5 C34,35.5 40,35 45,31.5" stroke="#083344" stroke-width="0.7" opacity="0.5"/>
  </svg>`;

  // 5-Tier Evolving Coral Reef Sanctuary (matches Tet Bonsai craft bar: 112x76px)
  function buildReefSanctuary(tier = 5, presetId = 'abyssal') {
    const t = Math.max(1, Math.min(5, Number(tier) || 1));
    const fanMain = presetId === 'coral' ? '#fb7185' : presetId === 'kelp' ? '#84cc16' : '#2dd4bf';
    const fanTip = presetId === 'coral' ? '#fde68a' : presetId === 'kelp' ? '#fef08a' : '#ccfbf1';
    const brainCol = presetId === 'coral' ? '#e11d48' : presetId === 'kelp' ? '#047857' : '#0f766e';
    const kelpCol = presetId === 'coral' ? '#0d9488' : '#10b981';
    const uid = `cfxReef_${presetId}_${t}`;

    const baseRock = `<path d="M6,72 C14,54 32,48 56,54 C76,47 96,52 106,72 Z" fill="url(#${uid}_rock)" stroke="rgba(153,246,228,0.28)" stroke-width="1"/>
      <path d="M18,71 C28,58 46,56 64,62 C78,57 90,60 98,71 Z" fill="rgba(20,83,96,0.65)"/>
      <circle cx="30" cy="65" r="2.2" fill="rgba(153,246,228,0.22)"/>
      <circle cx="72" cy="64" r="1.8" fill="rgba(253,230,138,0.22)"/>
      <circle cx="88" cy="67" r="2.6" fill="rgba(153,246,228,0.18)"/>`;

    const tier1Sprout = `<g class="cfx-reef-sway-a">
      <path d="M55,54 C54,45 48,40 44,36 M55,54 C57,43 63,39 67,34" stroke="${fanMain}" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <circle cx="44" cy="35.5" r="2.3" fill="${fanTip}"/>
      <circle cx="67" cy="33.5" r="2.4" fill="${fanTip}"/>
      <circle cx="56" cy="44" r="1.6" fill="#ffffff" opacity="0.72"/>
    </g>`;

    const tier2Staghorn = t >= 2 ? `<g class="cfx-reef-sway-b">
      <path d="M29,56 L24,38 M24,47 L16,41 M25,43 L31,37 M37,54 L41,34 M40,44 L47,39 M34,47 L28,42" stroke="#fb7185" stroke-width="2.8" stroke-linecap="round" fill="none"/>
      <circle cx="24" cy="38" r="1.9" fill="#ffe4e6"/>
      <circle cx="16" cy="41" r="1.7" fill="#fde68a"/>
      <circle cx="41" cy="34" r="2.1" fill="#ffe4e6"/>
      <circle cx="47" cy="39" r="1.6" fill="#fecdd3"/>
    </g>
    <path d="M62,55 C60,48 64,45 68,45 C72,45 76,48 74,55 Z" fill="#0d9488" stroke="#99f6e4" stroke-width="0.7"/>` : '';

    const tier3SeaFan = t >= 3 ? `<g class="cfx-reef-sway-a">
      <path d="M77,55 C76,39 87,28 96,21 M78,46 C69,41 64,32 65,23 M83,38 C78,31 78,22 82,16 M86,44 C92,38 97,34 102,31" stroke="${fanMain}" stroke-width="2.3" stroke-linecap="round" fill="none"/>
      <path d="M72,33 Q79,29 88,33 M75,26 Q81,22 89,25" stroke="${fanTip}" stroke-width="0.9" opacity="0.6" fill="none"/>
      <circle cx="96" cy="21" r="2.5" fill="${fanTip}"/>
      <circle cx="65" cy="23" r="2.2" fill="${fanTip}"/>
      <circle cx="82" cy="16" r="2.7" fill="#ffffff"/>
      <circle cx="102" cy="31" r="2" fill="#fde68a"/>
    </g>
    <g class="cfx-reef-fish-a">
      <ellipse cx="48" cy="26" rx="5.2" ry="2.7" fill="#fb923c"/>
      <polygon points="43,26 39,23.2 39,28.8" fill="#ea580c"/>
      <line x1="48" y1="23.4" x2="48" y2="28.6" stroke="#ffffff" stroke-width="1.2"/>
      <line x1="45.2" y1="24" x2="45.2" y2="28" stroke="#ffffff" stroke-width="0.9"/>
      <circle cx="51" cy="25.3" r="0.7" fill="#0f172a"/>
    </g>` : '';

    const tier4Cathedral = t >= 4 ? `<g class="cfx-reef-sway-b">
      <path d="M16,60 C10,46 18,34 12,20 C10,13 15,7 18,4" stroke="${kelpCol}" stroke-width="3" stroke-linecap="round" fill="none"/>
      <ellipse cx="12.5" cy="43" rx="5" ry="2.1" transform="rotate(-34 12.5 43)" fill="#34d399"/>
      <ellipse cx="16.5" cy="29" rx="5.4" ry="2.2" transform="rotate(26 16.5 29)" fill="#6ee7b7"/>
      <ellipse cx="14" cy="16" rx="4.4" ry="1.9" transform="rotate(-22 14 16)" fill="#34d399"/>
      <ellipse cx="18" cy="8" rx="3.8" ry="1.6" transform="rotate(18 18 8)" fill="#a7f3d0"/>
    </g>
    <g>
      <ellipse cx="56" cy="53" rx="14.5" ry="9.8" fill="${brainCol}" stroke="${fanTip}" stroke-width="1"/>
      <path d="M45,51 Q50,46 56,51 T67,51 M46,56 Q56,51 66,56 M49,47 Q56,43 63,47" stroke="${fanTip}" stroke-width="1" fill="none" opacity="0.72"/>
    </g>` : '';

    const tier5Sanctuary = t >= 5 ? `<g>
      <circle cx="56" cy="26" r="19" fill="${fanTip}" opacity="0.14"/>
      <g class="cfx-reef-fish-b">
        <ellipse cx="86" cy="12" rx="4.4" ry="2.1" fill="#67e8f9"/>
        <polygon points="81.6,12 78.2,9.8 78.2,14.2" fill="#06b6d4"/>
        <circle cx="88.6" cy="11.5" r="0.6" fill="#083344"/>
      </g>
      <g class="cfx-reef-fish-a" style="animation-delay:-1.8s">
        <ellipse cx="69" cy="8" rx="3.4" ry="1.65" fill="#fde68a"/>
        <polygon points="65.6,8 63,6.4 63,9.6" fill="#f59e0b"/>
      </g>
      <circle cx="56" cy="39" r="5" fill="#fef9c3" opacity="0.32" class="cfx-reef-pulse"/>
      <circle cx="56" cy="39" r="3.4" fill="#fef9c3" stroke="#ffffff" stroke-width="0.6"/>
      <circle cx="54.8" cy="37.8" r="1.15" fill="#ffffff"/>
      <path d="M98,64 C101,56 105,50 103,40" stroke="#5eead4" stroke-width="2" stroke-linecap="round" fill="none" class="cfx-reef-sway-a"/>
      <circle cx="103" cy="39" r="2.2" fill="#ccfbf1"/>
    </g>` : '';

    return `<svg width="112" height="76" viewBox="0 0 112 76" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}_rock" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#194554"/>
          <stop offset="60%" stop-color="#0d2934"/>
          <stop offset="100%" stop-color="#06161d"/>
        </linearGradient>
      </defs>
      ${tier4Cathedral}
      ${tier2Staghorn}
      ${tier3SeaFan}
      ${tier1Sprout}
      ${tier5Sanctuary}
      ${baseRock}
    </svg>`;
  }

  // Rolling abyssal seabed silhouette (distinct from Noel snowbank & Tet balustrade)
  function buildSeabed(isLightMode, presetId = 'abyssal') {
    const back = isLightMode
      ? (presetId === 'coral' ? '#bae6fd' : presetId === 'kelp' ? '#bbf7d0' : '#99f6e4')
      : (presetId === 'coral' ? '#0e3748' : presetId === 'kelp' ? '#0d3129' : '#092a35');
    const front = isLightMode
      ? (presetId === 'coral' ? '#e0f2fe' : presetId === 'kelp' ? '#dcfce7' : '#ccfbf1')
      : (presetId === 'coral' ? '#0a202c' : presetId === 'kelp' ? '#071b16' : '#051a22');
    const rim = isLightMode ? 'rgba(15, 118, 110, 0.34)' : 'rgba(94, 234, 212, 0.38)';
    return `<svg class="cfx-snowbank-svg cfx-seabed-svg" viewBox="0 0 800 28" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,18 Q95,6 195,14 T410,12 T620,16 T800,11 L800,28 L0,28 Z" fill="${back}" opacity="0.72"/>
      <path d="M0,22 Q115,13 235,20 T475,17 T695,21 T800,17 L800,28 L0,28 Z" fill="${front}"/>
      <path d="M0,22 Q115,13 235,20 T475,17 T695,21 T800,17" fill="none" stroke="${rim}" stroke-width="1.1"/>
      <circle cx="152" cy="23" r="1.4" fill="${rim}"/>
      <circle cx="338" cy="21" r="1.1" fill="${rim}"/>
      <circle cx="540" cy="22" r="1.5" fill="${rim}"/>
      <circle cx="672" cy="23" r="1.2" fill="${rim}"/>
    </svg>`;
  }

  // Popup preview helper interface (keeps popup.js clean and uniform)
  function buildRoofline(colors, isLightMode) {
    const stroke = isLightMode ? 'rgba(15, 118, 110, 0.25)' : 'rgba(153, 246, 228, 0.32)';
    const dot = (Array.isArray(colors) && colors[0]) || '#5eead4';
    return `<svg class="cfx-roofline-svg" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,6 Q120,1 240,6 T480,6 T720,6 T800,5" fill="none" stroke="${stroke}" stroke-width="1.2"/>
      <polygon points="80,0 160,0 230,24 125,24" fill="${dot}" opacity="0.1"/>
      <polygon points="340,0 440,0 520,24 395,24" fill="${dot}" opacity="0.09"/>
      <polygon points="590,0 680,0 740,24 635,24" fill="${dot}" opacity="0.08"/>
    </svg>`;
  }

  // Faint ocean-current bathymetric contour backdrop (unique Deep Reef focal layer)
  function buildCurrentContourBackdrop(strokeCol = '#5eead4') {
    return `<svg class="cfx-reef-contour-svg" viewBox="0 0 860 280" fill="none" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <path d="M-20,140 C120,55 240,225 430,140 C620,55 740,220 880,120" stroke="${strokeCol}" stroke-width="1.2" opacity="0.65"/>
      <path d="M-20,175 C135,92 260,245 430,165 C600,85 725,245 880,155" stroke="${strokeCol}" stroke-width="0.9" stroke-dasharray="6 8" opacity="0.55"/>
      <path d="M-20,102 C145,25 270,195 430,112 C590,32 715,180 880,82" stroke="${strokeCol}" stroke-width="0.9" opacity="0.45"/>
      <ellipse cx="430" cy="140" rx="188" ry="86" stroke="${strokeCol}" stroke-width="0.85" stroke-dasharray="3 7" opacity="0.5"/>
      <ellipse cx="430" cy="140" rx="275" ry="118" stroke="${strokeCol}" stroke-width="0.7" opacity="0.34"/>
      <circle cx="242" cy="96" r="3" fill="${strokeCol}" opacity="0.45"/>
      <circle cx="628" cy="184" r="3" fill="${strokeCol}" opacity="0.45"/>
    </svg>`;
  }

  // Asymmetric top-corner hanging kelp curtains & bobbing mini jellyfish silhouette
  function buildTopKelpBranch(side = 'left', accentA = '#5eead4', accentB = '#fde68a') {
    const flip = side === 'right' ? 'transform="scale(-1,1) translate(-190,0)"' : '';
    return `<svg width="190" height="58" viewBox="0 0 190 58" fill="none" aria-hidden="true">
      <g ${flip}>
        <g class="cfx-reef-sway-a">
          <path d="M18,-2 C22,16 14,32 22,49" stroke="${accentA}" stroke-width="2" stroke-linecap="round" opacity="0.7"/>
          <ellipse cx="14" cy="16" rx="4.5" ry="1.9" transform="rotate(-32 14 16)" fill="${accentA}" opacity="0.62"/>
          <ellipse cx="24" cy="27" rx="4.8" ry="2" transform="rotate(28 24 27)" fill="${accentA}" opacity="0.54"/>
          <ellipse cx="16" cy="40" rx="3.8" ry="1.6" transform="rotate(-26 16 40)" fill="${accentA}" opacity="0.46"/>
        </g>
        <g class="cfx-reef-sway-b">
          <path d="M48,-2 C44,12 52,22 46,35" stroke="${accentA}" stroke-width="1.5" stroke-linecap="round" opacity="0.52"/>
          <ellipse cx="52" cy="14" rx="3.6" ry="1.5" transform="rotate(26 52 14)" fill="${accentA}" opacity="0.48"/>
          <circle cx="46" cy="36" r="1.8" fill="${accentB}" opacity="0.72"/>
        </g>
        <!-- Translucent bobbing mini jellyfish -->
        <g class="cfx-reef-fish-a" opacity="0.78">
          <path d="M88,18 C88,10 104,10 104,18 C104,20 100,21 96,21 C92,21 88,20 88,18 Z" fill="${accentA}" opacity="0.35" stroke="${accentA}" stroke-width="0.8"/>
          <path d="M92,21 Q91,27 93,31 M96,21 Q97,28 95,33 M100,21 Q101,27 99,31" stroke="${accentA}" stroke-width="0.7" stroke-linecap="round" opacity="0.62"/>
          <circle cx="96" cy="15.5" r="2" fill="${accentB}" opacity="0.7"/>
        </g>
        <circle cx="132" cy="10" r="1.6" fill="${accentA}" opacity="0.45"/>
        <circle cx="152" cy="18" r="1.1" fill="${accentB}" opacity="0.55"/>
        <circle cx="174" cy="9" r="1.3" fill="${accentA}" opacity="0.38"/>
      </g>
    </svg>`;
  }

  // Bathysphere porthole rivet corner bracket (for stage & radar card)
  function buildPortholeCorner(strokeCol = 'rgba(153, 246, 228, 0.55)') {
    return `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M2,22 L2,10 A8,8 0 0,1 10,2 L22,2" stroke="${strokeCol}" stroke-width="1.35" stroke-linecap="round"/>
      <circle cx="6.2" cy="6.2" r="1.8" fill="${strokeCol}" opacity="0.85"/>
      <circle cx="5.7" cy="5.7" r="0.6" fill="#ffffff" opacity="0.7"/>
    </svg>`;
  }

  root.ReefSVGs = {
    toDataUri,
    parseSvgNode,
    setSvgContent,
    isReefSpecialDate,
    getTreeTier,
    DIVE_FACTS,
    DROPLET_GLINT,
    BUBBLE_PAIR,
    CORAL_SPECK,
    CORAL_BUDS,
    SPORE_DOT,
    KELP_VEIN,
    MOON_JELLYFISH,
    POLYP_ANEMONE,
    CORAL_FAN,
    SEA_STAR,
    GOLDEN_NAUTILUS,
    KELP_SPORE,
    SEA_PEARL,
    HYDROTHERMAL_VENT,
    GIANT_CLAM,
    buildReefSanctuary,
    buildSeabed,
    buildSnowbank: buildSeabed,
    buildRoofline,
    buildCurrentContourBackdrop,
    buildTopKelpBranch,
    buildPortholeCorner
  };
})();
