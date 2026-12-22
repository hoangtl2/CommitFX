(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const SVG_NS = 'http://www.w3.org/2000/svg';

  let activeCard = null;
  let activeSvg = null;

  function svgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      el.setAttribute(k, String(v));
    }
    return el;
  }

  function findActivityOverviewElements() {
    const svg =
      document.querySelector('svg.js-activity-overview-graph') ||
      document.querySelector('.js-activity-overview-graph-container svg');
    if (!svg) return null;
    const card =
      svg.closest('.activity-overview-box') ||
      svg.closest('.js-activity-overview-graph-container')?.parentElement ||
      svg.parentElement;
    return { svg, card };
  }

  function measureAxes(svg) {
    const primaryAxes = Array.from(svg.querySelectorAll('line.activity-overview-axis'));
    const allLines = Array.from(svg.querySelectorAll('line'));
    const seen = new Set();
    const axes = [];
    for (const line of [...primaryAxes, ...allLines]) {
      if (seen.has(line) || line.closest('.cfx-radar-injected')) continue;
      seen.add(line);
      axes.push(line);
    }
    let hLine = null;
    let vLine = null;

    for (const line of axes) {
      const x1 = Number(line.getAttribute('x1'));
      const y1 = Number(line.getAttribute('y1'));
      const x2 = Number(line.getAttribute('x2'));
      const y2 = Number(line.getAttribute('y2'));
      if ([x1, y1, x2, y2].some(Number.isNaN)) continue;
      const dx = Math.abs(x2 - x1);
      const dy = Math.abs(y2 - y1);
      if (dx > 30 && dy < 2 && !hLine) hLine = { el: line, x1, y1, x2, y2 };
      if (dy > 30 && dx < 2 && !vLine) vLine = { el: line, x1, y1, x2, y2 };
    }

    if (!hLine || !vLine) return null;

    const cx = (hLine.x1 + hLine.x2) / 2;
    const cy = (vLine.y1 + vLine.y2) / 2;
    const rx = Math.abs(hLine.x2 - hLine.x1) / 2;
    const ry = Math.abs(vLine.y2 - vLine.y1) / 2;
    const radius = Math.min(rx, ry);
    const parentGroup = hLine.el.parentNode;

    return { cx, cy, radius, parentGroup };
  }

  function extractActivePoints(parentGroup, cx, cy, radius) {
    const pts = [];
    const nodes = parentGroup.querySelectorAll('.activity-overview-point, ellipse, circle');
    nodes.forEach((node) => {
      if (node.closest('.cfx-radar-injected')) return;
      const rawX = node.getAttribute('cx');
      const rawY = node.getAttribute('cy');
      if (rawX === null || rawY === null || rawX.trim() === '' || rawY.trim() === '') return;
      const px = Number(rawX);
      const py = Number(rawY);
      if (Number.isNaN(px) || Number.isNaN(py)) return;
      const onAxis = Math.abs(px - cx) <= 3.5 || Math.abs(py - cy) <= 3.5;
      if (!onAxis) return;
      const dist = Math.hypot(px - cx, py - cy);
      if (dist > 6 && dist <= radius + 4) {
        const dup = pts.some((p) => Math.hypot(p.x - px, p.y - py) < 4);
        if (!dup) pts.push({ x: px, y: py, dist });
      }
    });
    return pts;
  }

  function clearCardVars(card) {
    const vars = [
      '--cfx-radar-primary',
      '--cfx-radar-bright',
      '--cfx-radar-accent',
      '--cfx-radar-ring',
      '--cfx-radar-axis',
      '--cfx-radar-card-bg',
      '--cfx-radar-card-aurora'
    ];
    for (const v of vars) card.style.removeProperty(v);
  }

  function teardown() {
    if (activeSvg) {
      activeSvg.querySelectorAll('.cfx-radar-injected').forEach((n) => n.remove());
      activeSvg.classList.remove('cfx-radar-svg');
      activeSvg = null;
    }
    if (activeCard) {
      activeCard.querySelectorAll('.cfx-radar-card-aurora, .cfx-radar-filigree').forEach((n) => n.remove());
      activeCard.classList.remove('cfx-radar-card', 'cfx-theme-tet', 'cfx-theme-reef', 'cfx-theme-city', 'cfx-paused', 'cfx-light');
      clearCardVars(activeCard);
      activeCard = null;
    }
  }

  function mountOrUpdate(settings, preset, isLightMode) {
    if (!settings.enabled || !settings.showRadarFX || !preset) {
      teardown();
      return;
    }

    const found = findActivityOverviewElements();
    if (!found) {
      teardown();
      return;
    }

    const { svg, card } = found;
    const geom = measureAxes(svg);
    if (!geom || !geom.parentGroup || geom.radius < 20) {
      return;
    }

    if ((activeSvg && activeSvg !== svg) || (activeCard && activeCard !== card)) {
      teardown();
    }

    activeSvg = svg;
    activeCard = card;

    const isTet = settings.theme === 'tet';
    const isReef = settings.theme === 'reef';
    const isCity = settings.theme === 'tokyo-rain';
    const palette = isLightMode ? preset.light : preset.dark;
    const rTok = palette.radar;
    if (!rTok) return;

    // Apply card styling & aurora wash
    card.classList.add('cfx-radar-card');
    card.classList.toggle('cfx-theme-tet', isTet);
    card.classList.toggle('cfx-theme-reef', isReef);
    card.classList.toggle('cfx-theme-city', isCity);
    card.classList.toggle('cfx-paused', Boolean(settings.paused));
    card.classList.toggle('cfx-light', Boolean(isLightMode));
    card.style.setProperty('--cfx-radar-primary', rTok.primary);
    card.style.setProperty('--cfx-radar-bright', rTok.bright);
    card.style.setProperty('--cfx-radar-accent', rTok.accent);
    card.style.setProperty('--cfx-radar-ring', rTok.ring);
    card.style.setProperty('--cfx-radar-axis', rTok.axis);
    card.style.setProperty('--cfx-radar-card-bg', rTok.cardBg);
    card.style.setProperty('--cfx-radar-card-aurora', rTok.cardAurora);

    let cardAurora = card.querySelector('.cfx-radar-card-aurora');
    if (settings.showAurora) {
      if (!cardAurora) {
        cardAurora = document.createElement('div');
        cardAurora.className = 'cfx-radar-card-aurora';
        cardAurora.setAttribute('aria-hidden', 'true');
        card.prepend(cardAurora);
      }
    } else if (cardAurora) {
      cardAurora.remove();
    }

    // Card Corner Chrome: Chữ Vạn Filigree (Tet) | Porthole Rivets (Reef)
    card.querySelectorAll('.cfx-radar-filigree').forEach((n) => n.remove());
    if (isTet && settings.showLights && root.TetSVGs && root.TetSVGs.buildCornerFiligree) {
      const filSvg = root.TetSVGs.buildCornerFiligree(palette.goldBorder || 'rgba(253, 224, 71, 0.5)');
      for (const pos of ['tl', 'tr', 'bl', 'br']) {
        const corner = document.createElement('div');
        corner.className = `cfx-tet-filigree cfx-tet-filigree-${pos} cfx-radar-filigree`;
        corner.setAttribute('aria-hidden', 'true');
        root.TetSVGs.setSvgContent(corner, filSvg);
        card.prepend(corner);
      }
    } else if (isReef && settings.showLights && root.ReefSVGs && root.ReefSVGs.buildPortholeCorner) {
      const rivetSvg = root.ReefSVGs.buildPortholeCorner(rTok.ring || 'rgba(153, 246, 228, 0.5)');
      for (const pos of ['tl', 'tr', 'bl', 'br']) {
        const corner = document.createElement('div');
        corner.className = `cfx-reef-corner cfx-reef-corner-${pos} cfx-radar-filigree`;
        corner.setAttribute('aria-hidden', 'true');
        root.ReefSVGs.setSvgContent(corner, rivetSvg);
        card.prepend(corner);
      }
    } else if (isCity && settings.showLights && root.CitySVGs && root.CitySVGs.buildSteelBracket) {
      const brkSvg = root.CitySVGs.buildSteelBracket(rTok.axis || 'rgba(245, 176, 65, 0.56)');
      for (const pos of ['tl', 'tr', 'bl', 'br']) {
        const corner = document.createElement('div');
        corner.className = `cfx-city-corner cfx-city-corner-${pos} cfx-radar-filigree`;
        corner.setAttribute('aria-hidden', 'true');
        root.CitySVGs.setSvgContent(corner, brkSvg);
        card.prepend(corner);
      }
    }

    const reefVariant = isReef ? (preset.radarVariant || 'sonar') : '';
    const cityVariant = isCity ? (preset.radarVariant || 'tower') : '';

    svg.classList.add('cfx-radar-svg');

    // Re-build clean SVG layers inside GitHub's exact axis group
    svg.querySelectorAll('.cfx-radar-injected').forEach((n) => n.remove());

    const { cx, cy, radius: R, parentGroup } = geom;
    const activePoints = extractActivePoints(parentGroup, cx, cy, R);

    // 1. SVG <defs> (glow filter + conic aurora sweep gradient + radiant data fill)
    const defs = svgEl('defs', { class: 'cfx-radar-injected' });

    const glowFilter = svgEl('filter', {
      id: 'cfxRadarGlow',
      x: '-45%',
      y: '-45%',
      width: '190%',
      height: '190%'
    });
    glowFilter.appendChild(svgEl('feGaussianBlur', { stdDeviation: isLightMode ? '1.8' : '3', result: 'blur' }));
    const merge = svgEl('feMerge');
    merge.appendChild(svgEl('feMergeNode', { in: 'blur' }));
    merge.appendChild(svgEl('feMergeNode', { in: 'SourceGraphic' }));
    glowFilter.appendChild(merge);
    defs.appendChild(glowFilter);

    const sweepGrad = svgEl('linearGradient', {
      id: 'cfxRadarSweepGrad',
      x1: '0%',
      y1: '0%',
      x2: '100%',
      y2: '100%'
    });
    if (isTet) {
      sweepGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#fef9c3', 'stop-opacity': isLightMode ? '0.42' : '0.58' }));
      sweepGrad.appendChild(svgEl('stop', { offset: '36%', 'stop-color': rTok.bright, 'stop-opacity': isLightMode ? '0.24' : '0.36' }));
      sweepGrad.appendChild(svgEl('stop', { offset: '72%', 'stop-color': rTok.accent, 'stop-opacity': isLightMode ? '0.1' : '0.18' }));
      sweepGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': rTok.primary, 'stop-opacity': '0' }));
    } else {
      sweepGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': rTok.bright, 'stop-opacity': isLightMode ? '0.28' : '0.42' }));
      sweepGrad.appendChild(svgEl('stop', { offset: '45%', 'stop-color': rTok.primary, 'stop-opacity': isLightMode ? '0.12' : '0.18' }));
      sweepGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': rTok.primary, 'stop-opacity': '0' }));
    }
    defs.appendChild(sweepGrad);

    const polyGrad = svgEl('radialGradient', {
      id: 'cfxRadarPolyGrad',
      cx: '50%',
      cy: '50%',
      r: '68%'
    });
    polyGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': rTok.bright, 'stop-opacity': isLightMode ? '0.32' : '0.48' }));
    polyGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': rTok.primary, 'stop-opacity': isLightMode ? '0.14' : '0.22' }));
    defs.appendChild(polyGrad);

    const hubGrad = svgEl('radialGradient', {
      id: 'cfxRadarHubGrad',
      cx: '50%',
      cy: '50%',
      r: '50%'
    });
    hubGrad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': rTok.primary, 'stop-opacity': isLightMode ? '0.12' : '0.2' }));
    hubGrad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': rTok.primary, 'stop-opacity': '0' }));
    defs.appendChild(hubGrad);

    svg.prepend(defs);

    // 2. Back Layer (polar rings, compass ticks, sonar ping, 2-layer aurora sweep)
    const backGroup = svgEl('g', {
      class: 'cfx-radar-back cfx-radar-injected',
      'pointer-events': 'none'
    });

    // Ambient center glow disc
    backGroup.appendChild(svgEl('circle', {
      cx,
      cy,
      r: (R * 0.92).toFixed(1),
      fill: 'url(#cfxRadarHubGrad)'
    }));

    // 3 Concentric contour rings: Tower (Octagon) | Crosswalk (HUD Square) | Kumiko (Hex Lattice) | Polar
    if (isCity && cityVariant === 'crosswalk') {
      [0.42, 0.72, 1.0].forEach((frac, idx) => {
        const half = R * frac;
        backGroup.appendChild(svgEl('rect', {
          x: (cx - half).toFixed(1),
          y: (cy - half).toFixed(1),
          width: (half * 2).toFixed(1),
          height: (half * 2).toFixed(1),
          rx: idx === 2 ? '10' : '5',
          fill: 'none',
          stroke: idx === 2 ? rTok.axis : rTok.ring,
          'stroke-width': idx === 2 ? '1.35' : '0.9'
        }));
      });
      // Subtle diagonal zebra crosswalk stripes in background
      for (let z = -3; z <= 3; z++) {
        backGroup.appendChild(svgEl('line', {
          x1: (cx + z * 11 - 16).toFixed(1),
          y1: (cy + R * 0.42).toFixed(1),
          x2: (cx + z * 11 + 16).toFixed(1),
          y2: (cy - R * 0.42).toFixed(1),
          stroke: rTok.ring,
          'stroke-width': '2.4',
          opacity: '0.26'
        }));
      }
    } else if (isCity && cityVariant === 'kumiko') {
      // Hexagonal wooden lattice inspired by traditional Kumiko joinery
      [0.4, 0.7, 1.0].forEach((frac, idx) => {
        const hexPts = [];
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          hexPts.push(`${(cx + Math.cos(a) * R * frac).toFixed(1)},${(cy + Math.sin(a) * R * frac).toFixed(1)}`);
        }
        backGroup.appendChild(svgEl('polygon', {
          points: hexPts.join(' '),
          fill: 'none',
          stroke: idx === 2 ? rTok.axis : rTok.ring,
          'stroke-width': idx === 2 ? '1.4' : '1'
        }));
      });
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        backGroup.appendChild(svgEl('line', {
          x1: (cx - Math.cos(a) * R).toFixed(1),
          y1: (cy - Math.sin(a) * R).toFixed(1),
          x2: (cx + Math.cos(a) * R).toFixed(1),
          y2: (cy + Math.sin(a) * R).toFixed(1),
          stroke: rTok.ring,
          'stroke-width': '0.8',
          opacity: '0.68'
        }));
      }
    } else if (isCity) {
      [0.4, 0.7, 1.0].forEach((frac, idx) => {
        const octPts = [];
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          octPts.push(`${(cx + Math.cos(a) * R * frac).toFixed(1)},${(cy + Math.sin(a) * R * frac).toFixed(1)}`);
        }
        backGroup.appendChild(svgEl('polygon', {
          points: octPts.join(' '),
          fill: 'none',
          stroke: rTok.ring,
          'stroke-width': idx === 2 ? '1.35' : '0.95'
        }));
      });
    } else if (isReef && reefVariant === 'atoll') {
      // Atoll Reef Compass: organic scalloped contour loops
      [0.38, 0.7, 1.0].forEach((frac, idx) => {
        const pts = [];
        const steps = 48;
        for (let i = 0; i < steps; i++) {
          const a = (i * Math.PI * 2) / steps;
          const wave = Math.sin(a * (idx === 1 ? 6 : 8)) * (idx === 2 ? 2.6 : 1.8);
          const rr = R * frac + wave;
          pts.push(`${(cx + Math.cos(a) * rr).toFixed(1)},${(cy + Math.sin(a) * rr).toFixed(1)}`);
        }
        backGroup.appendChild(svgEl('polygon', {
          points: pts.join(' '),
          fill: 'none',
          stroke: idx === 2 ? rTok.axis : rTok.ring,
          'stroke-width': idx === 2 ? '1.25' : '0.95'
        }));
      });
    } else if (isReef && reefVariant === 'nautilus') {
      // Golden Nautilus Scope: outer kelp frame rings + Fibonacci logarithmic spiral
      [0.36, 0.72, 1.0].forEach((frac, idx) => {
        const attrs = {
          cx, cy, r: (R * frac).toFixed(1),
          fill: 'none',
          stroke: idx === 2 ? rTok.axis : rTok.ring,
          'stroke-width': idx === 2 ? '1.3' : '0.9'
        };
        if (idx === 1) attrs['stroke-dasharray'] = '2 4';
        backGroup.appendChild(svgEl('circle', attrs));
      });
      const spiralPts = [];
      for (let t = 0; t <= 120; t++) {
        const ang = t * 0.14;
        const rr = (R * 0.94) * Math.exp(-0.022 * (120 - t));
        spiralPts.push(`${(cx + Math.cos(ang) * rr).toFixed(1)},${(cy + Math.sin(ang) * rr).toFixed(1)}`);
      }
      backGroup.appendChild(svgEl('polyline', {
        points: spiralPts.join(' '),
        fill: 'none',
        stroke: rTok.bright,
        'stroke-width': '1.05',
        opacity: isLightMode ? '0.52' : '0.44'
      }));
    } else {
      backGroup.appendChild(svgEl('circle', {
        cx, cy, r: (R * 0.34).toFixed(1),
        fill: 'none', stroke: rTok.ring, 'stroke-width': '1', 'stroke-dasharray': '2 3.5'
      }));
      backGroup.appendChild(svgEl('circle', {
        cx, cy, r: (R * 0.67).toFixed(1),
        fill: 'none', stroke: rTok.ring, 'stroke-width': '1', 'stroke-dasharray': '3 4'
      }));
      backGroup.appendChild(svgEl('circle', {
        cx, cy, r: R.toFixed(1),
        fill: 'none', stroke: rTok.ring, 'stroke-width': '1.1'
      }));
    }

    // Subtle 45-degree diagonal crosshairs
    const diag = R * 0.7071;
    backGroup.appendChild(svgEl('line', {
      x1: (cx - diag).toFixed(1), y1: (cy - diag).toFixed(1),
      x2: (cx + diag).toFixed(1), y2: (cy + diag).toFixed(1),
      stroke: rTok.ring, 'stroke-width': '0.85', 'stroke-dasharray': '2 5', opacity: '0.65'
    }));
    backGroup.appendChild(svgEl('line', {
      x1: (cx + diag).toFixed(1), y1: (cy - diag).toFixed(1),
      x2: (cx - diag).toFixed(1), y2: (cy + diag).toFixed(1),
      stroke: rTok.ring, 'stroke-width': '0.85', 'stroke-dasharray': '2 5', opacity: '0.65'
    }));

    // Outer ring ornament: Ngọc Lũ Đông Sơn 36-tooth sawtooth + tangent circles + 8 rotating Chim Lạc birds in Tet mode
    if (isTet) {
      backGroup.appendChild(svgEl('circle', {
        cx, cy, r: (R - 5.2).toFixed(1),
        fill: 'none', stroke: rTok.ring, 'stroke-width': '1'
      }));
      for (let i = 0; i < 36; i++) {
        const a1 = (i * 10 * Math.PI) / 180;
        const aMid = ((i * 10 + 5) * Math.PI) / 180;
        const a2 = ((i * 10 + 10) * Math.PI) / 180;
        const pts = [
          `${(cx + Math.cos(a1) * (R - 5.2)).toFixed(1)},${(cy + Math.sin(a1) * (R - 5.2)).toFixed(1)}`,
          `${(cx + Math.cos(aMid) * (R + 1.8)).toFixed(1)},${(cy + Math.sin(aMid) * (R + 1.8)).toFixed(1)}`,
          `${(cx + Math.cos(a2) * (R - 5.2)).toFixed(1)},${(cy + Math.sin(a2) * (R - 5.2)).toFixed(1)}`
        ].join(' ');
        backGroup.appendChild(svgEl('polyline', {
          points: pts,
          fill: 'none',
          stroke: rTok.ring,
          'stroke-width': '1'
        }));
      }
      // Concentric tangent Đông Sơn circle motifs along outer rim
      for (let i = 0; i < 12; i++) {
        if (i % 3 === 0) continue; // keep main axes crisp
        const a = (i * 30 * Math.PI) / 180;
        const ox = cx + Math.cos(a) * (R - 10.5);
        const oy = cy + Math.sin(a) * (R - 10.5);
        backGroup.appendChild(svgEl('circle', {
          cx: ox.toFixed(1), cy: oy.toFixed(1), r: '2.5',
          fill: 'none', stroke: rTok.ring, 'stroke-width': '0.85'
        }));
        backGroup.appendChild(svgEl('circle', {
          cx: ox.toFixed(1), cy: oy.toFixed(1), r: '0.85',
          fill: rTok.bright, opacity: '0.72'
        }));
      }
      backGroup.appendChild(svgEl('circle', {
        cx, cy, r: (R + 2.2).toFixed(1),
        fill: 'none', stroke: rTok.axis, 'stroke-width': '1.2', opacity: '0.78'
      }));

      // Counter-rotating ring of 8 stylized Đông Sơn Chim Lạc (Sacred Birds)
      const lacRing = svgEl('g', { class: 'cfx-radar-lac-ring' });
      lacRing.style.transformOrigin = `${cx}px ${cy}px`;
      const birdR = R * 0.67;
      for (let i = 0; i < 8; i++) {
        const deg = i * 45 + 22.5;
        const rad = (deg * Math.PI) / 180;
        const bx = cx + Math.cos(rad) * birdR;
        const by = cy + Math.sin(rad) * birdR;
        const birdG = svgEl('g', {
          transform: `translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(deg + 90).toFixed(1)})`
        });
        // Stylized flying Chim Lạc (elongated beak + swept wings + tail crest)
        birdG.appendChild(svgEl('path', {
          d: 'M -6,0 L -2,-1.2 L 1,-4.2 L 2.2,-1.1 L 6.5,0 L 2.2,1.1 L 0.5,3.2 L -1.5,1.1 Z',
          fill: rTok.bright,
          opacity: isLightMode ? '0.42' : '0.48'
        }));
        lacRing.appendChild(birdG);
      }
      backGroup.appendChild(lacRing);
    } else if (isReef) {
      if (reefVariant === 'atoll') {
        // 16-point lagoon compass rose + drifting current arc ring
        for (let i = 0; i < 16; i++) {
          const rad = (i * 22.5 * Math.PI) / 180;
          const isMajor = i % 4 === 0;
          const rIn = R * (isMajor ? 0.8 : 0.9);
          backGroup.appendChild(svgEl('line', {
            x1: (cx + Math.cos(rad) * rIn).toFixed(1),
            y1: (cy + Math.sin(rad) * rIn).toFixed(1),
            x2: (cx + Math.cos(rad) * (R + 2)).toFixed(1),
            y2: (cy + Math.sin(rad) * (R + 2)).toFixed(1),
            stroke: isMajor ? rTok.bright : rTok.ring,
            'stroke-width': isMajor ? '1.2' : '0.85'
          }));
        }
        const currentRing = svgEl('g', { class: 'cfx-radar-counter-ring' });
        currentRing.style.transformOrigin = `${cx}px ${cy}px`;
        for (let i = 0; i < 3; i++) {
          const start = i * 120;
          const a1 = (start * Math.PI) / 180;
          const a2 = ((start + 62) * Math.PI) / 180;
          const rr = R * 0.56;
          currentRing.appendChild(svgEl('path', {
            d: `M ${(cx + Math.cos(a1) * rr).toFixed(1)} ${(cy + Math.sin(a1) * rr).toFixed(1)} A ${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${(cx + Math.cos(a2) * rr).toFixed(1)} ${(cy + Math.sin(a2) * rr).toFixed(1)}`,
            fill: 'none',
            stroke: rTok.accent,
            'stroke-width': '1.25',
            'stroke-linecap': 'round',
            opacity: '0.62'
          }));
        }
        backGroup.appendChild(currentRing);
      } else if (reefVariant === 'nautilus') {
        // Counter-rotating ring of 12 luminous kelp spore beads
        const sporeRing = svgEl('g', { class: 'cfx-radar-counter-ring' });
        sporeRing.style.transformOrigin = `${cx}px ${cy}px`;
        for (let i = 0; i < 12; i++) {
          const a = (i * 30 * Math.PI) / 180;
          sporeRing.appendChild(svgEl('circle', {
            cx: (cx + Math.cos(a) * (R * 0.72)).toFixed(1),
            cy: (cy + Math.sin(a) * (R * 0.72)).toFixed(1),
            r: i % 3 === 0 ? '2.4' : '1.4',
            fill: i % 3 === 0 ? rTok.bright : rTok.accent,
            opacity: '0.78'
          }));
        }
        backGroup.appendChild(sporeRing);
      } else {
        // Submarine CRT Sonar: crisp bearing ticks + pushed-out N/E/S/W + ghost pings
        for (let deg = 0; deg < 360; deg += 30) {
          if (deg % 90 === 0) continue;
          const rad = (deg * Math.PI) / 180;
          backGroup.appendChild(svgEl('line', {
            x1: (cx + Math.cos(rad) * (R - 4)).toFixed(1),
            y1: (cy + Math.sin(rad) * (R - 4)).toFixed(1),
            x2: (cx + Math.cos(rad) * R).toFixed(1),
            y2: (cy + Math.sin(rad) * R).toFixed(1),
            stroke: rTok.ring,
            'stroke-width': '1',
            opacity: '0.85'
          }));
        }
        [[0.48, 0.42], [2.2, 0.62], [4.1, 0.55]].forEach(([ang, rf]) => {
          backGroup.appendChild(svgEl('circle', {
            cx: (cx + Math.cos(ang) * R * rf).toFixed(1),
            cy: (cy + Math.sin(ang) * R * rf).toFixed(1),
            r: '1.7',
            fill: rTok.bright,
            opacity: '0.52'
          }));
        });
        const cardinals = [
          ['N', cx, cy - R - 14.5],
          ['E', cx + R + 15.5, cy],
          ['S', cx, cy + R + 15.5],
          ['W', cx - R - 15.5, cy]
        ];
        for (const [label, lx, ly] of cardinals) {
          const txt = svgEl('text', {
            x: lx.toFixed(1),
            y: ly.toFixed(1),
            fill: rTok.axis,
            'font-size': '8.5',
            'font-family': 'ui-monospace, SFMono-Regular, Menlo, monospace',
            'font-weight': '600',
            'text-anchor': 'middle',
            'dominant-baseline': 'central'
          });
          txt.textContent = label;
          backGroup.appendChild(txt);
        }
      }
    } else if (isCity) {
      if (cityVariant === 'crosswalk') {
        // Dual counter-sweeping laser brackets
        const bracketRing = svgEl('g', { class: 'cfx-radar-counter-ring' });
        bracketRing.style.transformOrigin = `${cx}px ${cy}px`;
        for (const deg of [45, 225]) {
          const a1 = ((deg - 16) * Math.PI) / 180;
          const a2 = ((deg + 16) * Math.PI) / 180;
          const rr = R * 0.84;
          bracketRing.appendChild(svgEl('path', {
            d: `M ${(cx + Math.cos(a1) * rr).toFixed(1)} ${(cy + Math.sin(a1) * rr).toFixed(1)} A ${rr.toFixed(1)} ${rr.toFixed(1)} 0 0 1 ${(cx + Math.cos(a2) * rr).toFixed(1)} ${(cy + Math.sin(a2) * rr).toFixed(1)}`,
            fill: 'none',
            stroke: rTok.bright,
            'stroke-width': '1.8',
            'stroke-linecap': 'round'
          }));
        }
        backGroup.appendChild(bracketRing);
      } else if (cityVariant === 'kumiko') {
        // Warm corner lantern dots on hexagonal vertices
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          backGroup.appendChild(svgEl('circle', {
            cx: (cx + Math.cos(a) * R).toFixed(1),
            cy: (cy + Math.sin(a) * R).toFixed(1),
            r: '2.8',
            fill: i % 2 === 0 ? rTok.primary : rTok.accent,
            opacity: '0.82'
          }));
        }
      } else {
        // Shibuya Tower: perimeter equalizer ticks + corner markers
        for (let i = 0; i < 24; i++) {
          const a = (i * 15 * Math.PI) / 180;
          const barLen = 2.5 + ((i * 7) % 5) * 1.4;
          backGroup.appendChild(svgEl('line', {
            x1: (cx + Math.cos(a) * (R - barLen)).toFixed(1),
            y1: (cy + Math.sin(a) * (R - barLen)).toFixed(1),
            x2: (cx + Math.cos(a) * (R + 1.5)).toFixed(1),
            y2: (cy + Math.sin(a) * (R + 1.5)).toFixed(1),
            stroke: i % 3 === 0 ? rTok.bright : rTok.primary,
            'stroke-width': '1.3',
            opacity: '0.72'
          }));
        }
      }
    } else {
      for (let deg = 0; deg < 360; deg += 15) {
        if (deg % 90 === 0) continue; // skip main axes
        const rad = (deg * Math.PI) / 180;
        const isMajor = deg % 45 === 0;
        const innerR = R - (isMajor ? 5 : 2.6);
        backGroup.appendChild(svgEl('line', {
          x1: (cx + Math.cos(rad) * innerR).toFixed(1),
          y1: (cy + Math.sin(rad) * innerR).toFixed(1),
          x2: (cx + Math.cos(rad) * R).toFixed(1),
          y2: (cy + Math.sin(rad) * R).toFixed(1),
          stroke: isMajor ? rTok.axis : rTok.ring,
          'stroke-width': isMajor ? '1.15' : '0.85',
          'stroke-linecap': 'round',
          opacity: isMajor ? '0.75' : '0.6'
        }));
      }
    }

    // Expanding sonar ping ring from center
    const pingRing = svgEl('circle', {
      cx, cy, r: (R * 0.96).toFixed(1),
      fill: 'none',
      stroke: rTok.bright,
      'stroke-width': '1.2',
      class: 'cfx-radar-ping'
    });
    pingRing.style.transformOrigin = `${cx}px ${cy}px`;
    backGroup.appendChild(pingRing);

    // 2-Layer Sweeping Radar Beam (75-deg imperial gold-crimson comet fan in Tet / 68-deg aurora fan in Noel)
    const sweepGroup = svgEl('g', { class: 'cfx-radar-sweep' });
    sweepGroup.style.transformOrigin = `${cx}px ${cy}px`;

    const sweepAngle = ((isTet ? 76 : 68) * Math.PI) / 180;
    const endX = cx - Math.sin(sweepAngle) * R;
    const endY = cy - Math.cos(sweepAngle) * R;
    const wedgePath = `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${endX.toFixed(1)} ${endY.toFixed(1)} A ${R.toFixed(1)} ${R.toFixed(1)} 0 0 1 ${cx.toFixed(1)} ${(cy - R).toFixed(1)} Z`;

    sweepGroup.appendChild(svgEl('path', {
      d: wedgePath,
      fill: 'url(#cfxRadarSweepGrad)'
    }));

    // Razor-sharp leading scanner ray
    sweepGroup.appendChild(svgEl('line', {
      x1: cx.toFixed(1),
      y1: cy.toFixed(1),
      x2: cx.toFixed(1),
      y2: (cy - R).toFixed(1),
      stroke: isTet ? '#fef08a' : rTok.bright,
      'stroke-width': isTet ? '1.85' : '1.5',
      'stroke-linecap': 'round',
      filter: 'url(#cfxRadarGlow)'
    }));

    // Bright comet tip beacon + trailing golden stardust wake in Tet mode
    sweepGroup.appendChild(svgEl('circle', {
      cx: cx.toFixed(1),
      cy: (cy - R).toFixed(1),
      r: isTet ? '2.8' : '2.2',
      fill: '#ffffff',
      filter: 'url(#cfxRadarGlow)'
    }));

    if (isTet) {
      const wakeSpots = [
        [0.14, 0.86, 1.5], [0.28, 0.72, 1.2], [0.42, 0.56, 1.3], [0.58, 0.84, 1.0]
      ];
      for (const [angFrac, rFrac, sr] of wakeSpots) {
        const wa = sweepAngle * angFrac;
        const wx = cx - Math.sin(wa) * (R * rFrac);
        const wy = cy - Math.cos(wa) * (R * rFrac);
        sweepGroup.appendChild(svgEl('circle', {
          cx: wx.toFixed(1),
          cy: wy.toFixed(1),
          r: String(sr),
          fill: '#fef9c3',
          opacity: '0.82'
        }));
      }
    }

    backGroup.appendChild(sweepGroup);
    parentGroup.prepend(backGroup);

    // 3. Front Layer (traveling energy pulses + star vertex beacons + crystalline center hub)
    const frontGroup = svgEl('g', {
      class: 'cfx-radar-front cfx-radar-injected',
      'pointer-events': 'none'
    });

    activePoints.forEach((pt, idx) => {
      const dx = pt.x - cx;
      const dy = pt.y - cy;

      // 2 staggered energy pulses traveling smoothly along each active axis
      for (let k = 0; k < 2; k++) {
        const pulse = svgEl('circle', {
          cx: cx.toFixed(1),
          cy: cy.toFixed(1),
          r: k === 0 ? '2.6' : '1.9',
          fill: k === 0 ? '#ffffff' : rTok.accent,
          filter: 'url(#cfxRadarGlow)',
          class: 'cfx-radar-pulse'
        });
        pulse.style.setProperty('--cfx-dx', `${dx.toFixed(1)}px`);
        pulse.style.setProperty('--cfx-dy', `${dy.toFixed(1)}px`);
        pulse.style.setProperty('--cfx-pulse-delay', `${(idx * 0.7 + k * 1.45).toFixed(2)}s`);
        frontGroup.appendChild(pulse);
      }

      // Layered beacon halo + crisp 4-point crystal star at vertex
      const halo = svgEl('circle', {
        cx: pt.x.toFixed(1),
        cy: pt.y.toFixed(1),
        r: pt.dist > R * 0.45 ? '8.5' : '6.5',
        fill: rTok.primary,
        opacity: '0.42',
        class: 'cfx-radar-node-halo'
      });
      halo.style.transformOrigin = `${pt.x}px ${pt.y}px`;
      frontGroup.appendChild(halo);

      if (isTet) {
        // 5-petal golden blossom beacon at active vertex
        const blossomG = svgEl('g', { filter: 'url(#cfxRadarGlow)' });
        const pr = pt.dist > R * 0.45 ? 2.3 : 1.85;
        const distP = pt.dist > R * 0.45 ? 2.8 : 2.2;
        for (let b = 0; b < 5; b++) {
          const ang = (b * Math.PI * 2) / 5 - Math.PI / 2;
          blossomG.appendChild(svgEl('circle', {
            cx: (pt.x + Math.cos(ang) * distP).toFixed(1),
            cy: (pt.y + Math.sin(ang) * distP).toFixed(1),
            r: pr.toFixed(1),
            fill: rTok.bright
          }));
        }
        blossomG.appendChild(svgEl('circle', {
          cx: pt.x.toFixed(1),
          cy: pt.y.toFixed(1),
          r: '1.5',
          fill: '#dc2626'
        }));
        frontGroup.appendChild(blossomG);
      } else if (isReef) {
        if (reefVariant === 'atoll') {
          const pts5 = [];
          for (let k = 0; k < 10; k++) {
            const rr = k % 2 === 0 ? 5.6 : 2.3;
            const ang = (k * Math.PI) / 5 - Math.PI / 2;
            pts5.push(`${(pt.x + Math.cos(ang) * rr).toFixed(1)},${(pt.y + Math.sin(ang) * rr).toFixed(1)}`);
          }
          frontGroup.appendChild(svgEl('polygon', {
            points: pts5.join(' '),
            fill: rTok.bright,
            stroke: '#ffffff',
            'stroke-width': '0.6',
            filter: 'url(#cfxRadarGlow)'
          }));
        } else if (reefVariant === 'nautilus') {
          frontGroup.appendChild(svgEl('circle', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            r: '4.9',
            fill: rTok.primary,
            stroke: rTok.bright,
            'stroke-width': '1.2',
            filter: 'url(#cfxRadarGlow)'
          }));
          frontGroup.appendChild(svgEl('path', {
            d: `M ${(pt.x - 2.2).toFixed(1)} ${pt.y.toFixed(1)} a 2.2 2.2 0 1 1 4.4 0 a 1.3 1.3 0 1 1 -2.6 0`,
            fill: 'none',
            stroke: '#fef9c3',
            'stroke-width': '0.95',
            'stroke-linecap': 'round'
          }));
        } else {
          frontGroup.appendChild(svgEl('circle', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            r: '5.1',
            fill: 'none',
            stroke: rTok.bright,
            'stroke-width': '1.15',
            opacity: '0.82',
            filter: 'url(#cfxRadarGlow)'
          }));
          frontGroup.appendChild(svgEl('circle', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            r: '2.4',
            fill: '#ffffff'
          }));
        }
      } else if (isCity) {
        if (cityVariant === 'crosswalk') {
          // Hollow reticle crosshair beacon
          frontGroup.appendChild(svgEl('circle', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            r: '5.5',
            fill: 'none',
            stroke: rTok.bright,
            'stroke-width': '1.6',
            filter: 'url(#cfxRadarGlow)'
          }));
          frontGroup.appendChild(svgEl('line', {
            x1: (pt.x - 7).toFixed(1), y1: pt.y.toFixed(1),
            x2: (pt.x + 7).toFixed(1), y2: pt.y.toFixed(1),
            stroke: rTok.primary, 'stroke-width': '0.9'
          }));
          frontGroup.appendChild(svgEl('line', {
            x1: pt.x.toFixed(1), y1: (pt.y - 7).toFixed(1),
            x2: pt.x.toFixed(1), y2: (pt.y + 7).toFixed(1),
            stroke: rTok.primary, 'stroke-width': '0.9'
          }));
        } else if (cityVariant === 'kumiko') {
          // Glowing oval paper-lantern beacon
          frontGroup.appendChild(svgEl('ellipse', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            rx: '4.2',
            ry: '5.4',
            fill: idx === 0 ? rTok.accent : rTok.primary,
            stroke: '#fef08a',
            'stroke-width': '0.9',
            filter: 'url(#cfxRadarGlow)'
          }));
          frontGroup.appendChild(svgEl('ellipse', {
            cx: pt.x.toFixed(1),
            cy: pt.y.toFixed(1),
            rx: '1.8',
            ry: '3',
            fill: '#fef9c3',
            opacity: '0.88'
          }));
        } else {
          // Sodium Tower diamond window beacon
          const ds = 5.4;
          frontGroup.appendChild(svgEl('polygon', {
            points: `${pt.x},${pt.y - ds} ${pt.x + ds},${pt.y} ${pt.x},${pt.y + ds} ${pt.x - ds},${pt.y}`,
            fill: isLightMode ? '#ffffff' : '#0b1015',
            stroke: idx === 0 ? rTok.accent : rTok.bright,
            'stroke-width': '2',
            filter: 'url(#cfxRadarGlow)'
          }));
          frontGroup.appendChild(svgEl('rect', {
            x: (pt.x - 1.6).toFixed(1),
            y: (pt.y - 1.6).toFixed(1),
            width: '3.2',
            height: '3.2',
            fill: rTok.primary
          }));
        }
      } else {
        const s = pt.dist > R * 0.45 ? 5.6 : 4.2;
        const inner = s * 0.34;
        const starPts = [
          `${pt.x},${pt.y - s}`,
          `${pt.x + inner},${pt.y - inner}`,
          `${pt.x + s},${pt.y}`,
          `${pt.x + inner},${pt.y + inner}`,
          `${pt.x},${pt.y + s}`,
          `${pt.x - inner},${pt.y + inner}`,
          `${pt.x - s},${pt.y}`,
          `${pt.x - inner},${pt.y - inner}`
        ].join(' ');

        frontGroup.appendChild(svgEl('polygon', {
          points: starPts,
          fill: '#ffffff',
          stroke: rTok.bright,
          'stroke-width': '0.7',
          filter: 'url(#cfxRadarGlow)'
        }));
      }
    });

    // Center hub: Rotating 12-ray Ngọc Lũ Sun Star + Peacock-Feather Motifs (Tet) vs Frost Core (Noel)
    const centerHub = svgEl('g', { class: 'cfx-radar-core' });
    centerHub.style.transformOrigin = `${cx}px ${cy}px`;
    if (isTet) {
      // Inner medallion ring
      centerHub.appendChild(svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: '13.5',
        fill: 'none',
        stroke: rTok.ring,
        'stroke-width': '0.9',
        'stroke-dasharray': '1.8 2.2'
      }));
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180;
        const aL = ((i * 30 - 10) * Math.PI) / 180;
        const aR = ((i * 30 + 10) * Math.PI) / 180;
        const rayPts = [
          `${(cx + Math.cos(aL) * 4.8).toFixed(1)},${(cy + Math.sin(aL) * 4.8).toFixed(1)}`,
          `${(cx + Math.cos(a) * 13.0).toFixed(1)},${(cy + Math.sin(a) * 13.0).toFixed(1)}`,
          `${(cx + Math.cos(aR) * 4.8).toFixed(1)},${(cy + Math.sin(aR) * 4.8).toFixed(1)}`
        ].join(' ');
        centerHub.appendChild(svgEl('polygon', {
          points: rayPts,
          fill: rTok.bright,
          opacity: '0.94'
        }));
        // Peacock-feather geometric dart between rays (họa tiết lông công Ngọc Lũ)
        const fAng = ((i * 30 + 15) * Math.PI) / 180;
        centerHub.appendChild(svgEl('line', {
          x1: (cx + Math.cos(fAng) * 6.5).toFixed(1),
          y1: (cy + Math.sin(fAng) * 6.5).toFixed(1),
          x2: (cx + Math.cos(fAng) * 10.6).toFixed(1),
          y2: (cy + Math.sin(fAng) * 10.6).toFixed(1),
          stroke: rTok.accent,
          'stroke-width': '0.95',
          'stroke-linecap': 'round',
          opacity: '0.88'
        }));
      }
      centerHub.appendChild(svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: '4.6',
        fill: '#dc2626',
        stroke: '#fef08a',
        'stroke-width': '1.15'
      }));
      centerHub.appendChild(svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: '1.7',
        fill: '#fef9c3'
      }));
    } else if (isReef) {
      if (reefVariant === 'atoll') {
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '7.5',
          fill: 'none', stroke: rTok.bright, 'stroke-width': '1.1'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '3.6',
          fill: '#fef9c3', stroke: rTok.primary, 'stroke-width': '1',
          filter: 'url(#cfxRadarGlow)'
        }));
      } else if (reefVariant === 'nautilus') {
        centerHub.appendChild(svgEl('polygon', {
          points: `${cx},${cy - 7} ${cx + 6},${cy - 3.5} ${cx + 6},${cy + 3.5} ${cx},${cy + 7} ${cx - 6},${cy + 3.5} ${cx - 6},${cy - 3.5}`,
          fill: 'none', stroke: rTok.bright, 'stroke-width': '1'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '3.2',
          fill: rTok.bright, filter: 'url(#cfxRadarGlow)'
        }));
      } else {
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '6.2',
          fill: 'none', stroke: rTok.primary, 'stroke-width': '1', 'stroke-dasharray': '2 2'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '2.4',
          fill: rTok.bright, filter: 'url(#cfxRadarGlow)'
        }));
      }
    } else if (isCity) {
      if (cityVariant === 'crosswalk') {
        centerHub.appendChild(svgEl('rect', {
          x: (cx - 4.5).toFixed(1),
          y: (cy - 4.5).toFixed(1),
          width: '9',
          height: '9',
          rx: '1.5',
          fill: 'none',
          stroke: rTok.bright,
          'stroke-width': '1.3'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '2', fill: rTok.accent
        }));
      } else if (cityVariant === 'kumiko') {
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '4.6',
          fill: rTok.accent, stroke: '#fef08a', 'stroke-width': '1',
          class: 'cfx-radar-beacon-blink'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '1.8', fill: '#fef9c3'
        }));
      } else {
        // Blinking aviation red tower warning hub
        const dm = 6.2;
        centerHub.appendChild(svgEl('polygon', {
          points: `${cx},${cy - dm} ${cx + dm},${cy} ${cx},${cy + dm} ${cx - dm},${cy}`,
          fill: rTok.primary,
          stroke: isLightMode ? '#ffffff' : '#0b1015',
          'stroke-width': '1.1'
        }));
        centerHub.appendChild(svgEl('circle', {
          cx: cx.toFixed(1), cy: cy.toFixed(1), r: '2.4',
          fill: '#ef4444', class: 'cfx-radar-beacon-blink'
        }));
      }
    } else {
      const cr = 5.5;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI) / 3;
        centerHub.appendChild(svgEl('line', {
          x1: (cx - Math.cos(a) * cr).toFixed(1),
          y1: (cy - Math.sin(a) * cr).toFixed(1),
          x2: (cx + Math.cos(a) * cr).toFixed(1),
          y2: (cy + Math.sin(a) * cr).toFixed(1),
          stroke: rTok.bright,
          'stroke-width': '1',
          'stroke-linecap': 'round',
          opacity: '0.85'
        }));
      }
      centerHub.appendChild(svgEl('circle', {
        cx: cx.toFixed(1),
        cy: cy.toFixed(1),
        r: '2.4',
        fill: '#ffffff',
        filter: 'url(#cfxRadarGlow)'
      }));
    }
    frontGroup.appendChild(centerHub);

    parentGroup.appendChild(frontGroup);
  }

  root.RadarFX = {
    mountOrUpdate,
    teardown
  };
})();
