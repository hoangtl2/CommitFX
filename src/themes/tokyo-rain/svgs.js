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

  // Highlight New Year's Eve / New Year's Day countdown nights
  function isCitySpecialDate(isoDate) {
    if (!isoDate || typeof isoDate !== 'string') return false;
    return isoDate.endsWith('-12-31') || isoDate.endsWith('-01-01');
  }

  // 5-tier Midnight City district progression (0-99 -> 600+)
  function getTreeTier(totalContributions) {
    const count = Number(totalContributions) || 0;
    if (count >= 600) {
      return { tier: 5, name: 'Landmark Spire', blockCode: 'T-501', nextAt: null };
    }
    if (count >= 400) {
      return { tier: 4, name: 'Glass High-Rise', blockCode: 'B-408', nextAt: 600 };
    }
    if (count >= 200) {
      return { tier: 3, name: 'Neon Konbini', blockCode: 'K-302', nextAt: 400 };
    }
    if (count >= 100) {
      return { tier: 2, name: 'Corner Izakaya', blockCode: 'I-204', nextAt: 200 };
    }
    return { tier: 1, name: 'Vacant Lot', blockCode: 'V-101', nextAt: 100 };
  }

  const NIGHT_NOTES = [
    'Substation stable: every active week keeps the skyline lit.',
    'Last train incoming: Shinkansen cleared on upper viaduct.',
    'Wet asphalt sheen: late commits reflect cleanest after midnight.',
    'Breaker armed: click the crossing signal to cycle the block grid.',
    'Night shift momentum: keep the power grid above 75% online.',
    'Konbini lamp still on: shipping small PRs beats waiting for dawn.'
  ];

  // Crafted Lv1-Lv2 lit-window micro-artwork (every single commit feels like switching a room light on!)
  const DIM_BLIND = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="2" y="2.2" width="8" height="7.6" rx="0.8" fill="#452708" opacity="0.55"/>
    <rect x="2.6" y="3" width="6.8" height="2" rx="0.3" fill="#fde68a" opacity="0.85"/>
    <rect x="2.6" y="6" width="6.8" height="1.1" rx="0.25" fill="#fbbf24" opacity="0.65"/>
  </svg>`;

  const DUAL_FLAT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.8" y="2.2" width="3.7" height="7.6" rx="0.5" fill="#fde047" opacity="0.92"/>
    <rect x="6.5" y="2.2" width="3.7" height="5.4" rx="0.5" fill="#fef9c3" opacity="0.82"/>
    <rect x="6.5" y="8.4" width="3.7" height="1.4" rx="0.3" fill="#f59e0b" opacity="0.72"/>
  </svg>`;

  const RAIN_PANE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="2" y="2.2" width="8" height="7.6" rx="0.8" fill="#083344" opacity="0.52"/>
    <line x1="3.4" y1="3" x2="2.8" y2="8.8" stroke="#a5f3fc" stroke-width="0.75" opacity="0.8"/>
    <rect x="4.6" y="3.5" width="4.4" height="1.8" rx="0.35" fill="#67e8f9" opacity="0.85"/>
  </svg>`;

  const DUAL_STRIP = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.8" y="2.8" width="8.4" height="2.4" rx="0.45" fill="#cffafe" opacity="0.92"/>
    <rect x="1.8" y="6.8" width="5.4" height="2.2" rx="0.45" fill="#67e8f9" opacity="0.86"/>
    <rect x="8.0" y="6.8" width="2.2" height="2.2" rx="0.45" fill="#fde047" opacity="0.9"/>
  </svg>`;

  const ALLEY_SLIT = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="2" y="2" width="8" height="8" rx="0.8" fill="#431407" opacity="0.5"/>
    <rect x="4.4" y="2.6" width="3.2" height="6.8" rx="0.4" fill="#fdba74" opacity="0.9"/>
    <circle cx="6" cy="8.4" r="0.85" fill="#fef08a"/>
  </svg>`;

  const TWIN_LANTERN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <ellipse cx="4.1" cy="6" rx="1.9" ry="2.7" fill="#fb923c" stroke="#fef08a" stroke-width="0.5"/>
    <ellipse cx="8.1" cy="6" rx="1.9" ry="2.7" fill="#f43f5e" stroke="#fed7aa" stroke-width="0.5"/>
    <circle cx="4.1" cy="5.7" r="0.8" fill="#fef9c3"/>
    <circle cx="8.1" cy="5.7" r="0.8" fill="#fecdd3"/>
  </svg>`;

  // Crafted 12x12 lit urban commit cells (CSS background-image safe)
  const PENTHOUSE_WINDOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="0.7" y="0.7" width="10.6" height="10.6" rx="1.2" fill="#21170b" stroke="#fbbf24" stroke-width="0.7"/>
    <rect x="1.8" y="2" width="3.8" height="6.3" rx="0.4" fill="#fde047"/>
    <rect x="6.4" y="2" width="3.8" height="6.3" rx="0.4" fill="#fef9c3"/>
    <line x1="1.8" y1="3.7" x2="5.6" y2="3.7" stroke="#d97706" stroke-width="0.45"/>
    <line x1="1.4" y1="7.1" x2="10.6" y2="7.1" stroke="#78350f" stroke-width="0.75"/>
    <rect x="1.8" y="9.1" width="8.4" height="1" rx="0.4" fill="#f59e0b"/>
    <circle cx="9.8" cy="1.8" r="0.85" fill="#ef4444"/>
  </svg>`;

  const APT_WINDOW = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.6" y="1.8" width="8.8" height="8.4" rx="0.9" fill="#78350f"/>
    <rect x="2.6" y="2.8" width="3" height="6.4" fill="#fcd34d"/>
    <rect x="6.4" y="2.8" width="3" height="6.4" fill="#fde68a"/>
    <line x1="2.6" y1="4.8" x2="5.6" y2="4.8" stroke="#b45309" stroke-width="0.65"/>
    <line x1="6.4" y1="6.4" x2="9.4" y2="6.4" stroke="#b45309" stroke-width="0.65"/>
  </svg>`;

  const CYAN_SIGN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="0.8" y="0.8" width="10.4" height="10.4" rx="1.2" fill="#07212b" stroke="#67e8f9" stroke-width="0.75"/>
    <rect x="2.2" y="2.2" width="7.6" height="4.2" rx="0.6" fill="#cffafe"/>
    <rect x="3.1" y="3.3" width="5.8" height="0.95" fill="#06b6d4"/>
    <rect x="3.1" y="4.8" width="3.8" height="0.7" fill="#0e7490"/>
    <rect x="2.2" y="7.5" width="3.3" height="2.2" rx="0.4" fill="#fde047"/>
    <rect x="6.5" y="7.5" width="3.3" height="2.2" rx="0.4" fill="#22d3ee"/>
  </svg>`;

  const OFFICE_PANE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.5" y="1.7" width="9" height="8.6" rx="0.9" fill="#0e7490"/>
    <rect x="2.5" y="2.7" width="7" height="2.2" fill="#cffafe"/>
    <rect x="2.5" y="6.1" width="7" height="2.2" fill="#67e8f9" opacity="0.78"/>
    <line x1="6" y1="2.7" x2="6" y2="8.3" stroke="#083344" stroke-width="0.6"/>
  </svg>`;

  const NOREN_CURTAIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="0.8" y="0.8" width="10.4" height="10.4" rx="1.2" fill="#2b1312" stroke="#fb923c" stroke-width="0.7"/>
    <rect x="1.9" y="1.9" width="2.3" height="5" rx="0.3" fill="#f43f5e"/>
    <rect x="4.85" y="1.9" width="2.3" height="5" rx="0.3" fill="#fb923c"/>
    <rect x="7.8" y="1.9" width="2.3" height="5" rx="0.3" fill="#f43f5e"/>
    <circle cx="6" cy="8.9" r="1.8" fill="#fef08a"/>
    <circle cx="2.9" cy="8.9" r="1.05" fill="#bef264"/>
    <circle cx="9.1" cy="8.9" r="0.9" fill="#fdba74"/>
  </svg>`;

  const ALLEY_DOOR = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.8" y="1.7" width="8.4" height="8.6" rx="0.9" fill="#7c2d12"/>
    <rect x="2.9" y="2.8" width="6.2" height="4.5" rx="0.5" fill="#fdba74"/>
    <line x1="6" y1="2.8" x2="6" y2="7.3" stroke="#9a3412" stroke-width="0.6"/>
    <circle cx="6" cy="8.8" r="0.95" fill="#bef264"/>
  </svg>`;

  const SIGNAL_BEACON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.1" y="1.1" width="9.8" height="9.8" rx="1.6" fill="#450a0a" stroke="#fde047" stroke-width="0.8"/>
    <circle cx="6" cy="6" r="3.4" fill="#ef4444"/>
    <circle cx="6" cy="6" r="1.7" fill="#fef9c3"/>
    <circle cx="5.2" cy="5.2" r="0.6" fill="#ffffff"/>
  </svg>`;

  // Multi-layer Crossing Signal & Breaker Box (bottom-left clickable Power Surge prop)
  function buildBreakerProp(presetId = 'sodium') {
    const accent = presetId === 'crossing' ? '#67e8f9' : presetId === 'izakaya' ? '#fb923c' : '#fbbf24';
    return `<svg width="42" height="58" viewBox="0 0 44 62" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="cfxBrkPole_${presetId}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#475569"/>
          <stop offset="50%" stop-color="#94a3b8"/>
          <stop offset="100%" stop-color="#1e293b"/>
        </linearGradient>
        <linearGradient id="cfxBrkBox_${presetId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1f2937"/>
          <stop offset="100%" stop-color="#0b1116"/>
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="58.5" rx="16" ry="2.6" fill="rgba(0,0,0,0.48)"/>
      <rect x="19.5" y="26" width="5" height="32" fill="url(#cfxBrkPole_${presetId})"/>
      <rect x="13" y="55" width="18" height="4" rx="1" fill="#334155"/>
      <!-- Signal hood & dual lenses -->
      <rect x="9" y="5" width="26" height="27" rx="4.5" fill="url(#cfxBrkBox_${presetId})" stroke="${accent}" stroke-width="1.2"/>
      <path d="M9,9 C15,4 29,4 35,9" stroke="#64748b" stroke-width="1"/>
      <circle cx="22" cy="13.5" r="5" fill="#450a0a"/>
      <circle cx="22" cy="13.5" r="3.6" fill="#ef4444" class="cfx-city-blink"/>
      <circle cx="20.8" cy="12.3" r="1.1" fill="#fecaca"/>
      <circle cx="22" cy="24.5" r="5" fill="#17202a"/>
      <circle cx="22" cy="24.5" r="3.6" fill="${accent}"/>
      <circle cx="20.8" cy="23.3" r="1.1" fill="#ffffff" opacity="0.8"/>
      <!-- Street-level transformer breaker box -->
      <rect x="12" y="36" width="20" height="12" rx="1.6" fill="#1e293b" stroke="${accent}" stroke-width="0.9"/>
      <line x1="15" y1="40" x2="29" y2="40" stroke="#94a3b8" stroke-width="0.9"/>
      <line x1="15" y1="43.5" x2="24" y2="43.5" stroke="#fef9c3" stroke-width="1.2"/>
      <circle cx="27.5" cy="43.5" r="1.2" fill="#22c55e" class="cfx-city-blink"/>
    </svg>`;
  }

  // Multi-layer Retro Vending Machine (clickable Night Shift Log prop)
  function buildVendingProp(presetId = 'sodium') {
    const glow = presetId === 'crossing' ? '#67e8f9' : presetId === 'izakaya' ? '#fb923c' : '#fde047';
    const body = presetId === 'izakaya' ? '#3b1d1c' : presetId === 'crossing' ? '#0f2933' : '#1f2937';
    return `<svg width="42" height="50" viewBox="0 0 44 52" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="cfxVendGlow_${presetId}" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="${glow}" stop-opacity="0.06"/>
        </linearGradient>
      </defs>
      <ellipse cx="22" cy="49" rx="17" ry="2.6" fill="rgba(0,0,0,0.48)"/>
      <rect x="7" y="4" width="30" height="44" rx="2.8" fill="${body}" stroke="${glow}" stroke-width="1.15"/>
      <!-- Lit display bay -->
      <rect x="10.5" y="7.5" width="23" height="22" rx="1.2" fill="#0b1116" stroke="rgba(255,255,255,0.22)" stroke-width="0.6"/>
      <rect x="12.5" y="10" width="4.2" height="6" rx="0.6" fill="${glow}"/>
      <rect x="18.2" y="10" width="4.2" height="6" rx="0.6" fill="#ef4444"/>
      <rect x="23.9" y="10" width="4.2" height="6" rx="0.6" fill="#38bdf8"/>
      <rect x="29.4" y="10" width="2.4" height="6" rx="0.5" fill="#bef264"/>
      <rect x="12.5" y="18.2" width="19" height="4.8" rx="0.6" fill="${glow}" opacity="0.88"/>
      <rect x="12.5" y="24.6" width="11" height="2.4" rx="0.5" fill="#fef9c3"/>
      <circle cx="29" cy="25.8" r="1.4" fill="#22c55e" class="cfx-city-blink"/>
      <rect x="10.5" y="7.5" width="23" height="22" rx="1.2" fill="url(#cfxVendGlow_${presetId})"/>
      <!-- Coin slot & pickup tray -->
      <rect x="28.5" y="32" width="4.5" height="3.5" rx="0.6" fill="#0b1116"/>
      <rect x="11" y="36.5" width="22" height="7.5" rx="1.2" fill="#070a0e" stroke="rgba(255,255,255,0.22)" stroke-width="0.7"/>
      <rect x="16.5" y="39" width="7.5" height="3.2" rx="1" fill="${glow}"/>
    </svg>`;
  }

  // 5-Tier Evolving Downtown Block & Landmark Spire (craft-level multi-layer SVG: 120x78px)
  function buildCityBlock(tier = 5, presetId = 'sodium') {
    const t = Math.max(1, Math.min(5, Number(tier) || 1));
    const winA = presetId === 'crossing' ? '#67e8f9' : presetId === 'izakaya' ? '#fb923c' : '#fde047';
    const winB = presetId === 'crossing' ? '#22d3ee' : presetId === 'izakaya' ? '#f43f5e' : '#f59e0b';
    const facade = presetId === 'crossing' ? '#0c232d' : presetId === 'izakaya' ? '#241517' : '#141c24';
    const uid = `cfxCity_${presetId}_${t}`;

    const ground = `<rect x="2" y="71" width="116" height="6" rx="1" fill="#0a0e13"/>
      <line x1="2" y1="71" x2="118" y2="71" stroke="${winA}" stroke-width="0.9" opacity="0.58"/>
      <rect x="12" y="72.5" width="20" height="2.2" fill="${winA}" opacity="0.22"/>
      <rect x="52" y="72.5" width="32" height="2.2" fill="${winB}" opacity="0.22"/>`;

    const tier1Lot = `<rect x="10" y="51" width="13" height="20" rx="1.4" fill="#1e293b" stroke="${winA}" stroke-width="0.9"/>
      <rect x="12.2" y="53.5" width="8.6" height="8" rx="0.6" fill="${winA}"/>
      <rect x="12.2" y="64.5" width="8.6" height="3.5" rx="0.5" fill="#0b1116"/>
      <line x1="26" y1="71" x2="26" y2="54" stroke="#64748b" stroke-width="1.2"/>
      <circle cx="26" cy="53.5" r="2.2" fill="#fef9c3" class="cfx-city-blink"/>`;

    const tier2Izakaya = t >= 2 ? `<g>
      <rect x="29" y="45" width="30" height="26" rx="1" fill="${facade}" stroke="rgba(255,255,255,0.2)" stroke-width="0.9"/>
      <path d="M25,45 L63,45 L59,40 L29,40 Z" fill="#2c201c" stroke="${winA}" stroke-width="0.6"/>
      <!-- Striped awning -->
      <rect x="28" y="49" width="32" height="4" rx="0.6" fill="#991b1b"/>
      <rect x="31" y="49" width="3" height="4" fill="#fef08a" opacity="0.85"/>
      <rect x="39" y="49" width="3" height="4" fill="#fef08a" opacity="0.85"/>
      <rect x="47" y="49" width="3" height="4" fill="#fef08a" opacity="0.85"/>
      <rect x="55" y="49" width="3" height="4" fill="#fef08a" opacity="0.85"/>
      <!-- Warm storefront panes & glowing lantern -->
      <rect x="32" y="55" width="10" height="12" fill="${winA}"/>
      <rect x="46" y="55" width="9" height="8" fill="${winB}"/>
      <circle cx="30" cy="54.5" r="2.7" fill="#ef4444" stroke="#fef08a" stroke-width="0.5"/>
    </g>` : '';

    const tier3Konbini = t >= 3 ? `<g>
      <rect x="61" y="34" width="28" height="37" rx="1" fill="url(#${uid}_glass)" stroke="rgba(255,255,255,0.24)" stroke-width="0.9"/>
      <rect x="61" y="34" width="28" height="4" fill="${winB}"/>
      <rect x="61" y="38" width="28" height="1.8" fill="${winA}"/>
      <rect x="65" y="43" width="4.5" height="5" fill="${winA}"/>
      <rect x="72.5" y="43" width="4.5" height="5" fill="#fef9c3"/>
      <rect x="80" y="43" width="4.5" height="5" fill="${winA}"/>
      <rect x="65" y="52" width="4.5" height="5" fill="${winB}"/>
      <rect x="72.5" y="52" width="12" height="5" fill="${winA}" opacity="0.9"/>
      <!-- Rooftop AC units & water tank -->
      <rect x="65" y="29" width="6" height="5" rx="0.6" fill="#334155"/>
      <rect x="76" y="25" width="9" height="9" rx="1.2" fill="#475569" stroke="rgba(255,255,255,0.2)" stroke-width="0.6"/>
    </g>` : '';

    const tier4HighRise = t >= 4 ? `<g>
      <rect x="38" y="18" width="26" height="53" rx="1" fill="url(#${uid}_glass)" stroke="${winA}" stroke-width="0.9"/>
      <!-- Vertical glowing architectural fins & balcony AC pods -->
      <line x1="42" y1="22" x2="42" y2="40" stroke="${winA}" stroke-width="1" opacity="0.5"/>
      <rect x="44" y="22" width="5" height="4" fill="${winA}"/>
      <rect x="52" y="22" width="5" height="4" fill="#fef9c3"/>
      <rect x="59" y="22" width="3" height="4" fill="${winB}"/>
      <rect x="44" y="29" width="5" height="4" fill="${winB}"/>
      <rect x="52" y="29" width="10" height="4" fill="${winA}"/>
      <rect x="44" y="36" width="13" height="4" fill="#fef9c3"/>
      <!-- Rooftop parapet & geometric neon bar -->
      <rect x="42" y="14.5" width="18" height="3.5" rx="0.6" fill="#1e293b"/>
      <rect x="45" y="11" width="12" height="3" rx="0.8" fill="${winB}"/>
    </g>` : '';

    const tier5Spire = t >= 5 ? `<g>
      <rect x="76" y="12" width="22" height="59" rx="1" fill="url(#${uid}_glass)" stroke="${winA}" stroke-width="1"/>
      <!-- Observation crown & blinking helipad beacon -->
      <polygon points="79,12 87,7 95,12" fill="#334155" stroke="${winA}" stroke-width="0.7"/>
      <line x1="87" y1="1.5" x2="87" y2="7.5" stroke="#e2e8f0" stroke-width="1.3"/>
      <circle cx="87" cy="2.5" r="2.6" fill="#ef4444" class="cfx-city-blink"/>
      <circle cx="87" cy="2.5" r="5" fill="#ef4444" opacity="0.22" class="cfx-city-blink"/>
      <!-- Twin glowing glass curtain strips -->
      <rect x="80" y="16" width="3.5" height="28" fill="${winA}" opacity="0.9"/>
      <rect x="87" y="16" width="3.5" height="22" fill="#fef9c3" opacity="0.88"/>
      <rect x="93" y="16" width="2.2" height="28" fill="${winB}" opacity="0.82"/>
      <!-- Elevated skybridge linking tower & high-rise -->
      <rect x="64" y="29" width="12" height="3.2" fill="#0f172a" stroke="${winA}" stroke-width="0.8"/>
      <line x1="65" y1="30.6" x2="75" y2="30.6" stroke="#fef9c3" stroke-width="1"/>
      <!-- Far-right side tower silhouette -->
      <rect x="100" y="39" width="14" height="32" rx="0.8" fill="#0f161f" stroke="rgba(255,255,255,0.16)" stroke-width="0.7"/>
      <rect x="103" y="43" width="3" height="3" fill="${winA}"/>
      <rect x="108" y="48" width="3" height="3" fill="${winB}"/>
      <rect x="103" y="54" width="8" height="3" fill="${winA}" opacity="0.8"/>
    </g>` : '';

    return `<svg width="120" height="78" viewBox="0 0 120 78" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="${uid}_glass" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#1f2937"/>
          <stop offset="52%" stop-color="${facade}"/>
          <stop offset="100%" stop-color="#0a0e13"/>
        </linearGradient>
      </defs>
      ${tier5Spire}
      ${tier4HighRise}
      ${tier3Konbini}
      ${tier2Izakaya}
      ${tier1Lot}
      ${ground}
    </svg>`;
  }

  // Popup preview helper interface
  function buildRoofline(colors, isLightMode) {
    const stroke = isLightMode ? 'rgba(51, 65, 85, 0.34)' : 'rgba(253, 224, 71, 0.44)';
    const rail = (Array.isArray(colors) && colors[0]) || '#fbbf24';
    return `<svg class="cfx-roofline-svg" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="7" x2="800" y2="7" stroke="${stroke}" stroke-width="1.4"/>
      <line x1="0" y1="10" x2="800" y2="10" stroke="${rail}" stroke-width="0.6" opacity="0.5"/>
    </svg>`;
  }

  function buildWetCurb(isLightMode) {
    const top = isLightMode ? 'rgba(71, 85, 105, 0.38)' : 'rgba(245, 158, 11, 0.36)';
    const body = isLightMode ? 'rgba(148, 163, 184, 0.32)' : 'rgba(11, 15, 20, 0.9)';
    return `<svg class="cfx-snowbank-svg cfx-curb-svg" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="6" width="800" height="18" fill="${body}"/>
      <line x1="0" y1="6" x2="800" y2="6" stroke="${top}" stroke-width="1.4"/>
    </svg>`;
  }

  // Distant multi-depth Tokyo skyline silhouette behind commit graph (unique Midnight City focal layer)
  function buildSkylineBackdrop(winCol = '#fde047', accentCol = '#ef4444', isLightMode = false) {
    const far = isLightMode ? 'rgba(100, 116, 139, 0.14)' : 'rgba(15, 23, 34, 0.56)';
    const mid = isLightMode ? 'rgba(71, 85, 105, 0.18)' : 'rgba(10, 16, 24, 0.72)';
    const winOp = isLightMode ? '0.28' : '0.46';
    return `<svg class="cfx-city-skyline-svg" viewBox="0 0 900 220" preserveAspectRatio="xMidYMax slice" fill="none" aria-hidden="true">
      <path d="M0,220 L0,130 L42,130 L42,92 L88,92 L88,148 L128,148 L128,62 L182,62 L182,118 L230,118 L230,78 L272,78 L272,135 L330,135 L330,44 L344,44 L344,24 L350,24 L350,44 L378,44 L378,108 L440,108 L440,68 L496,68 L496,128 L552,128 L552,52 L608,52 L608,112 L660,112 L660,76 L714,76 L714,132 L768,132 L768,58 L822,58 L822,122 L862,122 L862,88 L900,88 L900,220 Z" fill="${far}"/>
      <path d="M0,220 L0,152 L62,152 L62,120 L110,120 L110,162 L168,162 L168,104 L214,104 L214,158 L296,158 L296,112 L348,112 L348,166 L422,166 L422,118 L478,118 L478,164 L574,164 L574,98 L628,98 L628,150 L702,150 L702,114 L756,114 L756,158 L836,158 L836,124 L900,124 L900,220 Z" fill="${mid}"/>
      <g fill="${winCol}" opacity="${winOp}">
        <rect x="142" y="76" width="6" height="4" class="cfx-city-blink"/>
        <rect x="158" y="88" width="6" height="4"/>
        <rect x="142" y="102" width="12" height="4"/>
        <rect x="352" y="64" width="6" height="18"/>
        <rect x="454" y="82" width="8" height="4"/>
        <rect x="566" y="68" width="6" height="4" class="cfx-city-blink" style="animation-delay:-1s"/>
        <rect x="582" y="80" width="10" height="4"/>
        <rect x="782" y="74" width="6" height="14"/>
        <rect x="798" y="86" width="8" height="4"/>
        <rect x="676" y="92" width="6" height="4"/>
        <rect x="180" y="118" width="6" height="4"/>
        <rect x="590" y="114" width="12" height="4"/>
      </g>
      <circle cx="347" cy="22" r="2.6" fill="${accentCol}" class="cfx-city-blink"/>
      <circle cx="580" cy="49" r="2" fill="${accentCol}" opacity="0.85" class="cfx-city-blink" style="animation-delay:-0.8s"/>
    </svg>`;
  }

  // Overhead catenary power wires + glowing alley marker sign (top frame parity with Tet branches)
  function buildTopCatenary(accent = '#fbbf24', label = '04', side = 'left') {
    const flip = side === 'right' ? 'transform="scale(-1,1) translate(-196,0)"' : '';
    const textX = side === 'right' ? '156' : '22';
    return `<svg width="196" height="46" viewBox="0 0 196 46" fill="none" aria-hidden="true">
      <g ${flip}>
        <path d="M0,10 Q92,28 196,12" stroke="rgba(148,163,184,0.34)" stroke-width="1"/>
        <path d="M0,16 Q88,36 196,20" stroke="rgba(148,163,184,0.24)" stroke-width="0.8"/>
        <line x1="28" y1="14" x2="28" y2="21" stroke="${accent}" stroke-width="0.9" opacity="0.72"/>
      </g>
      <rect x="${Number(textX) - 10}" y="19" width="32" height="16" rx="2.5" fill="rgba(11,16,22,0.86)" stroke="${accent}" stroke-width="1"/>
      <text x="${Number(textX) + 6}" y="27.5" fill="${accent}" font-size="8" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-weight="700" text-anchor="middle" dominant-baseline="central">${label}</text>
    </svg>`;
  }

  // Steel architectural L-bracket corner (for stage & radar card)
  function buildSteelBracket(strokeCol = 'rgba(245, 176, 65, 0.58)') {
    return `<svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <path d="M2,18 L2,2 L18,2" stroke="${strokeCol}" stroke-width="1.5" stroke-linecap="square"/>
      <rect x="4" y="4" width="2.5" height="2.5" fill="${strokeCol}"/>
    </svg>`;
  }

  root.CitySVGs = {
    toDataUri,
    parseSvgNode,
    setSvgContent,
    isCitySpecialDate,
    getTreeTier,
    NIGHT_NOTES,
    DIM_BLIND,
    DUAL_FLAT,
    RAIN_PANE,
    DUAL_STRIP,
    ALLEY_SLIT,
    TWIN_LANTERN,
    PENTHOUSE_WINDOW,
    APT_WINDOW,
    CYAN_SIGN,
    OFFICE_PANE,
    NOREN_CURTAIN,
    ALLEY_DOOR,
    SIGNAL_BEACON,
    buildBreakerProp,
    buildVendingProp,
    buildCityBlock,
    buildRoofline,
    buildSnowbank: buildWetCurb,
    buildSkylineBackdrop,
    buildTopCatenary,
    buildSteelBracket
  };
})();
