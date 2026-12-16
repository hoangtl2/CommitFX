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

  // Exact Lunar New Year Mùng 1–3 Tết dates (2020–2030)
  const TET_HOLIDAY_DATES = new Set([
    '2020-01-25', '2020-01-26', '2020-01-27',
    '2021-02-12', '2021-02-13', '2021-02-14',
    '2022-02-01', '2022-02-02', '2022-02-03',
    '2023-01-22', '2023-01-23', '2023-01-24',
    '2024-02-10', '2024-02-11', '2024-02-12',
    '2025-01-29', '2025-01-30', '2025-01-31',
    '2026-02-17', '2026-02-18', '2026-02-19',
    '2027-02-06', '2027-02-07', '2027-02-08',
    '2028-01-26', '2028-01-27', '2028-01-28',
    '2029-02-13', '2029-02-14', '2029-02-15',
    '2030-02-03', '2030-02-04', '2030-02-05'
  ]);

  function isLunarNewYearDate(isoDate) {
    return Boolean(isoDate && TET_HOLIDAY_DATES.has(isoDate));
  }

  const DEV_FORTUNES = [
    'Quẻ Đại Cát: Đầu năm không bug, deploy một phát xanh lè!',
    'Quẻ Khai Xuân: PR nào cũng được approve ngay vòng đầu.',
    'Quẻ Lộc Phát: Streak commit nối dài, lương thưởng tăng vọt!',
    'Quẻ Vượng Khí: Code chạy mượt 60fps, production bình an cả năm.',
    'Quẻ Tấn Tài: Refactor đâu gọn đó, zero merge conflict!',
    'Quẻ Như Ý: Build qua ngay lần đầu, CI xanh suốt bốn mùa.'
  ];

  // Crafted 12x12 commit cell SVGs (applied via CSS background-image to preserve GitHub <td> tooltips)
  const LIXI_3D = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="1.5" y="0.9" width="9" height="10.2" rx="1.4" fill="#dc2626"/>
    <path d="M1.5 2.4 C3.8 5.2 8.2 5.2 10.5 2.4 L10.5 1.8 C10.5 1.2 10 0.9 9.4 0.9 L2.6 0.9 C2 0.9 1.5 1.2 1.5 1.8 Z" fill="#ef4444"/>
    <path d="M1.8 2.8 Q6 5.6 10.2 2.8" fill="none" stroke="#fde047" stroke-width="0.9" stroke-linecap="round"/>
    <circle cx="6" cy="5.4" r="1.85" fill="#fbbf24"/>
    <circle cx="6" cy="5.4" r="1.25" fill="#fef08a"/>
    <rect x="5.45" y="4.85" width="1.1" height="1.1" fill="#dc2626"/>
    <rect x="2.8" y="9.2" width="6.4" height="0.8" rx="0.4" fill="#fde047" opacity="0.84"/>
  </svg>`;

  const MAI_BUD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3.4" fill="#fef08a" opacity="0.28"/>
    <circle cx="6" cy="3.6" r="1.35" fill="#fef9c3" opacity="0.92"/>
    <circle cx="8.3" cy="5.3" r="1.35" fill="#fef9c3" opacity="0.92"/>
    <circle cx="7.4" cy="8" r="1.35" fill="#fef9c3" opacity="0.92"/>
    <circle cx="4.6" cy="8" r="1.35" fill="#fef9c3" opacity="0.92"/>
    <circle cx="3.7" cy="5.3" r="1.35" fill="#fef9c3" opacity="0.92"/>
    <circle cx="6" cy="6" r="1.1" fill="#d97706"/>
  </svg>`;

  const DAO_BLOSSOM = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="3.1" r="2.35" fill="#fecdd3"/>
    <circle cx="8.8" cy="5.1" r="2.35" fill="#fda4af"/>
    <circle cx="7.7" cy="8.4" r="2.35" fill="#fecdd3"/>
    <circle cx="4.3" cy="8.4" r="2.35" fill="#fda4af"/>
    <circle cx="3.2" cy="5.1" r="2.35" fill="#fecdd3"/>
    <circle cx="6" cy="6" r="1.7" fill="#fb7185"/>
    <circle cx="6" cy="6" r="0.95" fill="#fef08a"/>
    <circle cx="6" cy="4.3" r="0.4" fill="#fde047"/>
    <circle cx="7.5" cy="5.6" r="0.4" fill="#fde047"/>
    <circle cx="4.5" cy="5.6" r="0.4" fill="#fde047"/>
  </svg>`;

  const DAO_BUD = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="3.4" fill="#ffe4e6" opacity="0.28"/>
    <circle cx="6" cy="6" r="1.8" fill="#ffe4e6" opacity="0.9"/>
    <circle cx="6" cy="6" r="0.7" fill="#fde047"/>
  </svg>`;

  const LANTERN_CELL = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <rect x="4.1" y="0.9" width="3.8" height="1.1" rx="0.4" fill="#fde047"/>
    <ellipse cx="6" cy="5.7" rx="4.4" ry="3.9" fill="#dc2626"/>
    <ellipse cx="6" cy="5.7" rx="2.7" ry="3.7" fill="#f97316" opacity="0.85"/>
    <ellipse cx="6" cy="5.7" rx="1.2" ry="3.3" fill="#fef08a" opacity="0.92"/>
    <rect x="4.3" y="9.3" width="3.4" height="1" rx="0.4" fill="#fbbf24"/>
    <line x1="6" y1="10.2" x2="6" y2="11.6" stroke="#fde047" stroke-width="1.1" stroke-linecap="round"/>
  </svg>`;

  const SILK_RIB = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <ellipse cx="6" cy="6" rx="3.2" ry="4" fill="none" stroke="rgba(254,240,138,0.68)" stroke-width="0.9"/>
    <circle cx="6" cy="6" r="1.4" fill="#fef08a" opacity="0.9"/>
  </svg>`;

  const TET_GOLD_COIN = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 12 12">
    <circle cx="6" cy="6" r="4.8" fill="#f59e0b"/>
    <circle cx="6" cy="6" r="4" fill="#fde047"/>
    <circle cx="6" cy="6" r="3.1" fill="none" stroke="#d97706" stroke-width="0.6"/>
    <rect x="4.5" y="4.5" width="3" height="3" rx="0.4" fill="#b91c1c"/>
  </svg>`;

  // Storybook Đầu Lân Đỏ–Vàng (46x48px)
  const LION_HEAD = `<svg width="46" height="48" viewBox="0 0 48 50" fill="none" aria-hidden="true">
    <ellipse cx="24" cy="46.8" rx="14.5" ry="2.4" fill="rgba(0,0,0,0.34)"/>
    <g class="cfx-lion-ribbon-l">
      <path d="M9,31 Q4,37 6,44 L10.5,42.5 Q9.5,37 12.5,33 Z" fill="#dc2626"/>
      <path d="M7.8,37 L9.8,36.5" stroke="#fde047" stroke-width="1"/>
    </g>
    <g class="cfx-lion-ribbon-r">
      <path d="M39,31 Q44,37 42,44 L37.5,42.5 Q38.5,37 35.5,33 Z" fill="#dc2626"/>
      <path d="M40.2,37 L38.2,36.5" stroke="#fde047" stroke-width="1"/>
    </g>
    <ellipse cx="10.5" cy="19" rx="4.2" ry="5.5" transform="rotate(-24 10.5 19)" fill="#dc2626" stroke="#fde047" stroke-width="1"/>
    <ellipse cx="10.8" cy="19.5" rx="2.1" ry="3" transform="rotate(-24 10.8 19.5)" fill="#fef08a"/>
    <ellipse cx="37.5" cy="19" rx="4.2" ry="5.5" transform="rotate(24 37.5 19)" fill="#dc2626" stroke="#fde047" stroke-width="1"/>
    <ellipse cx="37.2" cy="19.5" rx="2.1" ry="3" transform="rotate(24 37.2 19.5)" fill="#fef08a"/>
    <path d="M24,4 L27.5,12.5 L20.5,12.5 Z" fill="#fbbf24" stroke="#fef08a" stroke-width="0.7"/>
    <circle cx="24" cy="4.2" r="2.2" fill="#ef4444" stroke="#fde047" stroke-width="0.8"/>
    <rect x="10.5" y="12.5" width="27" height="24" rx="11.5" fill="#dc2626" stroke="#fbbf24" stroke-width="1.2"/>
    <circle cx="24" cy="17.5" r="3.4" fill="#fde047"/>
    <circle cx="24" cy="17.5" r="1.9" fill="#fef9c3"/>
    <path d="M12.5,21.5 Q16.5,17.5 21,20.5" fill="none" stroke="#fff7ed" stroke-width="3.2" stroke-linecap="round"/>
    <path d="M35.5,21.5 Q31.5,17.5 27,20.5" fill="none" stroke="#fff7ed" stroke-width="3.2" stroke-linecap="round"/>
    <g class="cfx-lion-eye">
      <circle cx="17.2" cy="24.2" r="3.1" fill="#ffffff"/>
      <circle cx="17.6" cy="24.2" r="1.8" fill="#1e1b4b"/>
      <circle cx="16.9" cy="23.4" r="0.65" fill="#ffffff"/>
    </g>
    <g class="cfx-lion-eye">
      <circle cx="30.8" cy="24.2" r="3.1" fill="#ffffff"/>
      <circle cx="30.4" cy="24.2" r="1.8" fill="#1e1b4b"/>
      <circle cx="29.7" cy="23.4" r="0.65" fill="#ffffff"/>
    </g>
    <ellipse cx="24" cy="28.2" rx="4.2" ry="2.6" fill="#fbbf24"/>
    <ellipse cx="24" cy="27.6" rx="2.2" ry="1.1" fill="#fef9c3" opacity="0.7"/>
    <path d="M14.5,32.5 Q24,39 33.5,32.5" fill="#7f1d1d" stroke="#fde047" stroke-width="1.1"/>
    <path d="M19,34.4 Q24,37.2 29,34.4" fill="#fb7185"/>
    <circle cx="14.5" cy="36.2" r="2.7" fill="#fff7ed"/>
    <circle cx="19.2" cy="38.2" r="3" fill="#fff7ed"/>
    <circle cx="24" cy="39" r="3.2" fill="#ffffff"/>
    <circle cx="28.8" cy="38.2" r="3" fill="#fff7ed"/>
    <circle cx="33.5" cy="36.2" r="2.7" fill="#fff7ed"/>
  </svg>`;

  // Storybook Góc Trà Xuân & Bánh Chưng Xanh (54x44px — emits live tea steam)
  const TEA_BANH_CHUNG = `<svg width="54" height="44" viewBox="0 0 58 48" fill="none" aria-hidden="true">
    <ellipse cx="29" cy="44.8" rx="22" ry="2.6" fill="rgba(0,0,0,0.34)"/>
    <rect x="7" y="40.5" width="44" height="3.8" rx="1.8" fill="#78350f"/>
    <rect x="9" y="40.5" width="40" height="1.2" rx="0.6" fill="#d97706" opacity="0.6"/>
    <g>
      <rect x="11" y="23" width="18" height="17.5" rx="2.4" fill="#15803d" stroke="#14532d" stroke-width="0.8"/>
      <rect x="12.5" y="24.5" width="15" height="14.5" rx="1.6" fill="#16a34a"/>
      <rect x="19" y="23" width="2" height="17.5" fill="#fef3c7"/>
      <rect x="11" y="30.8" width="18" height="2" fill="#fef3c7"/>
      <circle cx="20" cy="31.8" r="1.4" fill="#fde68a"/>
    </g>
    <g>
      <ellipse class="cfx-tea-glow" cx="40" cy="35" rx="11" ry="8" fill="#fbbf24" opacity="0.2"/>
      <path d="M45.5,29 C50.5,28.5 51,35.5 45.5,37" fill="none" stroke="#b91c1c" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M34,33 C30.5,31.5 29.8,28.5 31.2,26.8" fill="none" stroke="#dc2626" stroke-width="2.4" stroke-linecap="round"/>
      <ellipse cx="39.5" cy="34.5" rx="7.2" ry="6.2" fill="#dc2626"/>
      <ellipse cx="38" cy="33" rx="3.4" ry="2.2" fill="#f87171" opacity="0.45"/>
      <path d="M33.2,35 Q39.5,37.8 45.8,35" fill="none" stroke="#fde047" stroke-width="1"/>
      <ellipse cx="39.5" cy="28.6" rx="4.4" ry="1.6" fill="#ef4444" stroke="#fde047" stroke-width="0.7"/>
      <circle cx="39.5" cy="26.8" r="1.5" fill="#fde047"/>
    </g>
    <g class="cfx-tea-glow cfx-twinkle-a">
      <circle cx="29.5" cy="37" r="4.5" fill="#fde047" opacity="0.34"/>
      <path d="M29.5,34.5 Q31,37 29.5,38.8 Q28,37 29.5,34.5 Z" fill="#fef08a"/>
    </g>
  </svg>`;

  // Storybook Hũ Lì Xì & Thỏi Vàng (40x30px — opens Lì Xì Recap!)
  const LIXI_PILE = `<svg width="40" height="30" viewBox="0 0 42 32" fill="none" aria-hidden="true">
    <ellipse cx="21" cy="29" rx="16.5" ry="2.3" fill="rgba(0,0,0,0.34)"/>
    <g transform="rotate(-14 14 20)">
      <rect x="7" y="10" width="11.5" height="16.5" rx="1.8" fill="#b91c1c" stroke="#fbbf24" stroke-width="0.7"/>
      <circle cx="12.8" cy="16.5" r="2.1" fill="#fde047"/>
    </g>
    <g transform="rotate(5 20 18)">
      <rect x="13" y="8" width="12.5" height="18.5" rx="2" fill="#dc2626" stroke="#fde047" stroke-width="0.8"/>
      <path d="M13.5,11.5 Q19.2,16.2 25,11.5" fill="none" stroke="#fde047" stroke-width="1"/>
      <circle cx="19.2" cy="15.4" r="2.6" fill="#fbbf24"/>
      <rect x="18.4" y="14.6" width="1.6" height="1.6" fill="#b91c1c"/>
    </g>
    <path d="M25.5,22.5 C26.5,27.5 36.5,27.5 37.5,22.5 L34.5,21.5 L28.5,21.5 Z" fill="#f59e0b"/>
    <ellipse cx="31.5" cy="21.5" rx="3.4" ry="2.2" fill="#fde047"/>
    <ellipse cx="31" cy="20.8" rx="1.6" ry="0.8" fill="#fef9c3"/>
  </svg>`;

  // 5-Tier Evolving Tết Tree progression
  function getTreeTier(totalContributions) {
    const n = Number(totalContributions) || 0;
    if (n >= 600) return { tier: 5, name: 'Đại Thụ Đón Lộc', nextAt: null };
    if (n >= 400) return { tier: 4, name: 'Xuân Sang Rực Rỡ', nextAt: 600 };
    if (n >= 200) return { tier: 3, name: 'Hoa Nở Khai Xuân', nextAt: 400 };
    if (n >= 100) return { tier: 2, name: 'Cành Xuân Chớm Nụ', nextAt: 200 };
    return { tier: 1, name: 'Chồi Non Đầu Xuân', nextAt: 100 };
  }

  function buildTetTree(tier = 3, treeKind = 'mai') {
    const t = Math.max(1, Math.min(5, Number(tier) || 1));
    const w = 32 + t * 5.6;
    const h = 34 + t * 4.8;
    const potColor = treeKind === 'dao' ? '#0f766e' : '#b91c1c';
    const potRim = treeKind === 'dao' ? '#2dd4bf' : '#ef4444';
    const blossomA = treeKind === 'dao' ? '#fecdd3' : treeKind === 'quat' ? '#fb923c' : '#fde047';
    const blossomB = treeKind === 'dao' ? '#fb7185' : treeKind === 'quat' ? '#f97316' : '#facc15';
    const leafCol = treeKind === 'quat' ? '#15803d' : '#22c55e';
    const auraId = `cfxTetAura_${treeKind}_${t}`;

    const spots = [
      [24, 24], [18, 28], [30, 27],
      [14, 22], [34, 22], [24, 17],
      [11, 27], [37, 26], [19, 14], [29, 14],
      [13, 15], [35, 15], [24, 10], [8, 21], [40, 21]
    ];
    const count = t === 1 ? 3 : t === 2 ? 6 : t === 3 ? 10 : t === 4 ? 13 : 15;

    const foliage = treeKind === 'quat'
      ? `<ellipse cx="24" cy="23" rx="${8 + t * 2.1}" ry="${7 + t * 1.7}" fill="#15803d"/>
         <ellipse cx="20" cy="21" rx="${5 + t * 1.3}" ry="${5 + t * 1.1}" fill="#16a34a" opacity="0.82"/>
         <ellipse cx="28" cy="22" rx="${5 + t * 1.2}" ry="${4.5 + t * 1.1}" fill="#166534" opacity="0.72"/>`
      : `<path d="M24,38 C23,31 20,27 14,22 M24,34 C26,28 31,25 36,21 M24,31 C22,23 23,16 24,11 M21,24 C17,19 14,17 12,15 M27,23 C31,19 34,17 36,15"
           stroke="#5c2d16" stroke-width="${1.5 + t * 0.24}" stroke-linecap="round" fill="none"/>`;

    const blossoms = spots.slice(0, count).map(([bx, by], i) => {
      const r = treeKind === 'quat' ? 2.4 : (i % 3 === 0 ? 2.6 : 2.1);
      const col = i % 2 === 0 ? blossomA : blossomB;
      const tw = i % 3 === 0 ? 'cfx-twinkle-a' : i % 3 === 1 ? 'cfx-twinkle-b' : '';
      return `<g class="cfx-tree-lights ${tw}">
        <circle cx="${bx}" cy="${by}" r="${r + 1.4}" fill="${col}" opacity="0.24"/>
        <circle cx="${bx}" cy="${by}" r="${r}" fill="${col}"/>
        <circle cx="${bx}" cy="${by}" r="${(r * 0.38).toFixed(2)}" fill="${treeKind === 'quat' ? '#fef08a' : '#fffbeb'}"/>
      </g>`;
    }).join('');

    const hangingLixi = t >= 3
      ? `<g class="cfx-tree-lights">
          <rect x="13.5" y="28" width="3.2" height="4.4" rx="0.6" fill="#dc2626" stroke="#fde047" stroke-width="0.5"/>
          <rect x="31.5" y="27.5" width="3.2" height="4.4" rx="0.6" fill="#dc2626" stroke="#fde047" stroke-width="0.5"/>
          ${t >= 5 ? '<rect x="22.4" y="20" width="3.2" height="4.6" rx="0.6" fill="#ef4444" stroke="#fef08a" stroke-width="0.6"/>' : ''}
        </g>`
      : '';

    const royalHalo = t >= 5
      ? `<circle class="cfx-tree-lights cfx-star-halo" cx="24" cy="20" r="18" fill="url(#${auraId})" opacity="0.55"/>`
      : '';

    return `<svg width="${w.toFixed(0)}" height="${h.toFixed(0)}" viewBox="0 0 48 52" fill="none" aria-hidden="true">
      <defs>
        <radialGradient id="${auraId}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="${blossomA}" stop-opacity="0.52"/>
          <stop offset="100%" stop-color="${blossomA}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      ${royalHalo}
      <ellipse cx="24" cy="49.5" rx="12" ry="2.1" fill="rgba(0,0,0,0.34)"/>
      <path d="M24,41 C22,36 25,32 24,25" stroke="#451a03" stroke-width="3.4" stroke-linecap="round"/>
      ${foliage}
      <ellipse cx="17" cy="25" rx="2.4" ry="1.1" transform="rotate(-30 17 25)" fill="${leafCol}" opacity="0.85"/>
      <ellipse cx="31" cy="24" rx="2.4" ry="1.1" transform="rotate(28 31 24)" fill="${leafCol}" opacity="0.85"/>
      ${blossoms}
      ${hangingLixi}
      <path d="M15.5,39.5 L32.5,39.5 L30.2,48.5 C30,49.2 29.4,49.5 28.6,49.5 L19.4,49.5 C18.6,49.5 18,49.2 17.8,48.5 Z" fill="${potColor}"/>
      <rect x="14.2" y="37.5" width="19.6" height="2.6" rx="1.1" fill="${potRim}"/>
      <rect x="16.4" y="42.5" width="15.2" height="1.5" rx="0.6" fill="#fde047" opacity="0.9"/>
      <polygon points="24,44.4 25.8,46.2 24,48 22.2,46.2" fill="#fde047"/>
    </svg>`;
  }

  // Top roofline: silk festoon + swaying Hội An lanterns & gold beads
  function buildRoofline(lanterns, isLightMode) {
    const colors = Array.isArray(lanterns) && lanterns.length
      ? lanterns
      : ['#ef4444', '#f59e0b', '#dc2626', '#fbbf24'];
    const wireColor = isLightMode ? 'rgba(180, 83, 9, 0.5)' : 'rgba(253, 224, 71, 0.48)';
    const positions = [38, 112, 186, 260, 334, 408, 482, 556, 630, 704, 766];

    const items = positions.map((x, idx) => {
      const isLantern = idx % 2 === 0;
      const color = colors[idx % colors.length];
      if (isLantern) {
        const cls = idx % 4 === 0 ? 'cfx-lantern-a' : 'cfx-lantern-b';
        return `<g class="${cls}">
          <line x1="${x}" y1="5" x2="${x}" y2="8" stroke="#fde047" stroke-width="0.9"/>
          <rect x="${x - 3.2}" y="7.5" width="6.4" height="1.8" rx="0.6" fill="#fde047"/>
          <ellipse cx="${x}" cy="13.8" rx="6" ry="5.1" fill="${color}" opacity="0.95"/>
          <ellipse cx="${x}" cy="13.8" rx="3.4" ry="4.7" fill="#f97316" opacity="0.55"/>
          <ellipse cx="${x}" cy="13.8" rx="1.4" ry="4" fill="#fef9c3" opacity="0.88"/>
          <rect x="${x - 2.6}" y="18.4" width="5.2" height="1.5" rx="0.5" fill="#fbbf24"/>
          <line x1="${x}" y1="19.8" x2="${x}" y2="23.4" stroke="#ef4444" stroke-width="1.2" stroke-linecap="round"/>
          <circle cx="${x}" cy="21" r="1" fill="#fde047"/>
        </g>`;
      }
      const bCls = idx % 4 === 1 ? 'cfx-bulb-a' : 'cfx-bulb-b';
      return `<g class="${bCls}" style="color:${color}">
        <circle cx="${x}" cy="10.5" r="4" fill="${color}" opacity="0.24"/>
        <circle cx="${x}" cy="10.5" r="2" fill="#fef08a"/>
      </g>`;
    }).join('');

    return `<svg class="cfx-roofline-svg" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,4 Q100,14 200,5 T400,6 T600,5 T800,4" fill="none" stroke="${wireColor}" stroke-width="1.35"/>
      <path d="M0,2 Q100,10 200,3 T400,4 T600,3 T800,2" fill="none" stroke="rgba(220,38,38,0.4)" stroke-width="0.9"/>
      ${items}
    </svg>`;
  }

  // 4-Corner Gold Meander Filigree (Họa tiết Chữ Vạn góc)
  function buildCornerFiligree(strokeCol = 'rgba(253, 224, 71, 0.58)') {
    return `<svg width="34" height="34" viewBox="0 0 34 34" fill="none" aria-hidden="true">
      <path d="M2,32 L2,2 L32,2" stroke="${strokeCol}" stroke-width="1.5" stroke-linecap="square"/>
      <path d="M2,14 L10,14 L10,8 L6,8 L6,10" stroke="${strokeCol}" stroke-width="1.2" stroke-linecap="square"/>
      <path d="M14,2 L14,10 L20,10 L20,6 L18,6" stroke="${strokeCol}" stroke-width="1.2" stroke-linecap="square"/>
      <circle cx="2" cy="2" r="2" fill="${strokeCol}"/>
    </svg>`;
  }

  // Rotating 12-Ray Đông Sơn Sunburst Mandala Watermark
  function buildDongSonBackdrop(strokeCol = '#fde047') {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = (i * 30 * Math.PI) / 180;
      const aL = ((i * 30 - 9) * Math.PI) / 180;
      const aR = ((i * 30 + 9) * Math.PI) / 180;
      const x1 = 220 + Math.cos(aL) * 44;
      const y1 = 220 + Math.sin(aL) * 44;
      const xt = 220 + Math.cos(a) * 102;
      const yt = 220 + Math.sin(a) * 102;
      const x2 = 220 + Math.cos(aR) * 44;
      const y2 = 220 + Math.sin(aR) * 44;
      rays += `<polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${xt.toFixed(1)},${yt.toFixed(1)} ${x2.toFixed(1)},${y2.toFixed(1)}" fill="${strokeCol}" opacity="0.45"/>`;
    }
    let teeth = '';
    for (let i = 0; i < 48; i++) {
      const a = (i * 7.5 * Math.PI) / 180;
      const x1 = 220 + Math.cos(a) * 144;
      const y1 = 220 + Math.sin(a) * 144;
      const x2 = 220 + Math.cos(a) * 158;
      const y2 = 220 + Math.sin(a) * 158;
      teeth += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${strokeCol}" stroke-width="1.2"/>`;
    }
    let outerMotifs = '';
    for (let i = 0; i < 16; i++) {
      const a = (i * 22.5 * Math.PI) / 180;
      const cx = 220 + Math.cos(a) * 184;
      const cy = 220 + Math.sin(a) * 184;
      outerMotifs += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="4.5" fill="none" stroke="${strokeCol}" stroke-width="1.1"/>` +
        `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="1.4" fill="${strokeCol}"/>`;
    }
    return `<svg class="cfx-dongson-svg" viewBox="0 0 440 440" fill="none" aria-hidden="true">
      <circle cx="220" cy="220" r="42" stroke="${strokeCol}" stroke-width="1.6"/>
      <circle cx="220" cy="220" r="18" fill="${strokeCol}" opacity="0.35"/>
      ${rays}
      <circle cx="220" cy="220" r="112" stroke="${strokeCol}" stroke-width="1.4" stroke-dasharray="4 4"/>
      <circle cx="220" cy="220" r="142" stroke="${strokeCol}" stroke-width="1.4"/>
      ${teeth}
      <circle cx="220" cy="220" r="162" stroke="${strokeCol}" stroke-width="1.5"/>
      ${outerMotifs}
      <circle cx="220" cy="220" r="204" stroke="${strokeCol}" stroke-width="1.2" stroke-dasharray="6 6"/>
    </svg>`;
  }

  // Asymmetric Top Corner Blossom Branches (with swaying Lì Xì or Hội An Lantern)
  function buildCornerBranch(side = 'left', blossomA = '#fde047', blossomB = '#fbbf24', isHoiAn = false) {
    const flip = side === 'right' ? 'transform="scale(-1,1) translate(-245,0)"' : '';
    const flowers = [
      [22, 12, 5.4], [46, 18, 4.8], [62, 11, 4.2], [86, 14, 5.0],
      [108, 22, 4.5], [134, 15, 4.6], [160, 21, 3.8], [188, 13, 3.6],
      [38, 30, 4.3], [76, 28, 3.8], [120, 30, 3.6], [212, 11, 3.0]
    ].map(([cx, cy, r], i) => {
      const col = i % 2 === 0 ? blossomA : blossomB;
      const tw = i % 3 === 0 ? 'cfx-twinkle-a' : 'cfx-twinkle-b';
      return `<g class="${tw}">
        <circle cx="${cx}" cy="${(cy - r * 0.55).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${col}"/>
        <circle cx="${(cx + r * 0.52).toFixed(1)}" cy="${(cy - r * 0.12).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${col}"/>
        <circle cx="${(cx + r * 0.34).toFixed(1)}" cy="${(cy + r * 0.48).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${col}"/>
        <circle cx="${(cx - r * 0.34).toFixed(1)}" cy="${(cy + r * 0.48).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${col}"/>
        <circle cx="${(cx - r * 0.52).toFixed(1)}" cy="${(cy - r * 0.12).toFixed(1)}" r="${(r * 0.52).toFixed(1)}" fill="${col}"/>
        <circle cx="${cx}" cy="${cy}" r="${(r * 0.3).toFixed(1)}" fill="#dc2626"/>
      </g>`;
    }).join('');

    const hanging = isHoiAn
      ? `<g class="cfx-lantern-a">
          <line x1="74" y1="20" x2="74" y2="28" stroke="#fde047" stroke-width="1"/>
          <ellipse cx="74" cy="36" rx="7.5" ry="6.5" fill="#dc2626"/>
          <ellipse cx="74" cy="36" rx="3.4" ry="5.8" fill="#fbbf24" opacity="0.88"/>
          <line x1="74" y1="42.5" x2="74" y2="51" stroke="#fde047" stroke-width="1.3"/>
        </g>`
      : `<g class="cfx-lantern-a">
          <line x1="68" y1="21" x2="68" y2="29" stroke="#fde047" stroke-width="1"/>
          <rect x="63.5" y="29" width="9" height="12.5" rx="1.5" fill="#dc2626" stroke="#fde047" stroke-width="0.9"/>
          <circle cx="68" cy="34.5" r="2" fill="#fde047"/>
          <line x1="68" y1="41.5" x2="68" y2="48" stroke="#ef4444" stroke-width="1.2"/>
        </g>`;

    return `<svg width="245" height="56" viewBox="0 0 245 56" fill="none" aria-hidden="true">
      <g ${flip}>
        <path d="M-4,4 C36,24 84,12 136,20 C168,24 196,12 224,10" stroke="#5c2810" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M36,16 C48,30 62,36 74,34" stroke="#5c2810" stroke-width="2" stroke-linecap="round"/>
        <path d="M112,18 C126,28 142,32 158,28" stroke="#5c2810" stroke-width="1.7" stroke-linecap="round"/>
        <ellipse cx="48" cy="14" rx="4.2" ry="1.8" transform="rotate(-24 48 14)" fill="#22c55e" opacity="0.88"/>
        <ellipse cx="136" cy="16" rx="4" ry="1.7" transform="rotate(20 136 16)" fill="#22c55e" opacity="0.88"/>
        ${hanging}
        ${flowers}
      </g>
    </svg>`;
  }

  // Clickable Braided Red Firecracker String (Tràng Pháo Đỏ 7 đôi quả)
  function buildFirecrackerString(poppedCount = 0) {
    const pairs = 7;
    let crackers = '';
    for (let i = 0; i < pairs; i++) {
      const y = 18 + i * 7.5;
      const idxFromBottom = pairs - 1 - i;
      const popped = idxFromBottom < poppedCount;
      const cls = popped ? 'cfx-cracker-popped' : '';
      crackers += `<g class="${cls}">
        <rect x="6" y="${y}" width="10" height="4.2" rx="1.2" transform="rotate(-24 11 ${y + 2})" fill="#dc2626" stroke="#fde047" stroke-width="0.6"/>
        <rect x="20" y="${y}" width="10" height="4.2" rx="1.2" transform="rotate(24 25 ${y + 2})" fill="#ef4444" stroke="#fde047" stroke-width="0.6"/>
      </g>`;
    }
    return `<svg width="36" height="82" viewBox="0 0 36 82" fill="none" aria-hidden="true">
      <polygon points="18,2 28,10 18,18 8,10" fill="#dc2626" stroke="#fde047" stroke-width="1.2"/>
      <circle cx="18" cy="10" r="2.6" fill="#fde047"/>
      <line x1="18" y1="18" x2="18" y2="73" stroke="#fde047" stroke-width="1.4" stroke-dasharray="2 1.5"/>
      ${crackers}
      <path d="M18,73 Q22,77 17,80" stroke="#fef08a" stroke-width="1.4" stroke-linecap="round"/>
      <circle cx="17" cy="80" r="2" fill="#f97316"/>
    </svg>`;
  }

  // Gilded Crimson Balustrade Bottom Bar (Lan Can Sơn Son Thếp Vàng)
  function buildBalustrade(isLightMode) {
    const baseFill = isLightMode ? '#991b1b' : '#4a0b10';
    const gold = isLightMode ? '#d97706' : '#fbbf24';
    let posts = '';
    for (let x = 28; x < 790; x += 38) {
      posts += `<rect x="${x}" y="8" width="2.2" height="14" fill="${gold}" opacity="0.55"/>` +
        `<circle cx="${x + 1.1}" cy="7.5" r="2" fill="${gold}" opacity="0.8"/>`;
    }
    return `<svg class="cfx-snowbank-svg cfx-balustrade-svg" viewBox="0 0 800 24" preserveAspectRatio="none" aria-hidden="true">
      <rect x="0" y="9" width="800" height="15" fill="${baseFill}" opacity="0.9"/>
      <line x1="0" y1="9" x2="800" y2="9" stroke="${gold}" stroke-width="1.6"/>
      <line x1="0" y1="13.5" x2="800" y2="13.5" stroke="${gold}" stroke-width="0.7" opacity="0.55"/>
      ${posts}
    </svg>`;
  }

  // Sleek auspicious rolling cloud & blossom ground (matches Noel snowbank height)
  function buildSnowbank(isLightMode, presetId = 'mai-vang') {
    const fillBack = isLightMode
      ? (presetId === 'dao-xuan' ? '#fecdd3' : presetId === 'hoi-an' ? '#a7f3d0' : '#fde68a')
      : (presetId === 'dao-xuan' ? '#4c1121' : presetId === 'hoi-an' ? '#0f362d' : '#4a1b10');
    const fillFront = isLightMode
      ? (presetId === 'dao-xuan' ? '#fff1f2' : '#fffbeb')
      : (presetId === 'dao-xuan' ? '#2c0b14' : presetId === 'hoi-an' ? '#1c110f' : '#2a1009');
    const rimGold = isLightMode ? 'rgba(217, 119, 6, 0.45)' : 'rgba(253, 224, 71, 0.5)';
    const dotColor = presetId === 'dao-xuan' ? '#fda4af' : '#fde047';

    return `<svg class="cfx-snowbank-svg" viewBox="0 0 800 28" preserveAspectRatio="none" aria-hidden="true">
      <path d="M0,18 Q65,6 135,14 T285,12 T445,15 T610,11 T735,14 T800,12 L800,28 L0,28 Z" fill="${fillBack}" opacity="0.65"/>
      <path d="M0,21 Q90,11 190,17 T400,16 T620,17 T800,15 L800,28 L0,28 Z" fill="${fillFront}"/>
      <path d="M0,21 Q90,11 190,17 T400,16 T620,17 T800,15" fill="none" stroke="${rimGold}" stroke-width="1.2"/>
      <circle cx="148" cy="22" r="1.4" fill="${dotColor}" opacity="0.75"/>
      <circle cx="295" cy="21" r="1.2" fill="${dotColor}" opacity="0.65"/>
      <circle cx="468" cy="22" r="1.5" fill="${dotColor}" opacity="0.8"/>
      <circle cx="642" cy="21" r="1.3" fill="${dotColor}" opacity="0.7"/>
    </svg>`;
  }

  root.TetSVGs = {
    toDataUri,
    parseSvgNode,
    setSvgContent,
    isLunarNewYearDate,
    DEV_FORTUNES,
    LIXI_3D,
    MAI_BUD,
    DAO_BLOSSOM,
    DAO_BUD,
    LANTERN_CELL,
    SILK_RIB,
    TET_GOLD_COIN,
    LION_HEAD,
    TEA_BANH_CHUNG,
    LIXI_PILE,
    getTreeTier,
    buildTetTree,
    buildRoofline,
    buildSnowbank,
    buildCornerFiligree,
    buildDongSonBackdrop,
    buildCornerBranch,
    buildFirecrackerString,
    buildBalustrade
  };
})();
