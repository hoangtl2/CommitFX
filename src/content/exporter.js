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

  function parseActivityOverview() {
    const svg =
      document.querySelector('svg.js-activity-overview-graph') ||
      document.querySelector('.js-activity-overview-graph-container svg');
    if (!svg) return null;

    const card = svg.closest('.activity-overview-box') || svg.parentElement;

    // 1. Extract contributed repository names & "and N other repositories"
    const repos = [];
    let moreReposText = '';
    if (card) {
      card.querySelectorAll('a[data-hovercard-type="repository"], .wb-break-word a, a.text-bold').forEach((a) => {
        const name = (a.textContent || '').replace(/\s+/g, ' ').trim();
        if (name && name.includes('/') && !repos.includes(name) && repos.length < 3) {
          repos.push(name);
        }
      });
      const rawText = (card.textContent || '').replace(/\s+/g, ' ');
      const moreMatch = rawText.match(/and\s+\d+\s+other\s+repositor(?:y|ies)/i);
      if (moreMatch) moreReposText = moreMatch[0];
    }

    // 2. Measure real axis center, radius, and normalized ratios per direction
    const axes = Array.from(svg.querySelectorAll('line.activity-overview-axis, line'));
    let hLine = null;
    let vLine = null;
    for (const line of axes) {
      if (line.closest('.cfx-radar-injected')) continue;
      const x1 = Number(line.getAttribute('x1'));
      const y1 = Number(line.getAttribute('y1'));
      const x2 = Number(line.getAttribute('x2'));
      const y2 = Number(line.getAttribute('y2'));
      if ([x1, y1, x2, y2].some(Number.isNaN)) continue;
      if (Math.abs(x2 - x1) > 30 && Math.abs(y2 - y1) < 2 && !hLine) hLine = { el: line, x1, y1, x2, y2 };
      if (Math.abs(y2 - y1) > 30 && Math.abs(x2 - x1) < 2 && !vLine) vLine = { el: line, x1, y1, x2, y2 };
    }
    if (!hLine || !vLine) return null;

    const cx = (hLine.x1 + hLine.x2) / 2;
    const cy = (vLine.y1 + vLine.y2) / 2;
    const R = Math.min(Math.abs(hLine.x2 - hLine.x1) / 2, Math.abs(vLine.y2 - vLine.y1) / 2);
    if (R < 15) return null;

    const ratios = { top: 0.06, right: 0.06, bottom: 0.06, left: 0.06 };
    const parentGroup = hLine.el.parentNode;
    parentGroup.querySelectorAll('.activity-overview-point, ellipse, circle').forEach((node) => {
      if (node.closest('.cfx-radar-injected')) return;
      const px = Number(node.getAttribute('cx'));
      const py = Number(node.getAttribute('cy'));
      if (Number.isNaN(px) || Number.isNaN(py)) return;
      const dx = px - cx;
      const dy = py - cy;
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx < -4) ratios.left = Math.min(1, Math.abs(dx) / R);
        else if (dx > 4) ratios.right = Math.min(1, Math.abs(dx) / R);
      } else {
        if (dy < -4) ratios.top = Math.min(1, Math.abs(dy) / R);
        else if (dy > 4) ratios.bottom = Math.min(1, Math.abs(dy) / R);
      }
    });

    // 3. Extract percentage labels near each quadrant
    const pct = { top: '', right: '', bottom: '', left: '' };
    svg.querySelectorAll('text.activity-overview-percentage').forEach((txt) => {
      const val = (txt.textContent || '').trim();
      if (!val) return;
      const tx = Number(txt.getAttribute('x'));
      const ty = Number(txt.getAttribute('y'));
      if (Number.isNaN(tx) || Number.isNaN(ty)) return;
      const dx = tx - cx;
      const dy = ty - cy;
      if (Math.abs(dx) >= Math.abs(dy)) {
        if (dx < 0) pct.left = val;
        else pct.right = val;
      } else {
        if (dy < 0) pct.top = val;
        else pct.bottom = val;
      }
    });

    return { repos, moreReposText, ratios, pct };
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

  function drawStar4(ctx, cx, cy, outerR, innerR, fill, stroke) {
    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const r = i % 2 === 0 ? outerR : innerR;
      const a = -Math.PI / 2 + (i * Math.PI) / 4;
      const x = cx + Math.cos(a) * r;
      const y = cy + Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.7;
      ctx.stroke();
    }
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

  function drawCellArtwork(ctx, x, y, size, presetId, level, isSpecial, palette, isTet = false, themeId = '') {
    ctx.save();

    if (isSpecial && level > 0) {
      if (themeId === 'reef') {
        ctx.shadowColor = 'rgba(253, 230, 138, 0.92)';
        ctx.shadowBlur = 9;
        roundRectPath(ctx, x, y, size, size, 3);
        ctx.fillStyle = '#0d9488';
        ctx.fill();
        ctx.shadowBlur = 0;
        const cx = x + size / 2;
        const cy = y + size / 2;
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(cx - size * 0.09, cy - size * 0.09, size * 0.1, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (themeId === 'tokyo-rain') {
        ctx.shadowColor = 'rgba(239, 68, 68, 0.92)';
        ctx.shadowBlur = 9;
        roundRectPath(ctx, x, y, size, size, 2);
        ctx.fillStyle = '#450a0a';
        ctx.fill();
        ctx.shadowBlur = 0;
        const cx = x + size / 2;
        const cy = y + size / 2;
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef9c3';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        return;
      }
      if (isTet) {
        ctx.shadowColor = 'rgba(253, 224, 71, 0.94)';
        ctx.shadowBlur = 9;
        roundRectPath(ctx, x, y, size, size, 2.5);
        ctx.fillStyle = '#b91c1c';
        ctx.fill();
        ctx.shadowBlur = 0;
        const cx = x + size / 2;
        const cy = y + size / 2;
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.4, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(cx, cy, size * 0.33, 0, Math.PI * 2); ctx.fill();
        const sq = size * 0.24;
        ctx.fillStyle = '#b91c1c';
        ctx.fillRect(cx - sq / 2, cy - sq / 2, sq, sq);
        ctx.restore();
        return;
      }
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
    if (level === 1) { ctx.shadowColor = palette.glow1; ctx.shadowBlur = (themeId === 'reef' || themeId === 'tokyo-rain') ? 7.5 : 5; }
    if (level === 2) { ctx.shadowColor = palette.glow2; ctx.shadowBlur = (themeId === 'reef' || themeId === 'tokyo-rain') ? 9.5 : 7; }
    if (level === 3) { ctx.shadowColor = palette.glow3; ctx.shadowBlur = 9; }
    if (level === 4) { ctx.shadowColor = palette.glow4; ctx.shadowBlur = 11; }

    if (bg !== 'transparent') {
      roundRectPath(ctx, x, y, size, size, 2.5);
      ctx.fillStyle = bg;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (level > 0 && level < 4) {
        ctx.fillStyle = `rgba(255, 255, 255, ${0.18 + level * 0.06})`;
        ctx.fillRect(x + 1.5, y + 0.5, size - 3, 1);
      } else if (level === 0) {
        ctx.fillStyle = 'rgba(224, 242, 254, 0.18)';
        ctx.fillRect(x + 1.5, y + 0.5, size - 3, 1);
      }
      if (themeId === 'reef' && (level === 1 || level === 2)) {
        const cx = x + size / 2;
        const cy = y + size / 2;
        ctx.fillStyle = 'rgba(236, 254, 255, 0.85)';
        ctx.beginPath(); ctx.arc(cx, cy, size * (level === 1 ? 0.14 : 0.18), 0, Math.PI * 2); ctx.fill();
      } else if (themeId === 'tokyo-rain' && (level === 1 || level === 2)) {
        ctx.fillStyle = presetId === 'crossing' ? 'rgba(207, 250, 254, 0.88)' : 'rgba(254, 240, 138, 0.86)';
        ctx.fillRect(x + size * 0.22, y + size * 0.26, size * (level === 1 ? 0.56 : 0.24), size * 0.26);
        if (level === 2) {
          ctx.fillRect(x + size * 0.54, y + size * 0.26, size * 0.24, size * 0.42);
        }
      }
    } else {
      ctx.shadowBlur = 0;
    }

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
        roundRectPath(ctx, x + 1.4 * s, y + 4.8 * s, 9.2 * s, 6.4 * s, 1.2 * s);
        ctx.fillStyle = '#0d9488';
        ctx.fill();
        ctx.shadowBlur = 0;
        roundRectPath(ctx, x + 0.8 * s, y + 3 * s, 10.4 * s, 2.4 * s, 0.8 * s);
        ctx.fillStyle = '#2dd4bf';
        ctx.fill();
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 1.4 * s, y + 5.3 * s, 9.2 * s, 0.8 * s);
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(x + 5.2 * s, y + 3 * s, 1.6 * s, 8.2 * s);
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
    } else if (presetId === 'mai-vang') {
      const s = size / 12;
      if (level === 3) {
        const pts = [[6, 3.6], [8.3, 5.3], [7.4, 8], [4.6, 8], [3.7, 5.3]];
        ctx.fillStyle = 'rgba(254, 249, 195, 0.92)';
        for (const [px, py] of pts) {
          ctx.beginPath(); ctx.arc(x + px * s, y + py * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 1.05 * s, 0, Math.PI * 2); ctx.fill();
      } else if (level === 4) {
        ctx.shadowColor = palette.glow4;
        ctx.shadowBlur = 9;
        roundRectPath(ctx, x + 1.5 * s, y + 0.9 * s, 9 * s, 10.2 * s, 1.4 * s);
        ctx.fillStyle = '#dc2626';
        ctx.fill();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 0.9 * s;
        ctx.beginPath();
        ctx.moveTo(x + 1.8 * s, y + 2.8 * s);
        ctx.quadraticCurveTo(x + 6 * s, y + 5.6 * s, x + 10.2 * s, y + 2.8 * s);
        ctx.stroke();
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 5.4 * s, 1.85 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 5.4 * s, 1.2 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.fillRect(x + 5.45 * s, y + 4.85 * s, 1.1 * s, 1.1 * s);
        ctx.fillStyle = '#fde047';
        ctx.fillRect(x + 2.8 * s, y + 9.2 * s, 6.4 * s, 0.8 * s);
      }
    } else if (presetId === 'dao-xuan') {
      const s = size / 12;
      if (level === 3) {
        ctx.fillStyle = 'rgba(255, 228, 230, 0.9)';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 1.8 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 0.7 * s, 0, Math.PI * 2); ctx.fill();
      } else if (level === 4) {
        ctx.shadowColor = palette.glow4;
        ctx.shadowBlur = 9;
        const petals = [
          [6, 3.1, '#fecdd3'], [8.8, 5.1, '#fda4af'], [7.7, 8.4, '#fecdd3'],
          [4.3, 8.4, '#fda4af'], [3.2, 5.1, '#fecdd3']
        ];
        for (const [px, py, col] of petals) {
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(x + px * s, y + py * s, 2.3 * s, 0, Math.PI * 2); ctx.fill();
        }
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#fb7185';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 1.65 * s, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 0.9 * s, 0, Math.PI * 2); ctx.fill();
      }
    } else if (presetId === 'hoi-an') {
      const s = size / 12;
      if (level === 3) {
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.7)';
        ctx.lineWidth = 0.9 * s;
        ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 6 * s, 3.1 * s, 3.9 * s, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.arc(x + 6 * s, y + 6 * s, 1.3 * s, 0, Math.PI * 2); ctx.fill();
      } else if (level === 4) {
        ctx.shadowColor = palette.glow4;
        ctx.shadowBlur = 9;
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 5.7 * s, 4.3 * s, 3.8 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 5.7 * s, 2.6 * s, 3.6 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath(); ctx.ellipse(x + 6 * s, y + 5.7 * s, 1.15 * s, 3.1 * s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(x + 4.1 * s, y + 0.9 * s, 3.8 * s, 1.1 * s);
        ctx.fillRect(x + 4.3 * s, y + 9.3 * s, 3.4 * s, 1 * s);
        ctx.fillRect(x + 5.5 * s, y + 10.2 * s, 1 * s, 1.4 * s);
      }
    }

    ctx.restore();
  }

  function drawSnowmanProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.95, 0.95);
    ctx.fillStyle = 'rgba(148, 163, 184, 0.46)';
    ctx.beginPath(); ctx.ellipse(22, 46.5, 13, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.8; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12.5, 31); ctx.lineTo(4.5, 24.5);
    ctx.moveTo(31.5, 31); ctx.lineTo(39.5, 24.5);
    ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(4.2, 24.2, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(39.8, 24.2, 2.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.arc(22, 36.5, 10.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(22, 19.5, 7.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(251, 113, 133, 0.5)';
    ctx.beginPath(); ctx.ellipse(17.2, 21, 1.7, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(26.8, 21, 1.7, 1.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a';
    for (const [dx, dy, dr] of [[19.2, 18, 1.35], [24.8, 18, 1.35], [22, 33, 1.25], [22, 37.2, 1.25], [22, 41.4, 1.2]]) {
      ctx.beginPath(); ctx.arc(dx, dy, dr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(18.8, 17.5, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(24.4, 17.5, 0.45, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f97316';
    ctx.beginPath(); ctx.moveTo(22, 19.4); ctx.lineTo(29.2, 21); ctx.lineTo(22, 21.6); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 14.2, 25.2, 15.6, 4, 2); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(17.2, 25.2, 2, 4); ctx.fillRect(24.8, 25.2, 2, 4);
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath(); ctx.moveTo(25.2, 27.6); ctx.lineTo(29.4, 27.6); ctx.lineTo(30.8, 35.6); ctx.lineTo(26.4, 35.6); ctx.closePath(); ctx.fill();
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
    ctx.fillStyle = '#78350f';
    roundRectPath(ctx, 13.8, 28.5, 4.4, 4.5, 0.7); ctx.fill();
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
    if (tier >= 4) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(9.5, 17); ctx.quadraticCurveTo(16, 20.5, 22.5, 16.8);
      ctx.moveTo(7, 23.5); ctx.quadraticCurveTo(16, 27.5, 25, 23.2);
      ctx.stroke();
    }
    if (tier >= 4) {
      ctx.save();
      ctx.shadowColor = '#fde047';
      ctx.shadowBlur = tier >= 5 ? 10 : 6;
      drawStar5(ctx, 16, 4.8, tier >= 5 ? 4.8 : 4.2, 2, '#fde047');
      ctx.restore();
    } else {
      drawStar5(ctx, 16, 5.2, 3.8, 1.7, '#fde047');
    }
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
    const smokeRgb = isLightMode ? '148, 163, 184' : '226, 232, 240';
    const puffs = [[49, 13, 3.4, 0.36], [52, 5, 4.8, 0.26], [56, -4, 6.4, 0.17], [60, -13, 7.6, 0.09]];
    for (const [px, py, pr, alpha] of puffs) {
      const grad = ctx.createRadialGradient(px, py, pr * 0.15, px, py, pr);
      grad.addColorStop(0, `rgba(${smokeRgb}, ${alpha})`);
      grad.addColorStop(1, `rgba(${smokeRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = 'rgba(253, 224, 71, 0.28)';
    ctx.beginPath(); ctx.ellipse(35, 60, 22, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#64748b'; roundRectPath(ctx, 45.5, 19, 6.5, 14, 1); ctx.fill();
    ctx.fillStyle = '#94a3b8'; roundRectPath(ctx, 44.5, 17.5, 8.5, 2.4, 0.8); ctx.fill();
    ctx.fillStyle = '#f8fafc'; roundRectPath(ctx, 45.2, 17, 7, 1.2, 0.6); ctx.fill();
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.moveTo(35, 12); ctx.lineTo(12, 58); ctx.lineTo(58, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.beginPath(); ctx.moveTo(35, 14); ctx.lineTo(15, 58); ctx.lineTo(55, 58); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#475569'; roundRectPath(ctx, 14, 54, 42, 4.5, 1); ctx.fill();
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
    ctx.save();
    ctx.shadowColor = 'rgba(253, 224, 71, 0.75)';
    ctx.shadowBlur = 7;
    ctx.fillStyle = '#f59e0b'; roundRectPath(ctx, 20.5, 41, 12, 11, 1); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fef9c3'; ctx.fillRect(21.5, 42, 4.5, 4);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(27, 42, 4.5, 4);
    ctx.fillStyle = '#fde047'; ctx.fillRect(21.5, 47, 4.5, 4);
    ctx.fillStyle = '#fef08a'; ctx.fillRect(27, 47, 4.5, 4);
    ctx.fillStyle = '#2e1103'; roundRectPath(ctx, 37, 41, 10.5, 14.5, 1.2); ctx.fill();
    ctx.strokeStyle = '#22c55e'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(42.2, 46, 2.2, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(42.2, 44, 0.7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.moveTo(35, 8.5); ctx.lineTo(8.5, 56.5); ctx.lineTo(14, 56.5);
    ctx.lineTo(35, 16.5); ctx.lineTo(56, 56.5); ctx.lineTo(61.5, 56.5);
    ctx.closePath(); ctx.fill();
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
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(18.5, 15); ctx.quadraticCurveTo(15.5, 9, 11.5, 5.5);
    ctx.moveTo(14.2, 8.4); ctx.lineTo(10, 9.2);
    ctx.moveTo(16, 10.5); ctx.lineTo(15.8, 4.2);
    ctx.moveTo(24.5, 15); ctx.quadraticCurveTo(28, 9, 33, 5.2);
    ctx.moveTo(28.8, 8.5); ctx.lineTo(33.5, 9.6);
    ctx.moveTo(27, 10.5); ctx.lineTo(28, 3.8);
    ctx.stroke();
    ctx.fillStyle = '#78350f';
    roundRectPath(ctx, 24.8, 38, 4.2, 13, 1.5); ctx.fill();
    roundRectPath(ctx, 40, 38, 4.2, 13, 1.5); ctx.fill();
    ctx.fillStyle = '#92400e';
    roundRectPath(ctx, 19.6, 37, 4.6, 14.5, 1.5); ctx.fill();
    roundRectPath(ctx, 35.8, 37, 4.6, 14.5, 1.5); ctx.fill();
    ctx.fillStyle = '#1e293b';
    roundRectPath(ctx, 19.4, 49.2, 4.9, 2.6, 1); ctx.fill();
    roundRectPath(ctx, 36, 49.2, 4.9, 2.6, 1); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.beginPath(); ctx.ellipse(47.8, 30.8, 3, 2.1, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    ctx.beginPath(); ctx.ellipse(32.5, 34.5, 13.5, 7.8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(253, 230, 138, 0.72)';
    ctx.beginPath(); ctx.ellipse(32.2, 39.5, 8.8, 3.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#92400e';
    roundRectPath(ctx, 18.5, 20.5, 9.5, 15, 4.2); ctx.fill();
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath(); ctx.ellipse(21.5, 32.5, 3.2, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dc2626';
    roundRectPath(ctx, 17.2, 26.2, 11.6, 3.6, 1.6); ctx.fill();
    roundRectPath(ctx, 24.5, 28.5, 3.8, 7, 1.2); ctx.fill();
    ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(21.5, 31.6, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.ellipse(26.8, 16.5, 4.2, 2.2, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.arc(20.5, 19.2, 6.8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(13.8, 21.2, 5.5, 4.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(18.6, 17.8, 1.75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(18, 17.2, 0.6, 0, Math.PI * 2); ctx.fill();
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
    ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 5, 11, 12, 10, 1.4); ctx.fill();
    ctx.fillStyle = '#ef4444'; roundRectPath(ctx, 4, 8.5, 14, 3, 0.9); ctx.fill();
    ctx.fillStyle = '#fde68a'; ctx.fillRect(10.1, 8.5, 1.8, 12.5);
    ctx.fillStyle = '#0284c7'; roundRectPath(ctx, 18.5, 14.5, 10, 6.8, 1.2); ctx.fill();
    ctx.fillStyle = '#38bdf8'; roundRectPath(ctx, 17.8, 12.5, 11.4, 2.4, 0.8); ctx.fill();
    ctx.fillStyle = '#e0f2fe'; ctx.fillRect(22.8, 12.5, 1.4, 8.8);
    ctx.restore();
  }

  function drawLionProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.92, 0.92);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(24, 46.8, 14.5, 2.4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.moveTo(24, 4); ctx.lineTo(27.5, 12.5); ctx.lineTo(20.5, 12.5); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.arc(24, 4.2, 2.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#dc2626';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.2;
    roundRectPath(ctx, 10.5, 12.5, 27, 24, 11.5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(24, 17.5, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff7ed'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(12.5, 21.5); ctx.quadraticCurveTo(16.5, 17.5, 21, 20.5);
    ctx.moveTo(35.5, 21.5); ctx.quadraticCurveTo(31.5, 17.5, 27, 20.5);
    ctx.stroke();
    for (const [ex, px] of [[17.2, 17.6], [30.8, 30.4]]) {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex, 24.2, 3.1, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#1e1b4b'; ctx.beginPath(); ctx.arc(px, 24.2, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.ellipse(24, 28.2, 4.2, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff7ed';
    for (const [cx, cy, cr] of [[14.5, 36.2, 2.7], [19.2, 38.2, 3], [24, 39, 3.2], [28.8, 38.2, 3], [33.5, 36.2, 2.7]]) {
      ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function drawTetTreeProp(ctx, x, y, tier = 3, treeKind = 'mai') {
    ctx.save();
    const scale = 0.68 + tier * 0.085;
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const isDao = treeKind === 'dao';
    const isQuat = treeKind === 'quat';
    const potCol = isDao ? '#0f766e' : '#dc2626';
    const potRim = isDao ? '#14b8a6' : '#ef4444';
    const bLight = isDao ? '#fff1f2' : isQuat ? '#fdba74' : '#fef9c3';
    const bMid = isDao ? '#fecdd3' : isQuat ? '#fb923c' : '#fde047';
    const bDeep = isDao ? '#fb7185' : isQuat ? '#ea580c' : '#f59e0b';
    const cloudCol = isDao ? 'rgba(253,164,175,0.34)' : isQuat ? 'rgba(22,163,74,0.82)' : 'rgba(250,204,21,0.32)';

    // Canopy glow clouds
    for (const [cx, cy, rx, ry] of [[38, 22, 18, 12], [22, 26, 13, 10], [54, 21, 14, 10], [36, 13, 15, 9]]) {
      ctx.fillStyle = cloudCol;
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Sweeping organic bonsai trunk & branches
    ctx.strokeStyle = '#451a03'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(36, 46); ctx.quadraticCurveTo(33, 33, 46, 23); ctx.quadraticCurveTo(56, 16, 66, 15); ctx.stroke();
    ctx.strokeStyle = '#5c2810'; ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(35, 38); ctx.quadraticCurveTo(23, 29, 12, 23);
    ctx.moveTo(40, 29); ctx.quadraticCurveTo(37, 18, 38, 9);
    ctx.stroke();

    // Dense layered blossoms
    const spots = [
      [36, 22], [26, 26], [46, 23], [32, 16], [42, 15], [20, 22], [52, 18], [38, 28],
      [29, 21], [49, 26], [15, 25], [57, 22], [24, 15], [46, 11], [36, 10], [13, 19],
      [61, 16], [21, 29], [42, 29], [31, 12], [53, 13], [18, 15], [65, 19], [28, 31],
      [55, 27], [40, 8], [25, 10], [48, 18], [34, 25], [22, 19]
    ];
    const count = Math.min(spots.length, 10 + tier * 4);
    for (let i = 0; i < count; i++) {
      const [bx, by] = spots[i];
      const col = i % 3 === 0 ? bLight : i % 3 === 1 ? bMid : bDeep;
      ctx.save();
      ctx.shadowColor = col; ctx.shadowBlur = 4;
      ctx.fillStyle = col;
      if (isQuat) {
        ctx.beginPath(); ctx.arc(bx, by, 2.7, 0, Math.PI * 2); ctx.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5;
          ctx.beginPath(); ctx.arc(bx + Math.cos(a) * 1.7, by + Math.sin(a) * 1.7, 1.6, 0, Math.PI * 2); ctx.fill();
        }
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(bx, by, 0.9, 0, Math.PI * 2); ctx.fill();
      }
      ctx.restore();
    }

    if (tier >= 3) {
      ctx.fillStyle = '#dc2626'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 0.6;
      for (const [lx, ly] of [[18, 33], [51, 30], ...(tier >= 4 ? [[34, 30]] : [])]) {
        roundRectPath(ctx, lx, ly, 4.2, 6, 0.7); ctx.fill(); ctx.stroke();
      }
    }

    // Imperial porcelain pot with gold rim & medallion
    ctx.fillStyle = '#15803d';
    ctx.beginPath(); ctx.ellipse(36, 45.5, 13, 2.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = potCol; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(21, 46.5); ctx.lineTo(51, 46.5); ctx.lineTo(46.5, 57.5); ctx.lineTo(25.5, 57.5); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.fillStyle = potRim;
    roundRectPath(ctx, 19, 44.2, 34, 3.1, 1.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.moveTo(36, 49); ctx.lineTo(39.4, 52.4); ctx.lineTo(36, 55.8); ctx.lineTo(32.6, 52.4); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawLionDrumProp(ctx, x, y) {
    drawLionProp(ctx, x, y);
    ctx.save();
    ctx.translate(x + 44, y + 6);
    ctx.scale(0.88, 0.88);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(10, 44); ctx.lineTo(30, 28); ctx.moveTo(32, 44); ctx.lineTo(12, 28); ctx.stroke();
    ctx.fillStyle = '#b91c1c'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(22, 26, 13.5, 11.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef3c7'; ctx.strokeStyle = '#d97706'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.ellipse(19.5, 26, 9.8, 9.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.arc(19.5, 26, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(19.5, 26, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fde68a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(28, 10); ctx.lineTo(17, 21); ctx.stroke();
    ctx.restore();
  }

  function drawTeaProp(ctx, x, y, isLightMode) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.9, 0.9);
    const smokeRgb = isLightMode ? '180, 140, 95' : '254, 243, 199';
    for (const [px, py, pr, a] of [[31, 21, 2.6, 0.36], [32.5, 14, 3.8, 0.24], [34.5, 6, 5, 0.14]]) {
      const grad = ctx.createRadialGradient(px, py, 0.5, px, py, pr);
      grad.addColorStop(0, `rgba(${smokeRgb}, ${a})`);
      grad.addColorStop(1, `rgba(${smokeRgb}, 0)`);
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = '#78350f'; roundRectPath(ctx, 7, 40.5, 44, 3.8, 1.8); ctx.fill();
    ctx.fillStyle = '#15803d'; roundRectPath(ctx, 11, 23, 18, 17.5, 2.4); ctx.fill();
    ctx.fillStyle = '#16a34a'; roundRectPath(ctx, 12.5, 24.5, 15, 14.5, 1.6); ctx.fill();
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(19, 23, 2, 17.5); ctx.fillRect(11, 30.8, 18, 2);
    ctx.fillStyle = '#dc2626';
    ctx.beginPath(); ctx.ellipse(39.5, 34.5, 7.2, 6.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.arc(39.5, 26.8, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawLixiPileProp(ctx, x, y) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(21, 29, 16, 2.2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#b91c1c'; roundRectPath(ctx, 7, 11, 11.5, 16, 1.8); ctx.fill();
    ctx.fillStyle = '#dc2626'; roundRectPath(ctx, 13, 8, 12.5, 18.5, 2); ctx.fill();
    ctx.fillStyle = '#fbbf24'; ctx.beginPath(); ctx.arc(19.2, 15.4, 2.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.arc(31.5, 22.5, 5.2, 0, Math.PI); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath(); ctx.ellipse(31.5, 21.8, 3.4, 2.1, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawActivityRadarPanel(ctx, x, y, w, h, activity, stats, preset, isLightMode, isTet = false, themeId = '') {
    const isReef = themeId === 'reef';
    const isCity = themeId === 'tokyo-rain';
    const palette = isLightMode ? preset.light : preset.dark;
    const rTok = palette.radar;
    const textPrimary = isLightMode ? '#0f172a' : '#f8fafc';
    const textMuted = isLightMode ? '#475569' : '#94a3b8';

    ctx.save();
    roundRectPath(ctx, x, y, w, h, 14);
    ctx.save();
    ctx.clip();

    // Panel background matching card theme
    const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
    if (isLightMode) {
      bgGrad.addColorStop(0, isTet ? '#fff7eb' : isReef ? '#ecfdf9' : isCity ? '#f1f5f9' : '#f0f7ff');
      bgGrad.addColorStop(1, '#ffffff');
    } else if (preset.id === 'mai-vang') {
      bgGrad.addColorStop(0, '#3c090e');
      bgGrad.addColorStop(1, '#1d0508');
    } else if (preset.id === 'dao-xuan') {
      bgGrad.addColorStop(0, '#3a091a');
      bgGrad.addColorStop(1, '#1d060f');
    } else if (preset.id === 'hoi-an') {
      bgGrad.addColorStop(0, '#072924');
      bgGrad.addColorStop(1, '#260d09');
    } else if (isReef) {
      bgGrad.addColorStop(0, preset.id === 'kelp' ? '#071d18' : preset.id === 'coral' ? '#06212f' : '#051b24');
      bgGrad.addColorStop(1, preset.id === 'kelp' ? '#08120e' : '#071219');
    } else if (isCity) {
      bgGrad.addColorStop(0, preset.id === 'izakaya' ? '#160f0f' : preset.id === 'crossing' ? '#07141b' : '#0c1117');
      bgGrad.addColorStop(1, preset.id === 'izakaya' ? '#1f1111' : preset.id === 'crossing' ? '#091318' : '#161412');
    } else if (preset.id === 'evergreen') {
      bgGrad.addColorStop(0, '#0a181f');
      bgGrad.addColorStop(1, '#0d131a');
    } else if (preset.id === 'village') {
      bgGrad.addColorStop(0, '#1a1423');
      bgGrad.addColorStop(1, '#10131d');
    } else {
      bgGrad.addColorStop(0, '#0a162a');
      bgGrad.addColorStop(1, '#0d131f');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(x, y, w, h);

    // Top-right ambient aurora sheen over radar
    const aurGrad = ctx.createRadialGradient(x + w * 0.72, y + 10, 10, x + w * 0.72, y + 25, w * 0.36);
    aurGrad.addColorStop(0, isLightMode ? 'rgba(56, 189, 248, 0.14)' : palette.auroraCanvas[0]);
    aurGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = aurGrad;
    ctx.fillRect(x, y, w, h * 0.75);

    // Center divider between left Activity Overview & right Radar
    const midX = x + w * 0.46;
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.1)' : 'rgba(148, 163, 184, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(midX, y + 20);
    ctx.lineTo(midX, y + h - 20);
    ctx.stroke();

    // --- LEFT COLUMN: Activity Overview Repos + Holiday Summary Chips ---
    const lx = x + 28;
    ctx.font = '700 14px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textPrimary;
    ctx.fillText('Activity overview', lx, y + 36);

    // Snowflake repo bullet
    drawCrystalFlake(ctx, lx + 7, y + 60, 5.5, 0, rTok.bright, 1.3);

    ctx.font = '500 12px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textMuted;
    ctx.fillText('Contributed to', lx + 20, y + 64);

    let repoY = y + 84;
    const repoList = activity.repos.length > 0 ? activity.repos : [`${stats.username}/CommitFX`];
    ctx.font = '600 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    ctx.fillStyle = isLightMode ? (isCity ? '#92400e' : isReef ? '#0f766e' : '#0369a1') : '#60a5fa';
    for (const repo of repoList.slice(0, 3)) {
      const clipped = repo.length > 36 ? `${repo.slice(0, 35)}…` : repo;
      ctx.fillText(clipped, lx + 20, repoY);
      repoY += 18;
    }
    if (activity.moreReposText) {
      ctx.font = '400 11.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = textMuted;
      ctx.fillText(activity.moreReposText, lx + 20, repoY);
    }

    // Bottom left: Compact Summary Chips (Tier + Peak Day)
    const svgs = isTet && root.TetSVGs
      ? root.TetSVGs
      : isReef && root.ReefSVGs
        ? root.ReefSVGs
        : isCity && root.CitySVGs
          ? root.CitySVGs
          : root.NoelSVGs;
    const treeTier = svgs.getTreeTier(stats.totalContributions);
    const chipY = y + h - 42;
    const chipText1 = `${treeTier.name} (Lv.${treeTier.tier})`;
    const chipText2 = stats.peakDay
      ? `Peak: ${stats.peakDay.count} (${stats.peakDay.dateLabel})`
      : `Active: ${stats.activeDays}d`;

    ctx.font = '600 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
    const c1W = ctx.measureText(chipText1).width + 16;
    roundRectPath(ctx, lx, chipY, c1W, 24, 12);
    ctx.fillStyle = isLightMode ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.07)';
    ctx.fill();
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.1)' : 'rgba(255, 255, 255, 0.14)';
    ctx.stroke();
    ctx.fillStyle = rTok.bright;
    ctx.fillText(chipText1, lx + 8, chipY + 15.5);

    const c2X = lx + c1W + 8;
    const c2W = ctx.measureText(chipText2).width + 16;
    if (c2X + c2W < midX - 10) {
      roundRectPath(ctx, c2X, chipY, c2W, 24, 12);
      ctx.fillStyle = isLightMode ? 'rgba(15, 23, 42, 0.05)' : 'rgba(255, 255, 255, 0.07)';
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = textPrimary;
      ctx.fillText(chipText2, c2X + 8, chipY + 15.5);
    }

    // --- RIGHT COLUMN: Aurora Pulse Radar ---
    const rcx = midX + (x + w - midX) / 2;
    const rcy = y + h / 2 + 2;
    const R = 68;

    // Ambient center glow
    const hubGrad = ctx.createRadialGradient(rcx, rcy, 2, rcx, rcy, R * 0.96);
    hubGrad.addColorStop(0, isLightMode ? 'rgba(14, 165, 233, 0.12)' : 'rgba(82, 197, 255, 0.16)');
    hubGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = hubGrad;
    ctx.beginPath(); ctx.arc(rcx, rcy, R * 0.96, 0, Math.PI * 2); ctx.fill();

    // 3 Concentric contour shapes matched to each theme & preset radarVariant
    const rVariant = preset.radarVariant || '';
    if (isCity && rVariant === 'crosswalk') {
      ctx.strokeStyle = rTok.ring;
      ctx.setLineDash([]);
      [0.42, 0.72, 1.0].forEach((frac, idx) => {
        ctx.lineWidth = idx === 2 ? 1.4 : 0.9;
        const half = R * frac;
        roundRectPath(ctx, rcx - half, rcy - half, half * 2, half * 2, idx === 2 ? 9 : 4);
        ctx.stroke();
      });
    } else if (isCity && rVariant === 'kumiko') {
      ctx.strokeStyle = rTok.ring;
      ctx.setLineDash([]);
      [0.4, 0.7, 1.0].forEach((frac, idx) => {
        ctx.lineWidth = idx === 2 ? 1.4 : 0.95;
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3 - Math.PI / 6;
          const ox = rcx + Math.cos(a) * R * frac;
          const oy = rcy + Math.sin(a) * R * frac;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.stroke();
      });
    } else if (isCity) {
      ctx.strokeStyle = rTok.ring;
      ctx.setLineDash([]);
      [0.4, 0.7, 1.0].forEach((frac, idx) => {
        ctx.lineWidth = idx === 2 ? 1.4 : 0.95;
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4 + Math.PI / 8;
          const ox = rcx + Math.cos(a) * R * frac;
          const oy = rcy + Math.sin(a) * R * frac;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.stroke();
      });
    } else if (isReef && rVariant === 'atoll') {
      ctx.strokeStyle = rTok.ring;
      ctx.setLineDash([]);
      [0.38, 0.7, 1.0].forEach((frac, idx) => {
        ctx.lineWidth = idx === 2 ? 1.3 : 0.95;
        ctx.beginPath();
        for (let i = 0; i <= 48; i++) {
          const a = (i * Math.PI * 2) / 48;
          const wave = Math.sin(a * (idx === 1 ? 6 : 8)) * (idx === 2 ? 2.4 : 1.6);
          const rr = R * frac + wave;
          const ox = rcx + Math.cos(a) * rr;
          const oy = rcy + Math.sin(a) * rr;
          if (i === 0) ctx.moveTo(ox, oy);
          else ctx.lineTo(ox, oy);
        }
        ctx.closePath();
        ctx.stroke();
      });
    } else if (isReef && rVariant === 'nautilus') {
      ctx.strokeStyle = rTok.ring;
      ctx.setLineDash([]);
      ctx.lineWidth = 1.25;
      ctx.beginPath(); ctx.arc(rcx, rcy, R, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(rcx, rcy, R * 0.72, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = rTok.bright;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      for (let t = 0; t <= 120; t++) {
        const ang = t * 0.14;
        const rr = (R * 0.94) * Math.exp(-0.022 * (120 - t));
        const sx = rcx + Math.cos(ang) * rr;
        const sy = rcy + Math.sin(ang) * rr;
        if (t === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.stroke();
    } else {
      ctx.strokeStyle = rTok.ring;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3.5]);
      ctx.beginPath(); ctx.arc(rcx, rcy, R * 0.34, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([3, 4]);
      ctx.beginPath(); ctx.arc(rcx, rcy, R * 0.67, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath(); ctx.arc(rcx, rcy, R, 0, Math.PI * 2); ctx.stroke();
    }

    // Diagonal hairlines
    const diag = R * 0.7071;
    ctx.strokeStyle = rTok.ring;
    ctx.lineWidth = 0.85;
    ctx.setLineDash([2, 5]);
    ctx.beginPath();
    ctx.moveTo(rcx - diag, rcy - diag); ctx.lineTo(rcx + diag, rcy + diag);
    ctx.moveTo(rcx + diag, rcy - diag); ctx.lineTo(rcx - diag, rcy + diag);
    ctx.stroke();
    ctx.setLineDash([]);

    // Outer ring ticks: Ngọc Lũ sawtooth + 8 Chim Lạc birds (Tet) vs 15-degree compass ticks (Noel)
    if (isTet) {
      ctx.strokeStyle = rTok.ring;
      ctx.lineWidth = 0.95;
      for (let i = 0; i < 36; i++) {
        const a1 = (i * 10 * Math.PI) / 180;
        const aMid = ((i * 10 + 5) * Math.PI) / 180;
        const a2 = ((i * 10 + 10) * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(rcx + Math.cos(a1) * (R - 5), rcy + Math.sin(a1) * (R - 5));
        ctx.lineTo(rcx + Math.cos(aMid) * (R + 1.5), rcy + Math.sin(aMid) * (R + 1.5));
        ctx.lineTo(rcx + Math.cos(a2) * (R - 5), rcy + Math.sin(a2) * (R - 5));
        ctx.stroke();
      }
      // 8 Stylized Đông Sơn Chim Lạc along mid-ring
      ctx.fillStyle = rTok.bright;
      ctx.globalAlpha = 0.48;
      for (let i = 0; i < 8; i++) {
        const deg = i * 45 + 22.5;
        const rad = (deg * Math.PI) / 180;
        const bx = rcx + Math.cos(rad) * (R * 0.67);
        const by = rcy + Math.sin(rad) * (R * 0.67);
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(rad + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(-5.5, 0); ctx.lineTo(-1.8, -1.1); ctx.lineTo(0.9, -3.8);
        ctx.lineTo(2, -1); ctx.lineTo(6, 0); ctx.lineTo(2, 1);
        ctx.lineTo(0.4, 3); ctx.lineTo(-1.4, 1); ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    } else {
      for (let deg = 0; deg < 360; deg += 15) {
        if (deg % 90 === 0) continue;
        const rad = (deg * Math.PI) / 180;
        const isMajor = deg % 45 === 0;
        const innerR = R - (isMajor ? 5 : 2.6);
        ctx.strokeStyle = isMajor ? rTok.axis : rTok.ring;
        ctx.lineWidth = isMajor ? 1.15 : 0.85;
        ctx.beginPath();
        ctx.moveTo(rcx + Math.cos(rad) * innerR, rcy + Math.sin(rad) * innerR);
        ctx.lineTo(rcx + Math.cos(rad) * R, rcy + Math.sin(rad) * R);
        ctx.stroke();
      }
    }

    // 2-Layer Sweeping Aurora Radar Beam (frozen at a dramatic upper-right angle!)
    const rayAngle = -Math.PI / 4; // 45 deg top-right
    const sweepSpan = (68 * Math.PI) / 180;
    const sweepGrad = ctx.createLinearGradient(
      rcx + Math.cos(rayAngle) * R,
      rcy + Math.sin(rayAngle) * R,
      rcx + Math.cos(rayAngle - sweepSpan) * R,
      rcy + Math.sin(rayAngle - sweepSpan) * R
    );
    sweepGrad.addColorStop(0, isLightMode ? 'rgba(14, 165, 233, 0.28)' : palette.auroraCanvas[0]);
    sweepGrad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sweepGrad;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.arc(rcx, rcy, R, rayAngle - sweepSpan, rayAngle);
    ctx.closePath();
    ctx.fill();

    // Crisp leading scanner ray + glowing tip dot
    ctx.save();
    ctx.shadowColor = rTok.primary;
    ctx.shadowBlur = 7;
    ctx.strokeStyle = rTok.bright;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy);
    ctx.lineTo(rcx + Math.cos(rayAngle) * R, rcy + Math.sin(rayAngle) * R);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(rcx + Math.cos(rayAngle) * R, rcy + Math.sin(rayAngle) * R, 2.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4 Main Axes
    ctx.strokeStyle = rTok.axis;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(rcx, rcy - R); ctx.lineTo(rcx, rcy + R);
    ctx.moveTo(rcx - R, rcy); ctx.lineTo(rcx + R, rcy);
    ctx.stroke();

    // Real Data Polygon
    const ptTop = [rcx, rcy - Math.max(4, R * activity.ratios.top)];
    const ptRight = [rcx + Math.max(4, R * activity.ratios.right), rcy];
    const ptBottom = [rcx, rcy + Math.max(4, R * activity.ratios.bottom)];
    const ptLeft = [rcx - Math.max(4, R * activity.ratios.left), rcy];

    const polyGrad = ctx.createRadialGradient(rcx, rcy, 4, rcx, rcy, R);
    polyGrad.addColorStop(0, isLightMode ? 'rgba(14, 165, 233, 0.34)' : palette.auroraCanvas[0]);
    polyGrad.addColorStop(1, isLightMode ? 'rgba(14, 165, 233, 0.14)' : palette.auroraCanvas[1]);

    ctx.save();
    ctx.shadowColor = rTok.primary;
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.moveTo(ptTop[0], ptTop[1]);
    ctx.lineTo(ptRight[0], ptRight[1]);
    ctx.lineTo(ptBottom[0], ptBottom[1]);
    ctx.lineTo(ptLeft[0], ptLeft[1]);
    ctx.closePath();
    ctx.fillStyle = polyGrad;
    ctx.fill();
    ctx.strokeStyle = rTok.bright;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.restore();

    // Active vertex crystal star beacons + traveling pulse dot
    const vertices = [
      { pt: ptTop, ratio: activity.ratios.top },
      { pt: ptRight, ratio: activity.ratios.right },
      { pt: ptBottom, ratio: activity.ratios.bottom },
      { pt: ptLeft, ratio: activity.ratios.left }
    ];
    for (const v of vertices) {
      if (v.ratio <= 0.08) continue;
      const [vx, vy] = v.pt;
      // Mid-axis energy pulse orb
      const mx = rcx + (vx - rcx) * 0.52;
      const my = rcy + (vy - rcy) * 0.52;
      ctx.save();
      ctx.shadowColor = rTok.accent;
      ctx.shadowBlur = 6;
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(mx, my, 2.2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      // Vertex halo + 4-point star
      ctx.save();
      ctx.fillStyle = rTok.primary;
      ctx.globalAlpha = 0.35;
      ctx.beginPath(); ctx.arc(vx, vy, v.ratio > 0.45 ? 8 : 6, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
      ctx.shadowColor = rTok.primary;
      ctx.shadowBlur = 7;
      drawStar4(ctx, vx, vy, v.ratio > 0.45 ? 5.6 : 4.2, 1.8, '#ffffff', rTok.bright);
      ctx.restore();
    }

    // Center hub: Đông Sơn 12-ray Sun Star (Tet) vs Crystalline frost core (Noel)
    if (isTet) {
      ctx.fillStyle = rTok.bright;
      for (let i = 0; i < 12; i++) {
        const a = (i * 30 * Math.PI) / 180;
        const aL = ((i * 30 - 11) * Math.PI) / 180;
        const aR = ((i * 30 + 11) * Math.PI) / 180;
        ctx.beginPath();
        ctx.moveTo(rcx + Math.cos(aL) * 4, rcy + Math.sin(aL) * 4);
        ctx.lineTo(rcx + Math.cos(a) * 11, rcy + Math.sin(a) * 11);
        ctx.lineTo(rcx + Math.cos(aR) * 4, rcy + Math.sin(aR) * 4);
        ctx.closePath();
        ctx.fill();
      }
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(rcx, rcy, 4, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    } else {
      drawCrystalFlake(ctx, rcx, rcy, 5, 0, rTok.bright, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(rcx, rcy, 2.2, 0, Math.PI * 2); ctx.fill();
    }

    // Axis labels + percentages
    ctx.textAlign = 'center';
    ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textMuted;
    ctx.fillText('Code review', rcx, rcy - R - 10);
    if (activity.pct.top) {
      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = textPrimary;
      ctx.fillText(activity.pct.top, rcx, rcy - R - 23);
    }

    ctx.textAlign = 'left';
    ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = textMuted;
    ctx.fillText('Issues', rcx + R + 10, rcy + 4);
    if (activity.pct.right) {
      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = textPrimary;
      ctx.fillText(activity.pct.right, rcx + R + 10, rcy - 9);
    }

    ctx.textAlign = 'center';
    if (activity.pct.bottom) {
      ctx.font = '700 11px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = textPrimary;
      ctx.fillText(activity.pct.bottom, rcx, rcy + R + 15);
      ctx.font = '500 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = textMuted;
      ctx.fillText('Pull requests', rcx, rcy + R + 28);
    } else {
      ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = textMuted;
      ctx.fillText('Pull requests', rcx, rcy + R + 16);
    }

    ctx.textAlign = 'right';
    if (activity.pct.left) {
      ctx.font = '700 12px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = textPrimary;
      ctx.fillText(activity.pct.left, rcx - R - 10, rcy - 1);
      ctx.font = '500 10.5px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = textMuted;
      ctx.fillText('Commits', rcx - R - 10, rcy + 13);
    } else {
      ctx.font = '500 11px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = textMuted;
      ctx.fillText('Commits', rcx - R - 10, rcy + 4);
    }

    ctx.textAlign = 'left';
    ctx.restore();

    // Panel border
    roundRectPath(ctx, x + 0.5, y + 0.5, w - 1, h - 1, 14);
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.14)' : 'rgba(148, 163, 184, 0.24)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  function exportSnapshotPNG(stage, settings, isLightMode) {
    const theme = root.ThemeRegistry.get(settings.theme);
    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    if (!preset || !stage) {
      return Promise.resolve({ ok: false, error: 'Could not find a contribution graph on this page.' });
    }

    const themeId = theme ? theme.id : 'noel';
    const isTet = themeId === 'tet';
    const isReef = themeId === 'reef';
    const isCity = themeId === 'tokyo-rain';
    const palette = isLightMode ? preset.light : preset.dark;
    const stats = root.StatsParser.parseGraphStats(stage);
    const matrix = extractMatrix(stage);
    const activity = settings.showRadarFX ? parseActivityOverview() : null;

    const W = 900;
    const TOP_H = 294;
    const GAP_H = 12;
    const RADAR_H = 216;
    const FOOTER_H = activity ? 24 : 0;
    const H = activity ? TOP_H + GAP_H + RADAR_H + FOOTER_H : TOP_H;
    const DPR = 2;

    const canvas = document.createElement('canvas');
    canvas.width = W * DPR;
    canvas.height = H * DPR;
    const ctx = canvas.getContext('2d');
    ctx.scale(DPR, DPR);

    // Subtle outer canvas backdrop when capturing both stacked cards
    if (activity) {
      ctx.fillStyle = isLightMode ? '#f6f8fa' : (isTet ? '#0d0707' : isReef ? '#041218' : isCity ? '#090c10' : '#090d14');
      ctx.fillRect(0, 0, W, H);
    }

    // ==================== TOP CARD: CONTRIBUTION DIORAMA ====================
    roundRectPath(ctx, 0, 0, W, TOP_H, 16);
    ctx.save();
    ctx.clip();

    const bgGrad = ctx.createLinearGradient(0, 0, 0, TOP_H);
    if (isLightMode) {
      if (preset.id === 'mai-vang') {
        bgGrad.addColorStop(0, '#fff6e8'); bgGrad.addColorStop(0.68, '#fffdf9'); bgGrad.addColorStop(1, '#fef3c7');
      } else if (preset.id === 'dao-xuan') {
        bgGrad.addColorStop(0, '#fff0f3'); bgGrad.addColorStop(0.68, '#fffbfc'); bgGrad.addColorStop(1, '#ffe4e6');
      } else if (preset.id === 'hoi-an') {
        bgGrad.addColorStop(0, '#ecfdf5'); bgGrad.addColorStop(0.68, '#fffdf8'); bgGrad.addColorStop(1, '#fef3c7');
      } else {
        bgGrad.addColorStop(0, '#eaf5ff'); bgGrad.addColorStop(0.65, '#f8fafc'); bgGrad.addColorStop(1, '#e2eef8');
      }
    } else if (preset.id === 'mai-vang') {
      bgGrad.addColorStop(0, '#4f0b12'); bgGrad.addColorStop(0.5, '#27050a'); bgGrad.addColorStop(1, '#420e09');
    } else if (preset.id === 'dao-xuan') {
      bgGrad.addColorStop(0, '#480b20'); bgGrad.addColorStop(0.5, '#240712'); bgGrad.addColorStop(1, '#3c0c18');
    } else if (preset.id === 'hoi-an') {
      bgGrad.addColorStop(0, '#07332c'); bgGrad.addColorStop(0.46, '#101e1c'); bgGrad.addColorStop(1, '#45150c');
    } else if (isReef) {
      if (preset.id === 'coral') {
        bgGrad.addColorStop(0, '#072c3a'); bgGrad.addColorStop(0.58, '#091d2b'); bgGrad.addColorStop(1, '#1e1c28');
      } else if (preset.id === 'kelp') {
        bgGrad.addColorStop(0, '#09241e'); bgGrad.addColorStop(0.58, '#071716'); bgGrad.addColorStop(1, '#122116');
      } else {
        bgGrad.addColorStop(0, '#06212c'); bgGrad.addColorStop(0.58, '#05161f'); bgGrad.addColorStop(1, '#072228');
      }
    } else if (isCity) {
      if (preset.id === 'crossing') {
        bgGrad.addColorStop(0, '#061218'); bgGrad.addColorStop(0.62, '#0b161e'); bgGrad.addColorStop(1, '#0d2129');
      } else if (preset.id === 'izakaya') {
        bgGrad.addColorStop(0, '#161010'); bgGrad.addColorStop(0.62, '#141212'); bgGrad.addColorStop(1, '#241310');
      } else {
        bgGrad.addColorStop(0, '#0b1016'); bgGrad.addColorStop(0.62, '#10151c'); bgGrad.addColorStop(1, '#1d1610');
      }
    } else if (preset.id === 'evergreen') {
      bgGrad.addColorStop(0, '#0a1c22'); bgGrad.addColorStop(0.58, '#0d141c'); bgGrad.addColorStop(1, '#10242c');
    } else if (preset.id === 'village') {
      bgGrad.addColorStop(0, '#1e1627'); bgGrad.addColorStop(0.58, '#10131e'); bgGrad.addColorStop(1, '#251a15');
    } else {
      bgGrad.addColorStop(0, '#091a34'); bgGrad.addColorStop(0.58, '#0d1422'); bgGrad.addColorStop(1, '#11253f');
    }
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, TOP_H);

    // 2-Ribbon Aurora Borealis glow (Noel) OR Rotating Đông Sơn Sunburst watermark (Tet)
    if (settings.showAurora) {
      const [c1, c2] = palette.auroraCanvas || ['rgba(56, 189, 248, 0.3)', 'rgba(103, 232, 249, 0.2)'];
      const g1 = ctx.createRadialGradient(W * 0.5, TOP_H * 0.44, 12, W * 0.5, TOP_H * 0.44, W * 0.44);
      g1.addColorStop(0, c1);
      g1.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, W, TOP_H);

      if (isTet) {
        ctx.save();
        ctx.globalAlpha = isLightMode ? 0.08 : 0.12;
        ctx.strokeStyle = palette.sunColor || '#fde047';
        ctx.fillStyle = palette.sunColor || '#fde047';
        const dcx = W / 2;
        const dcy = TOP_H * 0.48;
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(dcx, dcy, 38, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(dcx, dcy, 118, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.arc(dcx, dcy, 146, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 12; i++) {
          const a = (i * 30 * Math.PI) / 180;
          const aL = ((i * 30 - 9) * Math.PI) / 180;
          const aR = ((i * 30 + 9) * Math.PI) / 180;
          ctx.beginPath();
          ctx.moveTo(dcx + Math.cos(aL) * 40, dcy + Math.sin(aL) * 40);
          ctx.lineTo(dcx + Math.cos(a) * 96, dcy + Math.sin(a) * 96);
          ctx.lineTo(dcx + Math.cos(aR) * 40, dcy + Math.sin(aR) * 40);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      } else if (isReef) {
        // Diagonal underwater sunlight caustic beams
        ctx.save();
        [80, 290, 520, 720].forEach((rx) => {
          const rg = ctx.createLinearGradient(rx, 0, rx + 70, TOP_H);
          rg.addColorStop(0, isLightMode ? 'rgba(255,255,255,0.4)' : 'rgba(94, 234, 212, 0.16)');
          rg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.moveTo(rx, 0);
          ctx.lineTo(rx + 96, 0);
          ctx.lineTo(rx + 180, TOP_H);
          ctx.lineTo(rx + 46, TOP_H);
          ctx.closePath();
          ctx.fill();
        });
        ctx.restore();
      } else {
        const g2 = ctx.createRadialGradient(W * 0.74, 14, 10, W * 0.74, 28, W * 0.38);
        g2.addColorStop(0, c2);
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, W, 155);
      }
    }

    // Subtle twinkling stars (dark mode)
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

    // Roofline (Tet swaying lanterns OR Noel snow overhang & fairy lights)
    if (settings.showLights) {
      if (isTet) {
        ctx.strokeStyle = isLightMode ? 'rgba(180, 83, 9, 0.5)' : 'rgba(253, 224, 71, 0.5)';
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(0, 5);
        for (let x = 0; x < W; x += 150) {
          ctx.quadraticCurveTo(x + 75, 16, x + 150, 5);
        }
        ctx.stroke();

        for (let i = 0; i < 12; i++) {
          const lx = 36 + i * 75;
          const color = preset.bulbs[i % preset.bulbs.length];
          if (i % 2 === 0) {
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 10;
            ctx.fillStyle = color;
            ctx.beginPath(); ctx.ellipse(lx, 14, 6.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
            ctx.shadowBlur = 0;
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.ellipse(lx, 14, 1.8, 4.1, 0, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#fde047';
            ctx.fillRect(lx - 3, 8, 6, 1.6);
            ctx.fillRect(lx - 2.6, 18.6, 5.2, 1.5);
            ctx.strokeStyle = '#ef4444';
            ctx.lineWidth = 1.2;
            ctx.beginPath(); ctx.moveTo(lx, 20); ctx.lineTo(lx, 24.5); ctx.stroke();
            ctx.restore();
          } else {
            ctx.save();
            ctx.shadowColor = color;
            ctx.shadowBlur = 8;
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(lx, 11, 2.2, 0, Math.PI * 2); ctx.fill();
            ctx.restore();
          }
        }
      } else {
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
    }

    // Header: @username · year · total contributions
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

    // Contribution Grid
    const numCols = Math.min(matrix.length, 54);
    const cellSize = 12.5;
    const gap = 3.2;
    const gridW = numCols * (cellSize + gap) - gap;
    const startX = Math.max(34, Math.round((W - gridW) / 2));
    const startY = 86;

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

    for (let c = 0; c < numCols; c++) {
      const col = matrix[c] || [];
      for (let r = 0; r < 7; r++) {
        const item = col[r];
        if (!item) continue;
        const cx = startX + c * (cellSize + gap);
        const cy = startY + r * (cellSize + gap);
        const isSpecial = isTet
          ? Boolean(root.TetSVGs && root.TetSVGs.isLunarNewYearDate(item.date))
          : isReef
            ? Boolean(root.ReefSVGs && root.ReefSVGs.isReefSpecialDate(item.date))
            : isCity
              ? Boolean(root.CitySVGs && root.CitySVGs.isCitySpecialDate(item.date))
              : (item.date.endsWith('-12-24') || item.date.endsWith('-12-25'));
        drawCellArtwork(ctx, cx, cy, cellSize, preset.id, item.level, isSpecial, palette, isTet, themeId);
      }
    }

    // Ambient particles over top card (Tet blossom petals & gold motes OR Noel 3-layer snow)
    if (settings.snowDensity !== 'off') {
      const isHeavy = settings.snowDensity === 'heavy';
      const rand = (seed) => {
        const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
        return x - Math.floor(x);
      };

      if (isTet) {
        const pColors = preset.petalColors || ['#fde047', '#fbbf24', '#fef08a'];
        const petalCount = isHeavy ? 84 : 32;
        const moteCount = isHeavy ? 52 : 20;
        const floatCount = isHeavy ? 28 : 12;

        for (let i = 0; i < moteCount; i++) {
          const mx = rand(i * 3.1 + 11) * (W - 20) + 10;
          const my = rand(i * 5.7 + 22) * (TOP_H - 30) + 12;
          const mr = 0.7 + rand(i * 7.3 + 33) * 1.1;
          const a = 0.3 + rand(i * 2.9 + 44) * 0.48;
          ctx.fillStyle = isLightMode ? `rgba(217, 119, 6, ${(a * 0.65).toFixed(2)})` : `rgba(254, 240, 138, ${a.toFixed(2)})`;
          ctx.beginPath(); ctx.arc(mx, my, mr, 0, Math.PI * 2); ctx.fill();
        }

        // Upward Sky Lanterns & Mini Red Lì Xì Envelopes
        for (let i = 0; i < floatCount; i++) {
          const fx = rand(i * 5.9 + 301) * (W - 40) + 20;
          const fy = rand(i * 7.1 + 312) * (TOP_H - 44) + 18;
          const fs = 4.6 + rand(i * 3.3 + 323) * 3.2;
          ctx.save();
          ctx.translate(fx, fy);
          ctx.globalAlpha = 0.55 + rand(i * 2.1 + 334) * 0.35;
          if (i % 2 === 0) {
            ctx.fillStyle = '#f97316';
            ctx.fillRect(-fs * 0.5, -fs * 0.65, fs, fs * 1.3);
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(0, fs * 0.2, fs * 0.28, 0, Math.PI * 2); ctx.fill();
          } else {
            ctx.rotate((rand(i * 4.7 + 345) - 0.5) * 0.35);
            ctx.fillStyle = '#ef4444'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 0.7;
            ctx.fillRect(-fs * 0.5, -fs * 0.7, fs, fs * 1.4);
            ctx.strokeRect(-fs * 0.5, -fs * 0.7, fs, fs * 1.4);
            ctx.fillStyle = '#fef08a';
            ctx.beginPath(); ctx.arc(0, -fs * 0.05, fs * 0.2, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }

        // 4x Dense 5-petal blossoms & tumbling petals
        for (let i = 0; i < petalCount; i++) {
          const px = rand(i * 4.3 + 111) * (W - 24) + 12;
          const py = rand(i * 6.1 + 122) * (TOP_H - 34) + 14;
          const pr = 2.0 + rand(i * 8.9 + 133) * 2.0;
          const rot = rand(i * 2.7 + 144) * Math.PI * 2;
          ctx.save();
          ctx.translate(px, py);
          ctx.rotate(rot);
          ctx.globalAlpha = 0.55 + rand(i * 3.7 + 155) * 0.38;
          ctx.fillStyle = pColors[i % pColors.length];
          if (i % 2 === 0) {
            for (let k = 0; k < 5; k++) {
              const a = (k * Math.PI * 2) / 5;
              ctx.beginPath();
              ctx.arc(Math.cos(a) * pr * 0.52, Math.sin(a) * pr * 0.52, pr * 0.45, 0, Math.PI * 2);
              ctx.fill();
            }
          } else {
            ctx.beginPath(); ctx.ellipse(0, 0, pr * 1.25, pr * 0.72, 0, 0, Math.PI * 2); ctx.fill();
          }
          ctx.restore();
        }
        ctx.globalAlpha = 1;
      } else if (isReef) {
        // Rising bioluminescent bubbles
        const bubbleCount = isHeavy ? 64 : 26;
        for (let i = 0; i < bubbleCount; i++) {
          const bx = rand(i * 4.7 + 12) * (W - 28) + 14;
          const by = rand(i * 7.3 + 29) * (TOP_H - 36) + 14;
          const br = 1.1 + rand(i * 3.1 + 41) * 2.8;
          ctx.strokeStyle = isLightMode ? 'rgba(13, 148, 136, 0.42)' : 'rgba(153, 246, 228, 0.52)';
          ctx.lineWidth = 0.9;
          ctx.beginPath(); ctx.arc(bx, by, br, 0, Math.PI * 2); ctx.stroke();
          ctx.fillStyle = 'rgba(255,255,255,0.6)';
          ctx.beginPath(); ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.25, 0, Math.PI * 2); ctx.fill();
        }
      } else if (isCity) {
        // Slanted rain streaks
        const dropCount = isHeavy ? 80 : 32;
        ctx.strokeStyle = isLightMode ? 'rgba(51, 65, 85, 0.34)' : 'rgba(203, 213, 225, 0.28)';
        ctx.lineWidth = isLightMode ? 1.1 : 0.9;
        for (let i = 0; i < dropCount; i++) {
          const rx = rand(i * 6.1 + 17) * W;
          const ry = rand(i * 3.7 + 23) * (TOP_H - 24);
          const len = 10 + rand(i * 5.3 + 41) * 14;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 4, ry + len);
          ctx.stroke();
        }
      } else {
        const snowRgb = isLightMode ? '92, 146, 214' : '244, 248, 255';
        const dustCount = isHeavy ? 88 : 34;
        const glowCount = isHeavy ? 76 : 28;
        const crystalCount = isHeavy ? 26 : 8;

        for (let i = 0; i < dustCount; i++) {
          const fx = rand(i * 3.1 + 1) * (W - 16) + 8;
          const fy = rand(i * 5.7 + 2) * (TOP_H - 28) + 10;
          const fr = 0.6 + rand(i * 7.3 + 3) * 0.9;
          const alpha = 0.25 + rand(i * 2.9 + 4) * 0.4;
          ctx.fillStyle = `rgba(${snowRgb}, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let i = 0; i < glowCount; i++) {
          const fx = rand(i * 4.3 + 101) * (W - 16) + 8;
          const fy = rand(i * 6.1 + 102) * (TOP_H - 28) + 10;
          const fr = 1.15 + rand(i * 8.9 + 103) * 1.45;
          const alpha = 0.45 + rand(i * 3.7 + 104) * 0.45;
          if (!isLightMode) {
            ctx.fillStyle = `rgba(${snowRgb}, ${(alpha * 0.24).toFixed(2)})`;
            ctx.beginPath();
            ctx.arc(fx, fy, fr * 2, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.fillStyle = `rgba(${snowRgb}, ${alpha.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }

        for (let i = 0; i < crystalCount; i++) {
          const fx = rand(i * 5.3 + 201) * (W - 24) + 12;
          const fy = rand(i * 7.9 + 202) * (TOP_H - 34) + 14;
          const fr = 2.6 + rand(i * 9.1 + 203) * 2.1;
          const rot = rand(i * 2.3 + 204) * Math.PI * 2;
          const alpha = 0.55 + rand(i * 4.1 + 205) * 0.35;
          drawCrystalFlake(ctx, fx, fy, fr, rot, `rgba(${snowRgb}, ${alpha.toFixed(2)})`, 1.0);
        }
      }
    }

    // Bottom Scenic Ground + Diorama Props
    if (settings.showDiorama) {
      const scene = settings.dioramaScene || 'full';

      if (isTet) {
        const baseFill = isLightMode ? '#991b1b' : '#4a0b10';
        const gold = isLightMode ? '#d97706' : '#fbbf24';
        ctx.fillStyle = baseFill;
        ctx.fillRect(0, TOP_H - 16, W, 16);
        ctx.strokeStyle = gold;
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(0, TOP_H - 16); ctx.lineTo(W, TOP_H - 16); ctx.stroke();
        for (let px = 30; px < W - 20; px += 42) {
          ctx.fillStyle = gold;
          ctx.fillRect(px, TOP_H - 16, 2, 16);
        }

        const treeTier = root.TetSVGs.getTreeTier(stats.totalContributions);
        const treeH = Math.round(62 * (0.68 + treeTier.tier * 0.085));

        if (scene === 'lion' || scene === 'rudolph') {
          drawLionProp(ctx, 18, TOP_H - 50);
          drawTetTreeProp(ctx, 70, TOP_H - treeH + 1, treeTier.tier, preset.treeKind);
          drawLixiPileProp(ctx, W - 64, TOP_H - 33);
        } else if (scene === 'tea' || scene === 'cabin') {
          drawTetTreeProp(ctx, 20, TOP_H - treeH + 1, treeTier.tier, preset.treeKind);
          drawTeaProp(ctx, W - 122, TOP_H - 46, isLightMode);
          drawLixiPileProp(ctx, W - 62, TOP_H - 33);
        } else if (scene === 'minimal' || scene === 'classic') {
          drawTetTreeProp(ctx, 20, TOP_H - treeH + 1, treeTier.tier, preset.treeKind);
          drawLixiPileProp(ctx, W - 62, TOP_H - 33);
        } else {
          drawTetTreeProp(ctx, 22, TOP_H - treeH + 1, treeTier.tier, preset.treeKind);
          drawLionDrumProp(ctx, W - 162, TOP_H - 50);
          drawLixiPileProp(ctx, W - 62, TOP_H - 33);
        }
      } else if (isReef) {
        // Rolling abyssal seabed floor
        ctx.fillStyle = isLightMode ? '#99f6e4' : '#092a35';
        ctx.beginPath();
        ctx.moveTo(0, TOP_H - 18);
        ctx.quadraticCurveTo(W * 0.25, TOP_H - 28, W * 0.5, TOP_H - 16);
        ctx.quadraticCurveTo(W * 0.78, TOP_H - 8, W, TOP_H - 20);
        ctx.lineTo(W, TOP_H); ctx.lineTo(0, TOP_H); ctx.closePath(); ctx.fill();
        ctx.fillStyle = isLightMode ? '#ccfbf1' : '#051a22';
        ctx.beginPath();
        ctx.moveTo(0, TOP_H - 12);
        ctx.quadraticCurveTo(W * 0.28, TOP_H - 20, W * 0.56, TOP_H - 12);
        ctx.quadraticCurveTo(W * 0.82, TOP_H - 6, W, TOP_H - 14);
        ctx.lineTo(W, TOP_H); ctx.lineTo(0, TOP_H); ctx.closePath(); ctx.fill();
      } else if (isCity) {
        // Wet-asphalt strip mirroring active column intensity
        ctx.fillStyle = isLightMode ? 'rgba(148, 163, 184, 0.36)' : 'rgba(11, 15, 20, 0.92)';
        ctx.fillRect(0, TOP_H - 26, W, 26);
        ctx.strokeStyle = isLightMode ? 'rgba(51, 65, 85, 0.42)' : 'rgba(245, 158, 11, 0.34)';
        ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(0, TOP_H - 26); ctx.lineTo(W, TOP_H - 26); ctx.stroke();
        for (let c = 0; c < numCols; c++) {
          const col = matrix[c] || [];
          let maxLv = 0;
          col.forEach((cell) => { if (cell && cell.level > maxLv) maxLv = cell.level; });
          if (maxLv > 0) {
            const rx = startX + c * (cellSize + gap);
            const rCol = maxLv >= 4 ? (palette.radar?.primary || palette.levels[3]) : palette.levels[maxLv];
            const rg = ctx.createLinearGradient(0, TOP_H - 26, 0, TOP_H);
            rg.addColorStop(0, rCol);
            rg.addColorStop(1, 'rgba(0,0,0,0)');
            ctx.save();
            ctx.globalAlpha = 0.2 + maxLv * 0.14;
            ctx.fillStyle = rg;
            ctx.fillRect(rx, TOP_H - 25, cellSize, 25);
            ctx.restore();
          }
        }
      } else {
        ctx.fillStyle = isLightMode ? 'rgba(125, 211, 252, 0.34)' : 'rgba(186, 230, 253, 0.28)';
        ctx.beginPath();
        ctx.moveTo(0, TOP_H - 15);
        ctx.quadraticCurveTo(W * 0.2, TOP_H - 28, W * 0.42, TOP_H - 16);
        ctx.quadraticCurveTo(W * 0.7, TOP_H - 6, W, TOP_H - 20);
        ctx.lineTo(W, TOP_H);
        ctx.lineTo(0, TOP_H);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = isLightMode ? 'rgba(241, 245, 249, 0.96)' : 'rgba(241, 245, 249, 0.9)';
        ctx.beginPath();
        ctx.moveTo(0, TOP_H - 11);
        ctx.quadraticCurveTo(W * 0.25, TOP_H - 22, W * 0.52, TOP_H - 12);
        ctx.quadraticCurveTo(W * 0.78, TOP_H - 4, W, TOP_H - 15);
        ctx.lineTo(W, TOP_H);
        ctx.lineTo(0, TOP_H);
        ctx.closePath();
        ctx.fill();

        const treeTier = root.NoelSVGs.getTreeTier(stats.totalContributions);
        const treeH = Math.round(34 * (0.92 + treeTier.tier * 0.14));

        if (scene === 'cabin') {
          drawCabinProp(ctx, 16, TOP_H - 52, isLightMode);
          drawTreeProp(ctx, 74, TOP_H - treeH - 3, treeTier.tier);
          drawGiftPileProp(ctx, W - 64, TOP_H - 28);
        } else if (scene === 'rudolph') {
          drawRudolphProp(ctx, 14, TOP_H - 51);
          drawTreeProp(ctx, 68, TOP_H - treeH - 3, treeTier.tier);
          drawGiftPileProp(ctx, W - 64, TOP_H - 28);
        } else if (scene === 'classic') {
          drawSnowmanProp(ctx, 16, TOP_H - 48);
          drawTreeProp(ctx, 62, TOP_H - treeH - 3, treeTier.tier);
          drawGiftPileProp(ctx, W - 64, TOP_H - 28);
        } else {
          drawSnowmanProp(ctx, 16, TOP_H - 48);
          drawTreeProp(ctx, 62, TOP_H - treeH - 3, treeTier.tier);
          drawRudolphProp(ctx, W - 174, TOP_H - 51);
          drawCabinProp(ctx, W - 120, TOP_H - 52, isLightMode);
          drawGiftPileProp(ctx, W - 62, TOP_H - 28);
        }
      }
    }

    const editionLabel = isTet
      ? 'Made with CommitFX · Tết Edition'
      : isReef
        ? 'Made with CommitFX · Deep Reef Edition'
        : isCity
          ? 'Made with CommitFX · Midnight City Edition'
          : 'Made with CommitFX · Noel Edition';
    if (!activity) {
      ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = settings.showDiorama ? (isTet ? '#fde68a' : isReef ? '#99f6e4' : isCity ? '#fde047' : '#475569') : textMuted;
      const fw = ctx.measureText(editionLabel).width;
      ctx.fillText(editionLabel, (W - fw) / 2, TOP_H - 6);
    }

    ctx.restore();

    // Top card border
    roundRectPath(ctx, 0.5, 0.5, W - 1, TOP_H - 1, 16);
    ctx.strokeStyle = isLightMode ? 'rgba(15, 23, 42, 0.14)' : (isTet ? 'rgba(251, 191, 36, 0.26)' : isReef ? 'rgba(45, 212, 191, 0.34)' : 'rgba(148, 163, 184, 0.28)');
    ctx.lineWidth = 1;
    ctx.stroke();

    // ==================== BOTTOM CARD: ACTIVITY OVERVIEW + PULSE RADAR ====================
    if (activity) {
      drawActivityRadarPanel(ctx, 0, TOP_H + GAP_H, W, RADAR_H, activity, stats, preset, isLightMode, isTet, themeId);

      if (settings.snowDensity !== 'off') {
        const lowerRgb = isTet
          ? (isLightMode ? '217, 119, 6' : '254, 240, 138')
          : (isLightMode ? '92, 146, 214' : '244, 248, 255');
        const lowerCount = settings.snowDensity === 'heavy' ? 42 : 16;
        for (let i = 0; i < lowerCount; i++) {
          const rx = Math.sin(i * 29.3 + 4.1) * 43758.5453;
          const ry = Math.sin(i * 53.7 + 9.2) * 43758.5453;
          const fx = (rx - Math.floor(rx)) * (W - 24) + 12;
          const fy = TOP_H + GAP_H + 10 + (ry - Math.floor(ry)) * (RADAR_H - 20);
          const fr = 0.7 + (i % 3) * 0.45;
          ctx.fillStyle = `rgba(${lowerRgb}, ${(0.22 + (i % 4) * 0.08).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(fx, fy, fr, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      ctx.font = '600 10.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';
      ctx.fillStyle = textMuted;
      const fw = ctx.measureText(editionLabel).width;
      ctx.fillText(editionLabel, (W - fw) / 2, H - 7);
    }

    const safeUser = stats.username.replace(/[^a-zA-Z0-9_-]/g, '') || 'github';
    const themeSlug = isTet ? 'tet-' : isReef ? 'reef-' : isCity ? 'city-' : '';
    const filename = `commitfx-${themeSlug}${safeUser}-${stats.year}.png`;

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          resolve({ ok: false, error: 'Failed to generate PNG image.' });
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
