(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function roundRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  function extractMatrix(stage) {
    const table = stage.querySelector('table.ContributionCalendar-grid');
    if (table) {
      const rows = Array.from(table.querySelectorAll('tbody tr'));
      if (rows.length > 0) {
        const matrix = [];
        let maxCols = 0;
        rows.forEach((tr, rIdx) => {
          const cells = Array.from(tr.querySelectorAll('td.ContributionCalendar-day'));
          maxCols = Math.max(maxCols, cells.length);
          cells.forEach((td, cIdx) => {
            if (!matrix[cIdx]) matrix[cIdx] = [];
            matrix[cIdx][rIdx] = {
              date: td.getAttribute('data-date') || '',
              level: Number(td.getAttribute('data-level') || '0')
            };
          });
        });
        if (maxCols > 0) return matrix;
      }
    }

    // Fallback: build weekly columns from chronologically sorted days
    const stats = root.StatsParser.parseGraphStats(stage);
    const cols = [];
    let currentCol = new Array(7).fill(null);
    for (const d of stats.days) {
      const dow = new Date(`${d.date}T00:00:00Z`).getUTCDay();
      if (dow === 0 && currentCol.some(Boolean)) {
        cols.push(currentCol);
        currentCol = new Array(7).fill(null);
      }
      currentCol[dow] = { date: d.date, level: d.level };
    }
    if (currentCol.some(Boolean)) cols.push(currentCol);
    return cols;
  }

  function drawStar5(ctx, cx, cy, outerR, innerR, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawCrystalFlake(ctx, x, y, r, rot, strokeStyle, lineWidth = 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot);
    ctx.strokeStyle = strokeStyle;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 3; i++) {
      const a = (i * Math.PI) / 3;
      ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawCellArtwork(ctx, x, y, size, presetId, level, isXmas, palette) {
    ctx.save();

    if (isXmas && level > 0) {
      ctx.shadowColor = 'rgba(253, 224, 71, 0.9)';
      ctx.shadowBlur = 9;
      roundRectPath(ctx, x, y, size, size, 2.5);
      ctx.fillStyle = '#15803d';
      ctx.fill();
      ctx.shadowBlur = 0;
      drawStar5(ctx, x + size / 2, y + size / 2, size * 0.44, size * 0.2, '#fde047');
      ctx.restore();
      return;
    }

    const bg = palette.levels[level] || palette.levels[0];
    if (level === 1) { ctx.shadowColor = palette.glow1; ctx.shadowBlur = 5; }
    if (level === 2) { ctx.shadowColor = palette.glow2; ctx.shadowBlur = 7; }
    if (level === 3) { ctx.shadowColor = palette.glow3; ctx.shadowBlur = 9; }
    if (level === 4) { ctx.shadowColor = palette.glow4; ctx.shadowBlur = 11; }

    if (bg !== 'transparent') {
      roundRectPath(ctx, x, y, size, size, 2.5);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowBlur = 0;

      // Subtle glass top highlight on active cells
      if (level > 0 && level < 4) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + level * 0.06})`;
        ctx.fillRect(x + 1.5, y + 0.5, size - 3, 1);
      } else if (level === 0) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
        ctx.fillRect(x + 1.5, y + 0.5, size - 3, 1);
      }
    } else {
      ctx.shadowBlur = 0;
    }

    // Crafted Lv3 & Lv4 vector artwork
    if (presetId === 'evergreen') {
      if (level === 3) {
        ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size * 0.3, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, size * 0.18, 0, Math.PI * 2);
        ctx.fill();
      } else if (level === 4) {
        const s = size / 12;
        ctx.shadowColor = palette.glow4;
        ctx.shadowBlur = 9;
        // Box body
        roundRectPath(ctx, x + 1.4 * s, y + 4.8 * s, 9.2 * s, 6.4 * s, 1.2 * s);
        ctx.fillStyle = '#0d9488';
        ctx.fill();
        ctx.shadowBlur = 0;
        // Lid
        roundRectPath(ctx, x + 0.8 * s, y + 3 * s, 10.4 * s, 2.4 * s, 0.8 * s);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        // Lid shadow
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 1.4 * s, y + 5.3 * s, 9.2 * s, 0.8 * s);
        // Ribbon
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(x + 5.2 * s, y + 3 * s, 1.6 * s, 8.2 * s);
        // Bow
        ctx.beginPath();
        ctx.ellipse(x + 4.6 * s, y + 2.4 * s, 1.4 * s, 0.85 * s, -0.4, 0, Math.PI * 2);
        ctx.ellipse(x + 7.4 * s, y + 2.4 * s, 1.4 * s, 0.85 * s, 0.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        ctx.arc(x + 6 * s, y + 3.1 * s, 0.95 * s, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (presetId === 'nordic') {
      if (level === 3) {
        drawCrystalFlake(ctx, x + size / 2, y + size / 2, size * 0.3, 0, 'rgba(240, 249, 255, 0.85)', 0.95);
      } else if (level === 4) {
        ctx.fillStyle = 'rgba(255,255,255,0.28)';
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y + 1.2);
        ctx.lineTo(x + size - 1.2, y + size / 2);
        ctx.lineTo(x + size / 2, y + size - 1.2);
        ctx.lineTo(x + 1.2, y + size / 2);
        ctx.closePath();
        ctx.fill();
        drawCrystalFlake(ctx, x + size / 2, y + size / 2, size * 0.36, 0, '#ffffff', 1.1);
      }
    } else if (presetId === 'village') {
      if (level === 3) {
        ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + size / 2, y + 1.5);
        ctx.lineTo(x + size / 2, y + size - 1.5);
        ctx.moveTo(x + 1.5, y + size / 2);
        ctx.lineTo(x + size - 1.5, y + size / 2);
        ctx.stroke();
      } else if (level === 4) {
        const s = size / 12;
        ctx.shadowColor = palette.glow4;
        ctx.shadowBlur = 9;
        roundRectPath(ctx, x + 0.8 * s, y + 0.8 * s, 10.4 * s, 10.4 * s, 1.6 * s);
        ctx.fillStyle = '#f59e0b';
        ctx.fill();
        ctx.shadowBlur = 0;
        const panes = [
          [1.8, 1.8, '#fef9c3'],
          [6.5, 1.8, '#fef08a'],
          [1.8, 6.3, '#fde047'],
          [6.5, 6.3, '#fef08a']
        ];
        for (const [px, py, col] of panes) {
          roundRectPath(ctx, x + px * s, y + py * s, 3.7 * s, 3.5 * s, 0.5 * s);
          ctx.fillStyle = col;
          ctx.fill();
        }
        roundRectPath(ctx, x + 0.6 * s, y + 10.2 * s, 10.8 * s, 1.5 * s, 0.7 * s);
        ctx.fillStyle = '#f1f5f9';
        ctx.fill();
      }
    }

    ctx.restore();
  }

  function drawSnowmanProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.95, 0.95);
    // Shadow
    ctx.fillStyle = 'rgba(148, 163, 184, 0.46)';
    ctx.beginPath(); ctx.ellipse(22, 46.5, 13, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    // Twig arms + mittens
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12.5, 31); ctx.lineTo(4.5, 24.5);
    ctx.moveTo(31.5, 31); ctx.lineTo(39.5, 24.5);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(4.2, 24.2, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(39.8, 24.2, 2.1, 0, Math.PI * 2); ctx.fill();
    // Body & head snowballs
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(22, 36.5, 10.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(22, 19.5, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    // Rosy cheeks
    ctx.fillStyle = 'rgba(251, 113, 133, 0.5)';
    ctx.beginPath(); ctx.ellipse(17.2, 21, 1.7, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(26.8, 21, 1.7, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    // Eyes & coal buttons
    ctx.fillStyle = '#0f172a';
    for (const [dx, dy, dr] of [[19.2, 18, 1.35], [24.8, 18, 1.35], [22, 33, 1.25], [22, 37.2, 1.25], [22, 41.4, 1.2]]) {
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(18.8, 17.5, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24.4, 17.5, 0.45, 0, Math.PI * 2); ctx.fill();
    // Carrot nose
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(22, 19.4); ctx.lineTo(29.2, 21); ctx.lineTo(22, 21.6); ctx.closePath(); ctx.fill();
    // Striped scarf
    ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 14.2, 25.2, 15.6, 4, 2); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(17.2, 25.2, 2, 4); ctx.fillRect(24.8, 25.2, 2, 4);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.moveTo(25.2, 27.6); ctx.lineTo(29.4, 27.6); ctx.lineTo(30.8, 35.6); ctx.lineTo(26.4, 35.6); ctx.closePath(); ctx.fill();
    // Tilted top hat + holly
    ctx.save();
    ctx.translate(22, 12); ctx.rotate(-0.12); ctx.translate(-22, -12);
    ctx.fillStyle = '#1e293b'; roundRectPath(ctx, 14.5, 3.2, 15, 9.2, 1.8); ctx.fill();
    ctx.fillStyle = '#dc2626'; ctx.fillRect(14.5, 9.8, 15, 2.6);
    ctx.fillStyle = '#0f172a'; roundRectPath(ctx, 11, 11.8, 22, 2.6, 1.3); ctx.fill();
    ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.ellipse(27, 11.2, 2.5, 1.1, -0.35, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(28, 11.5, 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  function drawTreeProp(ctx, x, y, tier = 3) {
    ctx.save();
    const scale = 0.92 + tier * 0.14;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.44)';
    ctx.beginPath(); ctx.ellipse(16, 33.5, 10, 2, 0, 0, Math.PI * 2); ctx.fill();
    // Trunk
    ctx.fillStyle = '#78350f';
    roundRectPath(ctx, 13.8, 28.5, 4.4, 4.5, 0.7); ctx.fill();
    // Foliage tiers (3 or 4 tiers depending on evolution)
    const tiers = tier >= 4
      ? [
          [[16, 20], [3, 29.5], [29, 29.5], '#16a34a'],
          [[16, 15], [5, 24.5], [27, 24.5], '#15803d'],
          [[16, 10.5], [7.5, 19], [24.5, 19], '#166534'],
          [[16, 6.5], [10, 14], [22, 14], '#14532d']
        ]
      : [
          [[16, 18], [4.5, 29], [27.5, 29], '#15803d'],
          [[16, 12.5], [6.5, 22.5], [25.5, 22.5], '#166534'],
          [[16, 7.5], [9, 16], [23, 16], '#14532d']
        ];
    for (const [p1, p2, p3, col] of tiers) {
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.moveTo(p1[0], p1[1]); ctx.lineTo(p2[0], p2[1]); ctx.lineTo(p3[0], p3[1]); ctx.closePath(); ctx.fill();
    }
    // Royal golden garland on tier 4 & 5
    if (tier >= 4) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(9.5, 17); ctx.quadraticCurveTo(16, 20.5, 22.5, 16.8);
      ctx.moveTo(7, 23.5); ctx.quadraticCurveTo(16, 27.5, 25, 23.2);
      ctx.stroke();
    }
    // Star (with glowing aura on tier 4 & 5)
    if (tier >= 4) {
      ctx.save();
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = tier >= 5 ? 10 : 6;
      drawStar5(ctx, 16, 4.8, tier >= 5 ? 4.8 : 4.2, 2, '#fde047');
      ctx.restore();
    } else {
      drawStar5(ctx, 16, 5.2, 3.8, 1.7, '#fde047');
    }
    // Twinkling lights
    const lights = [
      [13.5, 13.5, '#fde047'], [18.5, 17.5, '#fb7185'],
      [11, 21.5, '#38bdf8'], [20, 25, '#fde047'],
      [14, 26.5, '#fb7185'], [22.5, 27, '#38bdf8']
    ];
    for (let i = 0; i < Math.min(lights.length, tier + 2); i++) {
      const [lx, ly, col] = lights[i];
      ctx.shadowColor = col; ctx.shadowBlur = 4;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(lx, ly, 1.25, 0, Math.PI * 2); ctx.fill();
    }
    ctx.shadowBlur = 0;
    // Gifts scaled by tier
    if (tier >= 3) {
      ctx.fillStyle = '#0d9488'; roundRectPath(ctx, 23, 26.5, 7, 5.5, 1); ctx.fill();
      ctx.fillStyle = '#2dd4bf'; roundRectPath(ctx, 22.4, 25.5, 8.2, 1.8, 0.6); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(26, 25.5, 1.2, 6.5);
    }
    if (tier >= 4) {
      ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 3, 27, 6.5, 5, 1); ctx.fill();
      ctx.fillStyle = '#ef4444'; roundRectPath(ctx, 2.5, 26, 7.5, 1.6, 0.6); ctx.fill();
      ctx.fillStyle = '#fef08a'; ctx.fillRect(5.7, 26, 1.1, 6);
    }
    ctx.restore();
  }

  function drawCabinProp(ctx, x, y, isLightMode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.82, 0.82);
    // Soft chimney smoke wisps rising from stone chimney (49, 16)
    const smokeRgb = isLightMode ? '148, 163, 184' : '226, 232, 240';
    const puffs = [[49, 13, 3.4, 0.36], [52, 5, 4.8, 0.26], [56, -4, 6.4, 0.17], [60, -13, 7.6, 0.09]];
    for (const [px, py, pr, alpha] of puffs) {
      const grad = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
      grad.addColorStop(0, `rgba(${smokeRgb}, ${alpha})`);
      grad.addColorStop(1, `rgba(${smokeRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    // Warm golden snow reflection
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath(); ctx.ellipse(35, 60, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    // Stone chimney
    ctx.fillStyle = '#64748b'; roundRectPath(ctx, 45.5, 19, 6.5, 14, 1); ctx.fill();
    ctx.fillStyle = '#94a3b8'; roundRectPath(ctx, 44.5, 17.5, 8.5, 2.4, 0.8); ctx.fill();
    ctx.fillStyle = '#f8fafc'; roundRectPath(ctx, 45.2, 17, 7, 1.2, 0.6); ctx.fill();
    // Timber A-frame walls
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.moveTo(35, 12); ctx.lineTo(12, 58); ctx.lineTo(58, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.moveTo(35, 14); ctx.lineTo(15, 58); ctx.lineTo(55, 58); ctx.closePath(); ctx.fill();
    // Stone base
    ctx.fillStyle = '#475569'; roundRectPath(ctx, 14, 54, 42, 4.5, 1); ctx.fill();
    // Glowing A-frame upper triangular window
    ctx.save();
    ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.moveTo(35, 21); ctx.lineTo(25, 38); ctx.lineTo(45, 38); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.beginPath(); ctx.moveTo(35, 23); ctx.lineTo(27.5, 37); ctx.lineTo(42.5, 37); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(35, 21); ctx.lineTo(35, 38); ctx.stroke();
    // Lower 4-pane window
    ctx.save();
    ctx.shadowColor = 'rgba(253, 224, 71, 0.75)';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#f59e0b'; roundRectPath(ctx, 20.5, 41, 12, 11, 1); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fef9c3'; ctx.fillRect(21.5, 42, 4.5, 4);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(27, 42, 4.5, 4);
    ctx.fillStyle = '#fde047'; ctx.fillRect(21.5, 47, 4.5, 4);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(27, 47, 4.5, 4);
    // Wooden door + wreath
    ctx.fillStyle = '#2e1103'; roundRectPath(ctx, 37, 41, 10.5, 14.5, 1.2); ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(42.2, 46, 2.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(42.2, 44, 0.7, 0, Math.PI * 2); ctx.fill();
    // Crisp snowy A-frame roof edges
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(35, 8.5); ctx.lineTo(8.5, 56.5); ctx.lineTo(14, 56.5);
    ctx.lineTo(35, 16.5); ctx.lineTo(56, 56.5); ctx.lineTo(61.5, 56.5);
    ctx.closePath(); ctx.fill();
    // Eaves fairy lights
    for (const [lx, ly, col] of [[23, 36, '#fde047'], [35, 15, '#fb7185'], [47, 36, '#38bdf8']]) {
      ctx.save(); ctx.shadowColor = col; ctx.shadowBlur = 5;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(lx, ly, 1.6, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawRudolphProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.88, 0.88);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.46)';
    ctx.beginPath(); ctx.ellipse(29, 52.6, 16.5, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    // Sculpted antlers
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18.5, 15); ctx.quadraticCurveTo(15.5, 9, 11.5, 5.5);
    ctx.moveTo(14.2, 8.4); ctx.lineTo(10, 9.2);
    ctx.moveTo(16, 10.5); ctx.lineTo(15.8, 4.2);
    ctx.moveTo(24.5, 15); ctx.quadraticCurveTo(28, 9, 33, 5.2);
    ctx.moveTo(28.8, 8.5); ctx.lineTo(33.5, 9.6);
    ctx.moveTo(27, 10.5); ctx.lineTo(28, 3.8);
    ctx.stroke();
    // Legs + hooves
    ctx.fillStyle = '#78350f';
    roundRectPath(ctx, 24.8, 38, 4.2, 13, 1.5); ctx.fill();
    roundRectPath(ctx, 40, 38, 4.2, 13, 1.5); ctx.fill();
    ctx.fillStyle = '#92400e';
    roundRectPath(ctx, 19.6, 37, 4.6, 14.5, 1.5); ctx.fill();
    roundRectPath(ctx, 35.8, 37, 4.6, 14.5, 1.5); ctx.fill();
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, 19.4, 49.2, 4.9, 2.6, 1); ctx.fill();
    roundRectPath(ctx, 36, 49.2, 4.9, 2.6, 1); ctx.fill();
    // Tail, body & cream chest tuft
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(47.8, 30.8, 3, 2.1, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(32.5, 34.5, 13.5, 7.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(253, 230, 138, 0.72)';
    ctx.beginPath(); ctx.ellipse(32.2, 39.5, 8.8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    roundRectPath(ctx, 18.5, 20.5, 9.5, 15, 4.2); ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.ellipse(21.5, 32.5, 3.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    // Scarf & gold jingle bell
    ctx.fillStyle = '#dc2626';
    roundRectPath(ctx, 17.2, 26.2, 11.6, 3.6, 1.6); ctx.fill();
    roundRectPath(ctx, 24.5, 28.5, 3.8, 7, 1.2); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(21.5, 31.6, 2.4, 0, Math.PI * 2); ctx.fill();
    // Ear, head, muzzle & eye
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(26.8, 16.5, 4.2, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.arc(20.5, 19.2, 6.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(13.8, 21.2, 5.5, 4.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(18.6, 17.8, 1.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(18, 17.2, 0.6, 0, Math.PI * 2); ctx.fill();
    // Glowing red nose
    ctx.save();
    ctx.shadowColor = '#ef4444'; ctx.shadowBlur = 10;
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(8.6, 20, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fecaca'; ctx.beginPath(); ctx.arc(7.7, 19, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGiftPileProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.4)';
    ctx.beginPath(); ctx.ellipse(17, 22, 13, 2, 0, 0, Math.PI * 2); ctx.fill();
    // Red gift
    ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 5, 11, 12, 10, 1.4); ctx.fill();
    ctx.fillStyle = '#ef4444'; roundRectPath(ctx, 4, 8.5, 14, 3, 0.9); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.fillRect(10.1, 8.5, 1.8, 12.5);
    // Blue gift
    ctx.fillStyle = '#0284c7'; roundRectPath(ctx, 18.5, 14.5, 10, 6.8, 1.2); ctx.fill();
    ctx.fillStyle = '#38bdf8'; roundRectPath(ctx, 17.8, 12.5, 11.4, 2.4, 0.8); ctx.fill();
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(22.8, 12.5, 1.4, 8.8);
    ctx.restore();
  }

  function exportSnapshotPNG(stage, settings, isLightMode) {
    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    if (!preset || !stage) {
      return Promise.resolve({ ok: false, error: 'Không tìm thấy bảng contribution trên trang này.' });
    }

    const palette = isLightMode ? preset.light : preset.dark;
    const stats = root.StatsParser.parseGraphStats(stage);
    const matrix = extractMatrix(stage);

    const W = 900;
    const H = 294;
    const DPR = 2;

    const canvas = document.createElement('canvas');
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    const ctx = canvas.getContext('2d');
    ctx.scale(DPR, DPR);

    // 1. Rounded card clipping & winter sky background
    roundRectPath(ctx, 0, 0, W, H, 16);
    ctx.save();
    ctx.clip();

    const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
    if (isLightMode) {
      bgGrad.addColorStop(0, '#eaf5ff');
      bgGrad.addColorStop(0.65, '#f8fafc');
      bgGrad.addColorStop(1, '#e2eef8');
    } else if (preset.id === 'evergreen') {
      bgGrad.addColorStop(0, '#0a1c22');
      bgGrad.addColorStop(0.58, '#0d141c');
      bgGrad.addColorStop(1, '#10242c');
    } else if (preset.id === 'village') {
      bgGrad.addColorStop(0, '#1e1627');
      bgGrad.addColorStop(0.58, '#10131e');
      bgGrad.addColorStop(1, '#251a15');
    } else {
      bgGrad.addColorStop(0, '#091a34');
      bgGrad.addColorStop(0.58, '#0d1422');
      bgGrad.addColorStop(1, '#11253f');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // 2. 2-Ribbon Aurora Borealis glow
    if (settings.showAurora) {
      const [c1, c2] = palette.auroraCanvas || ['rgba(56, 189, 248, 0.3)', 'rgba(103, 232, 249, 0.2)'];
      const g1 = ctx.createRadialGradient(W * 0.28, 8, 12, W * 0.28, 22, W * 0.42);
      g1.addColorStop(0, c1);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, W, 155);

      const g2 = ctx.createRadialGradient(W * 0.74, 14, 10, W * 0.74, 28, W * 0.38);
      g2.addColorStop(0, c2);
      g2.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, W, 155);
    }

    // 3. Subtle twinkling stars (dark mode)
    if (!isLightMode) {
      for (let i = 0; i < 20; i++) {
        const sx = ((Math.sin(i * 41.3) * 0.5 + 0.5) * (W - 40)) + 20;
        const sy = ((Math.sin(i * 19.7 + 2) * 0.5 + 0.5) * 125) + 18;
        const sr = 0.7 + (i % 3) * 0.35;
        ctx.fillStyle = `rgba(254, 249, 195, ${0.32 + (i % 4) * 0.14})`;
        ctx.beginPath();
        ctx.arc(sx, sy, sr, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // 4. Roofline snow overhang & glowing fairy lights
    if (settings.showLights) {
      ctx.fillStyle = isLightMode ? 'rgba(186, 230, 253, 0.42)' : 'rgba(241, 245, 249, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(W, 0);
      ctx.lineTo(W, 7);
      for (let x = W; x >= 0; x -= 60) {
        ctx.quadraticCurveTo(x - 30, 12, x - 60, 6);
      }
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = isLightMode ? '#94a3b8' : '#475569';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(0, 8);
      for (let x = 0; x < W; x += 45) {
        ctx.quadraticCurveTo(x + 22.5, 16, x + 45, 8);
      }
      ctx.stroke();

      for (let i = 0; i < 20; i++) {
        const bx = 22 + i * 45;
        const by = i % 2 === 0 ? 13 : 11.5;
        const color = preset.bulbs[i % preset.bulbs.length];
        ctx.save();
        ctx.shadowColor = color;
        ctx.shadowBlur = 11;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(bx, by, 3.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bx - 0.5, by - 0.5, 1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 5. Card Header: @username · year · total contributions
    const textPrimary = isLightMode ? '#0f172a' : '#f8fafc';
    const textMuted = isLightMode ? '#475569' : '#94a3b8';

    ctx.font = '700 15px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillStyle = textPrimary;
    const userLabel = `@${stats.username}`;
    ctx.fillText(userLabel, 34, 48);

    const userW = ctx.measureText(userLabel).width;
    ctx.font = '500 13px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textMuted;
    ctx.fillText(`·  ${stats.totalContributions.toLocaleString()} contributions in ${stats.year}`, 34 + userW + 10, 48);

    // Right stats pill
    const pillText = stats.longestStreak > 0
      ? `${preset.name}  ·  Streak ${stats.longestStreak}d`
      : preset.name;
    ctx.font = '600 11.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const pillW = ctx.measureText(pillText).width + 20;
    const pillX = W - 34 - pillW;
    roundRectPath(ctx, pillX, 31, pillW, 24, 12);
    ctx.fillStyle = isLightMode ? 'rgba(15, 23, 42, 0.06)' : 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.12)' : 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.fillStyle = isLightMode ? '#1e293b' : '#e2e8f0';
    ctx.fillText(pillText, pillX + 10, 47);

    // 6. Contribution Grid (centered horizontally)
    const numCols = Math.min(matrix.length, 54);
    const cellSize = 12.5;
    const gap = 3.2;
    const gridW = numCols * (cellSize + gap) - gap;
    const startX = Math.max(34, Math.round((W - gridW) / 2));
    const startY = 86;

    // Month labels above starting columns
    ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textMuted;
    let lastMonth = -1;
    for (let c = 0; c < numCols; c++) {
      const col = matrix[c] || [];
      const firstCell = col.find((item) => item && item.date);
      if (firstCell) {
        const m = Number(firstCell.date.split('-')[1]) - 1;
        if (m !== lastMonth && m >= 0 && m <= 11) {
          if (c > 0 || numCols < 52) {
            ctx.fillText(MONTHS_SHORT[m], startX + c * (cellSize + gap), startY - 10);
          }
          lastMonth = m;
        }
      }
    }

    // Draw every cell cleanly (no yellow streak border over cell artwork)
    for (let c = 0; c < numCols; c++) {
      const col = matrix[c] || [];
      for (let r = 0; r < 7; r++) {
        const item = col[r];
        if (!item) continue;
        const cx = startX + c * (cellSize + gap);
        const cy = startY + r * (cellSize + gap);
        const isXmas = item.date.endsWith('-12-24') || item.date.endsWith('-12-25');
        drawCellArtwork(ctx, cx, cy, cellSize, preset.id, item.level, isXmas, palette);
      }
    }

    // 7. Decorative 3-layer Snowfall over the card
    if (settings.snowDensity !== 'off') {
      const snowRgb = isLightMode ? '92, 146, 214' : '244, 248, 255';
      const flakeCount = settings.snowDensity === 'heavy' ? 110 : 48;
      for (let i = 0; i < flakeCount; i++) {
        const fx = ((Math.sin(i * 91.7 + 1.3) * 0.5 + 0.5) * (W - 20)) + 10;
        const fy = ((Math.sin(i * 37.9 + 5.1) * 0.5 + 0.5) * (H - 36)) + 12;
        if (i % 7 === 0) {
          drawCrystalFlake(ctx, fx, fy, 3 + (i % 3), i * 0.5, `rgba(${snowRgb}, 0.65)`, 0.95);
        } else {
          const fr = 0.8 + (i % 4) * 0.5;
          ctx.fillStyle = `rgba(${snowRgb}, ${0.32 + (i % 5) * 0.11})`;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // 8. Sleek Bottom Snowbank + Diorama Props
    if (settings.showDiorama) {
      // Back snow wave
      ctx.fillStyle = isLightMode ? 'rgba(125, 211, 252, 0.34)' : 'rgba(186, 230, 253, 0.28)';
      ctx.beginPath();
      ctx.moveTo(0, H - 15);
      ctx.quadraticCurveTo(W * 0.2, H - 28, W * 0.42, H - 16);
      ctx.quadraticCurveTo(W * 0.7, H - 6, W, H - 20);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      // Front crisp snowbank
      ctx.fillStyle = isLightMode ? 'rgba(241, 245, 249, 0.96)' : 'rgba(241, 245, 249, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, H - 11);
      ctx.quadraticCurveTo(W * 0.25, H - 22, W * 0.52, H - 12);
      ctx.quadraticCurveTo(W * 0.78, H - 4, W, H - 15);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.closePath();
      ctx.fill();

      const treeTier = root.NoelSVGs.getTreeTier(stats.totalContributions);
      const treeH = Math.round(34 * (0.92 + treeTier.tier * 0.14));
      const scene = settings.dioramaScene || 'full';

      if (scene === 'cabin') {
        drawCabinProp(ctx, 16, H - 52, isLightMode);
        drawTreeProp(ctx, 74, H - treeH - 3, treeTier.tier);
        drawGiftPileProp(ctx, W - 64, H - 28);
      } else if (scene === 'rudolph') {
        drawRudolphProp(ctx, 14, H - 51);
        drawTreeProp(ctx, 68, H - treeH - 3, treeTier.tier);
        drawGiftPileProp(ctx, W - 64, H - 28);
      } else if (scene === 'classic') {
        drawSnowmanProp(ctx, 16, H - 48);
        drawTreeProp(ctx, 62, H - treeH - 3, treeTier.tier);
        drawGiftPileProp(ctx, W - 64, H - 28);
      } else {
        // 'full': Bigger Snowman + Evolving Tree on left | Bigger Rudolph + A-Frame Chalet + Gift Pile on right
        drawSnowmanProp(ctx, 16, H - 48);
        drawTreeProp(ctx, 62, H - treeH - 3, treeTier.tier);
        drawRudolphProp(ctx, W - 174, H - 51);
        drawCabinProp(ctx, W - 120, H - 52, isLightMode);
        drawGiftPileProp(ctx, W - 62, H - 28);
      }
    }

    // Subtle footer signature
    ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillStyle = settings.showDiorama ? '#475569' : textMuted;
    const footerText = 'Made with CommitFX · Noel Edition';
    const fw = ctx.measureText(footerText).width;
    ctx.fillText(footerText, (W - fw) / 2, H - 6);

    ctx.restore();

    // Outer subtle border
    roundRectPath(ctx, 0.5, 0.5, W - 1, H - 1, 16);
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.14)' : 'rgba(148, 163, 184, 0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();

    const safeUser = stats.username.replace(/[^a-zA-Z0-9_-]/g, '') || 'github';
    const filename = `commitfx-${safeUser}-${stats.year}.png`;

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve({ ok: false, error: 'Không thể tạo ảnh PNG.' });
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        resolve({ ok: true, filename });
      }, 'image/png');
    });
  }

  root.Exporter = {
    exportSnapshotPNG
  };
})();
