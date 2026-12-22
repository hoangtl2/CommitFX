(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  let settings = { ...root.DEFAULT_SETTINGS };
  let activeStage = null;
  let externalBar = null;
  let snowEngine = null;
  let cellClickHandler = null;
  let cellHoverHandler = null;
  let smokeResizeHandler = null;
  let observer = null;
  let mountTimer = null;
  let statsToastTimer = null;
  let fortuneIndex = Math.floor(Math.random() * 6);
  let crackerBurning = false;
  let waveRunning = false;
  const dustTimers = new Set();
  const crackerTimers = new Set();
  const waveTimers = new Set();

  function isTetTheme() {
    return settings.theme === 'tet';
  }

  function isReefTheme() {
    return settings.theme === 'reef';
  }

  function isCityTheme() {
    return settings.theme === 'tokyo-rain';
  }

  function detectLightMode() {
    const html = document.documentElement;
    const mode = html.getAttribute('data-color-mode');
    if (mode === 'light') return true;
    if (mode === 'dark') return false;
    if (mode === 'auto') {
      return window.matchMedia('(prefers-color-scheme: light)').matches;
    }
    const bg = getComputedStyle(document.body).backgroundColor;
    const match = bg && bg.match(/\d+/g);
    if (!match || match.length < 3) return false;
    const [r, g, b] = match.map(Number);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.6;
  }

  function findGraphStageElement() {
    const calendarGraph = document.querySelector('.js-calendar-graph');
    if (!calendarGraph) return null;
    const card =
      calendarGraph.closest('.graph-before-activity-overview') ||
      calendarGraph.parentElement;
    return card || calendarGraph;
  }

  function clearCssVars(el) {
    const vars = [
      '--cfx-stage-bg',
      '--cfx-stage-border',
      '--cfx-stage-shadow',
      '--cfx-aurora-1',
      '--cfx-aurora-2',
      '--cfx-sun-opacity',
      '--cfx-plaque-bg',
      '--cfx-plaque-text',
      '--cfx-scroll-bg',
      '--cfx-scroll-text',
      '--cfx-gold-border',
      '--cfx-bg-0',
      '--cfx-bg-1',
      '--cfx-bg-2',
      '--cfx-bg-3',
      '--cfx-bg-4',
      '--cfx-glow-1',
      '--cfx-glow-2',
      '--cfx-glow-3',
      '--cfx-glow-4',
      '--cfx-img-1',
      '--cfx-img-2',
      '--cfx-img-3',
      '--cfx-img-4',
      '--cfx-img-xmas',
      '--cfx-bezel-border',
      '--cfx-ray-color',
      '--cfx-meniscus-bg',
      '--cfx-ruler-ink',
      '--cfx-city-rim',
      '--cfx-rail-color',
      '--cfx-asphalt-bg',
      '--cfx-asphalt-edge'
    ];
    for (const v of vars) {
      el.style.removeProperty(v);
    }
  }

  function clearCrackerTimers() {
    crackerTimers.forEach((id) => clearTimeout(id));
    crackerTimers.clear();
    crackerBurning = false;
  }

  function clearWaveTimers() {
    waveTimers.forEach((id) => clearTimeout(id));
    waveTimers.clear();
    waveRunning = false;
  }

  function teardown() {
    clearTimeout(statsToastTimer);
    clearCrackerTimers();
    clearWaveTimers();
    dustTimers.forEach((id) => clearTimeout(id));
    dustTimers.clear();
    if (smokeResizeHandler) {
      window.removeEventListener('resize', smokeResizeHandler);
      smokeResizeHandler = null;
    }
    if (root.RadarFX) {
      root.RadarFX.teardown();
    }
    if (snowEngine) {
      snowEngine.destroy();
      snowEngine = null;
    }
    if (externalBar) {
      externalBar.remove();
      externalBar = null;
    }
    document.querySelectorAll('.cfx-external-bar').forEach((node) => node.remove());
    if (activeStage) {
      if (cellClickHandler) {
        activeStage.removeEventListener('click', cellClickHandler);
        cellClickHandler = null;
      }
      if (cellHoverHandler) {
        activeStage.removeEventListener('mouseover', cellHoverHandler);
        cellHoverHandler = null;
      }
      activeStage.querySelectorAll('.cfx-injected').forEach((node) => node.remove());
      activeStage.querySelectorAll('.cfx-shimmer, .cfx-dusted, .cfx-wave-lit, .cfx-surge-dim').forEach((cell) => {
        cell.classList.remove('cfx-shimmer', 'cfx-dusted', 'cfx-wave-lit', 'cfx-surge-dim');
        cell.style.removeProperty('--cfx-shimmer-delay');
      });
      activeStage.querySelectorAll('[data-cfx-tet-day], [data-cfx-reef-day], [data-cfx-city-day]').forEach((cell) => {
        cell.removeAttribute('data-cfx-tet-day');
        cell.removeAttribute('data-cfx-reef-day');
        cell.removeAttribute('data-cfx-city-day');
      });
      activeStage.classList.remove(
        'cfx-stage',
        'cfx-theme-tet',
        'cfx-theme-reef',
        'cfx-theme-city',
        'cfx-has-scrolls',
        'cfx-paused',
        'cfx-no-lights',
        'cfx-no-diorama',
        'cfx-snow-dusting'
      );
      clearCssVars(activeStage);
      activeStage = null;
    }
  }

  function getActivePreset() {
    return root.ThemeRegistry.getPreset(settings.theme, settings.preset);
  }

  function setOrRemoveVar(el, name, value) {
    if (value !== undefined && value !== null) {
      el.style.setProperty(name, String(value));
    } else {
      el.style.removeProperty(name);
    }
  }

  function applyThemeVars(stage, preset, isLightMode) {
    const palette = isLightMode ? preset.light : preset.dark;
    stage.style.setProperty('--cfx-stage-bg', palette.stageBg);
    setOrRemoveVar(stage, '--cfx-stage-border', palette.stageBorder);
    setOrRemoveVar(stage, '--cfx-stage-shadow', palette.stageShadow);
    stage.style.setProperty('--cfx-aurora-1', palette.auroraPrimary);
    stage.style.setProperty('--cfx-aurora-2', palette.auroraSecondary);
    setOrRemoveVar(stage, '--cfx-sun-opacity', palette.sunOpacity);
    setOrRemoveVar(stage, '--cfx-plaque-bg', palette.plaqueBg);
    setOrRemoveVar(stage, '--cfx-plaque-text', palette.plaqueText);
    setOrRemoveVar(stage, '--cfx-scroll-bg', palette.scrollBg);
    setOrRemoveVar(stage, '--cfx-scroll-text', palette.scrollText);
    setOrRemoveVar(stage, '--cfx-gold-border', palette.goldBorder);
    stage.style.setProperty('--cfx-bg-0', palette.levels[0]);
    stage.style.setProperty('--cfx-bg-1', palette.levels[1]);
    stage.style.setProperty('--cfx-bg-2', palette.levels[2]);
    stage.style.setProperty('--cfx-bg-3', palette.levels[3]);
    stage.style.setProperty('--cfx-bg-4', palette.levels[4]);
    stage.style.setProperty('--cfx-glow-1', palette.glow1);
    stage.style.setProperty('--cfx-glow-2', palette.glow2);
    stage.style.setProperty('--cfx-glow-3', palette.glow3);
    stage.style.setProperty('--cfx-glow-4', palette.glow4);
    setOrRemoveVar(stage, '--cfx-img-1', preset.lv1Bg);
    setOrRemoveVar(stage, '--cfx-img-2', preset.lv2Bg);
    stage.style.setProperty('--cfx-img-3', preset.lv3Bg);
    stage.style.setProperty('--cfx-img-4', preset.lv4Bg);
    stage.style.setProperty('--cfx-img-xmas', preset.xmasBg);
    setOrRemoveVar(stage, '--cfx-bezel-border', palette.bezelBorder);
    setOrRemoveVar(stage, '--cfx-ray-color', palette.rayColor);
    setOrRemoveVar(stage, '--cfx-meniscus-bg', palette.meniscusBg);
    setOrRemoveVar(stage, '--cfx-ruler-ink', palette.rulerInk);
    setOrRemoveVar(stage, '--cfx-city-rim', palette.cityRim);
    setOrRemoveVar(stage, '--cfx-rail-color', palette.railColor);
    setOrRemoveVar(stage, '--cfx-asphalt-bg', palette.asphaltBg);
    setOrRemoveVar(stage, '--cfx-asphalt-edge', palette.asphaltEdge);
  }

  function showHolidayStatsToast(stage, isLightMode) {
    clearTimeout(statsToastTimer);
    const existing = stage.querySelector('.cfx-stats-toast');
    if (existing) {
      existing.remove();
      return;
    }

    const stats = root.StatsParser ? root.StatsParser.parseGraphStats(stage) : null;
    if (!stats) return;

    const isTet = isTetTheme();
    const isReef = isReefTheme();
    const isCity = isCityTheme();
    const svgs = isTet && root.TetSVGs
      ? root.TetSVGs
      : isReef && root.ReefSVGs
        ? root.ReefSVGs
        : isCity && root.CitySVGs
          ? root.CitySVGs
          : root.NoelSVGs;
    const peakVal = stats.peakDay ? `${stats.peakDay.count} commits` : `${stats.level4Days} Lv4 days`;
    const peakSub = stats.peakDay ? stats.peakDay.dateLabel : `${stats.activeDays} active days`;
    const streakVal = `${stats.longestStreak} days`;
    const streakSub = `${stats.totalContributions.toLocaleString()} total commits`;
    const treeTier = svgs.getTreeTier(stats.totalContributions);
    const tierHint = treeTier.nextAt
      ? `Lv.${treeTier.tier}/5 · ${Math.max(0, treeTier.nextAt - stats.totalContributions)} to next`
      : 'Lv.5/5 · Max Tier';

    const toast = document.createElement('div');
    const themeCls = isTet ? 'cfx-theme-tet' : isReef ? 'cfx-theme-reef' : isCity ? 'cfx-theme-city' : '';
    toast.className = `cfx-stats-toast cfx-injected ${themeCls} ${isLightMode ? 'cfx-light' : ''}`.trim();
    toast.setAttribute('role', 'status');

    const head = document.createElement('div');
    head.className = 'cfx-stats-head';

    const titleWrap = document.createElement('div');
    titleWrap.className = 'cfx-stats-title';
    const iconMarkup = isTet
      ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">' +
          '<rect x="1.5" y="0.9" width="9" height="10.2" rx="1.4" fill="#dc2626"/>' +
          '<path d="M1.8 2.8 Q6 5.6 10.2 2.8" fill="none" stroke="#fde047" stroke-width="0.9"/>' +
          '<circle cx="6" cy="5.4" r="1.8" fill="#fbbf24"/>' +
          '<rect x="5.45" y="4.85" width="1.1" height="1.1" fill="#dc2626"/>' +
        '</svg>'
      : isReef
        ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">' +
            '<circle cx="6" cy="6" r="4.6" fill="#0d9488"/>' +
            '<circle cx="6" cy="6" r="2.7" fill="#fef9c3"/>' +
            '<circle cx="5.2" cy="5.2" r="0.9" fill="#ffffff"/>' +
          '</svg>'
        : isCity
          ? '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">' +
              '<rect x="1.2" y="1.2" width="9.6" height="9.6" rx="1.5" fill="#1e293b" stroke="#fbbf24" stroke-width="0.9"/>' +
              '<rect x="3" y="3" width="6" height="3.2" fill="#fde047"/>' +
              '<rect x="3" y="7.5" width="6" height="1.5" fill="#ef4444"/>' +
            '</svg>'
          : '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">' +
              '<path d="M6 3 C4.4 0.8 2.8 2.2 4.6 3.2 Z" fill="#fef08a"/>' +
              '<path d="M6 3 C7.6 0.8 9.2 2.2 7.4 3.2 Z" fill="#fef08a"/>' +
              '<rect x="1.4" y="4.8" width="9.2" height="6.4" rx="1.2" fill="#0d9488"/>' +
              '<rect x="0.8" y="3" width="10.4" height="2.4" rx="0.8" fill="#2dd4bf"/>' +
              '<rect x="5.2" y="3" width="1.6" height="8.2" fill="#fde68a"/>' +
            '</svg>';

    const iconNode = svgs.parseSvgNode(iconMarkup);
    if (iconNode) titleWrap.appendChild(iconNode);
    const titleSpan = document.createElement('span');
    titleSpan.textContent = isTet
      ? `Lì Xì Recap · Tết ${stats.year}`
      : isReef
        ? `Dive Log · ${stats.year}`
        : isCity
          ? `Night Shift Log · ${stats.year}`
          : `Holiday Recap · ${stats.year}`;
    titleWrap.appendChild(titleSpan);

    const closeBtn = document.createElement('button');
    closeBtn.type = 'button';
    closeBtn.className = 'cfx-stats-close';
    closeBtn.setAttribute('aria-label', isTet ? 'Close Lì Xì recap' : isReef ? 'Close Dive Log' : isCity ? 'Close Night Log' : 'Close holiday recap');
    closeBtn.textContent = '\u00D7';
    head.append(titleWrap, closeBtn);

    function createStatBox(label, value, sub) {
      const box = document.createElement('div');
      box.className = 'cfx-stat-box';
      const lEl = document.createElement('div');
      lEl.className = 'cfx-stat-label';
      lEl.textContent = label;
      const vEl = document.createElement('div');
      vEl.className = 'cfx-stat-value';
      vEl.textContent = value;
      const sEl = document.createElement('div');
      sEl.className = 'cfx-stat-sub';
      sEl.textContent = sub;
      box.append(lEl, vEl, sEl);
      return box;
    }

    const grid = document.createElement('div');
    grid.className = 'cfx-stats-grid';
    const cols = isCity ? collectCalendarColumns(stage) : [];
    const litCols = cols.filter((col) => col.some((c) => Number(c.getAttribute('data-level') || '0') > 0)).length;
    const gridPct = cols.length > 0 ? Math.round((litCols / cols.length) * 100) : 0;

    grid.append(
      createStatBox(
        isTet ? 'Ngày bùng nổ' : isReef ? 'Peak Tide' : isCity ? 'Power Grid' : 'Peak Day',
        isCity ? `${gridPct}% lit` : peakVal,
        isCity ? `${litCols}/${cols.length} active weeks` : peakSub
      ),
      createStatBox(isTet ? 'Chuỗi dài nhất' : 'Longest Streak', streakVal, streakSub)
    );

    const tierBanner = document.createElement('div');
    tierBanner.className = 'cfx-stats-tier-banner';
    const tierNameEl = document.createElement('span');
    tierNameEl.className = 'cfx-tier-name';
    tierNameEl.textContent = isReef && treeTier.depthMeters
      ? `${treeTier.name} (-${treeTier.depthMeters}m)`
      : isCity && treeTier.blockCode
        ? `${treeTier.name} · ${treeTier.blockCode}`
        : treeTier.name;
    const tierMetaEl = document.createElement('span');
    tierMetaEl.className = 'cfx-tier-meta';
    tierMetaEl.textContent = tierHint;
    tierBanner.append(tierNameEl, tierMetaEl);

    toast.append(head, grid, tierBanner);

    if (isTet && root.TetSVGs && Array.isArray(root.TetSVGs.DEV_FORTUNES)) {
      const fortunes = root.TetSVGs.DEV_FORTUNES;
      const fortuneBox = document.createElement('div');
      fortuneBox.className = 'cfx-fortune-box';

      const fortuneText = document.createElement('span');
      fortuneText.textContent = fortunes[fortuneIndex % fortunes.length];

      const rerollBtn = document.createElement('button');
      rerollBtn.type = 'button';
      rerollBtn.className = 'cfx-fortune-btn';
      rerollBtn.textContent = 'Gieo lại';
      rerollBtn.addEventListener('click', () => {
        fortuneIndex = (fortuneIndex + 1) % fortunes.length;
        fortuneText.textContent = fortunes[fortuneIndex];
      });

      fortuneBox.append(fortuneText, rerollBtn);
      toast.appendChild(fortuneBox);
    }

    const dismiss = () => {
      clearTimeout(statsToastTimer);
      toast.remove();
    };

    closeBtn.addEventListener('click', dismiss);
    toast.addEventListener('mouseenter', () => clearTimeout(statsToastTimer));
    toast.addEventListener('mouseleave', () => {
      statsToastTimer = setTimeout(dismiss, 4500);
    });

    stage.appendChild(toast);
    statsToastTimer = setTimeout(dismiss, isTet ? 7500 : 6000);
  }

  function triggerSleigh() {
    if (!activeStage) return;
    const sleigh = activeStage.querySelector('.cfx-sleigh');
    if (!sleigh) return;
    sleigh.classList.remove('cfx-flying');
    void sleigh.offsetWidth;
    sleigh.classList.add('cfx-flying');
  }

  function triggerFireworks() {
    if (!snowEngine) return;
    const preset = getActivePreset();
    snowEngine.launchFireworksShow(preset ? preset.burstColors : null);
  }

  function triggerDragon() {
    if (!snowEngine) return;
    snowEngine.launchGoldenDragon();
  }

  function triggerManta() {
    if (!snowEngine) return;
    snowEngine.launchMantaRay();
  }

  function collectCalendarColumns(stage) {
    const rows = Array.from(stage.querySelectorAll('table.ContributionCalendar-grid tbody tr'));
    const cols = [];
    if (rows.length > 0) {
      rows.forEach((tr) => {
        const cells = Array.from(tr.querySelectorAll('td.ContributionCalendar-day'));
        cells.forEach((td, cIdx) => {
          if (!cols[cIdx]) cols[cIdx] = [];
          cols[cIdx].push(td);
        });
      });
      return cols.filter(Boolean);
    }
    const all = Array.from(stage.querySelectorAll('.ContributionCalendar-day'));
    all.forEach((cell, i) => {
      const cIdx = Math.floor(i / 7);
      if (!cols[cIdx]) cols[cIdx] = [];
      cols[cIdx].push(cell);
    });
    return cols;
  }

  function triggerReefWave() {
    if (!activeStage || waveRunning) return;
    waveRunning = true;
    if (snowEngine) {
      const ventBtn = activeStage.querySelector('.cfx-vent-btn');
      if (ventBtn) {
        const sRect = activeStage.getBoundingClientRect();
        const vRect = ventBtn.getBoundingClientRect();
        snowEngine.launchBubbleColumn(
          vRect.left - sRect.left + vRect.width / 2,
          vRect.top - sRect.top + 14,
          36
        );
      } else {
        snowEngine.launchBubbleColumn(42, activeStage.clientHeight - 36, 32);
      }
    }
    const cols = collectCalendarColumns(activeStage);
    cols.forEach((col, idx) => {
      const onTid = setTimeout(() => {
        waveTimers.delete(onTid);
        col.forEach((cell) => cell.classList.add('cfx-wave-lit'));
        const offTid = setTimeout(() => {
          waveTimers.delete(offTid);
          col.forEach((cell) => cell.classList.remove('cfx-wave-lit'));
        }, 230);
        waveTimers.add(offTid);
      }, idx * 16);
      waveTimers.add(onTid);
    });
    const doneTid = setTimeout(() => {
      waveTimers.delete(doneTid);
      waveRunning = false;
    }, cols.length * 16 + 320);
    waveTimers.add(doneTid);
  }

  function triggerPowerSurge() {
    if (!activeStage || waveRunning) return;
    waveRunning = true;
    const blackout = activeStage.querySelector('.cfx-city-blackout');
    const cols = collectCalendarColumns(activeStage);
    if (blackout) blackout.classList.add('is-flash');
    cols.forEach((col) => col.forEach((c) => c.classList.add('cfx-surge-dim')));

    const flashTid = setTimeout(() => {
      waveTimers.delete(flashTid);
      if (blackout) blackout.classList.remove('is-flash');
      cols.forEach((col, idx) => {
        const onTid = setTimeout(() => {
          waveTimers.delete(onTid);
          col.forEach((c) => {
            c.classList.remove('cfx-surge-dim');
            c.classList.add('cfx-wave-lit');
          });
          const offTid = setTimeout(() => {
            waveTimers.delete(offTid);
            col.forEach((c) => c.classList.remove('cfx-wave-lit'));
          }, 150);
          waveTimers.add(offTid);
        }, idx * 14);
        waveTimers.add(onTid);
      });
      const doneTid = setTimeout(() => {
        waveTimers.delete(doneTid);
        waveRunning = false;
      }, cols.length * 14 + 260);
      waveTimers.add(doneTid);
    }, 185);
    waveTimers.add(flashTid);
  }

  function triggerShinkansen() {
    if (!snowEngine) return;
    const preset = getActivePreset();
    const stripe = preset && preset.dark && preset.dark.radar ? preset.dark.radar.primary : '#f59e0b';
    snowEngine.launchShinkansen(stripe);
  }

  function igniteFirecracker() {
    if (!activeStage || !snowEngine) return;
    const preset = getActivePreset();
    const svgs = root.TetSVGs;
    const crackerBtn = activeStage.querySelector('.cfx-firecracker-btn');

    if (!crackerBtn || !svgs) {
      triggerFireworks();
      return;
    }
    if (crackerBurning) return;
    crackerBurning = true;
    crackerBtn.classList.add('cfx-burning');

    const sRect = activeStage.getBoundingClientRect();
    const fRect = crackerBtn.getBoundingClientRect();
    const baseX = fRect.width > 0 ? (fRect.left - sRect.left + fRect.width / 2) : 42;
    const baseY = fRect.height > 0 ? (fRect.top - sRect.top + fRect.height - 6) : 95;

    for (let step = 1; step <= 7; step++) {
      const tid = setTimeout(() => {
        crackerTimers.delete(tid);
        if (!activeStage || !crackerBtn.isConnected) return;
        svgs.setSvgContent(crackerBtn, svgs.buildFirecrackerString(step));
        if (snowEngine) {
          snowEngine.spawnConfettiBurst(baseX, baseY - step * 7.5, 16);
        }
      }, step * 135);
      crackerTimers.add(tid);
    }

    const finTid = setTimeout(() => {
      crackerTimers.delete(finTid);
      if (crackerBtn.isConnected) crackerBtn.classList.remove('cfx-burning');
      if (snowEngine) {
        snowEngine.launchFireworksShow(preset ? preset.burstColors : null);
      }
    }, 7 * 135 + 140);
    crackerTimers.add(finTid);

    const resetTid = setTimeout(() => {
      crackerTimers.delete(resetTid);
      crackerBurning = false;
      if (crackerBtn.isConnected && svgs) {
        svgs.setSvgContent(crackerBtn, svgs.buildFirecrackerString(0));
      }
    }, 2600);
    crackerTimers.add(resetTid);
  }

  function renderExternalControls(stage, isLightMode) {
    if (!externalBar || !externalBar.isConnected) {
      document.querySelectorAll('.cfx-external-bar').forEach((node) => node.remove());
      externalBar = document.createElement('div');
      externalBar.className = 'cfx-external-bar';
      stage.insertAdjacentElement('afterend', externalBar);
    }

    externalBar.classList.toggle('cfx-light', isLightMode);
    externalBar.replaceChildren();

    const toolbar = document.createElement('div');
    toolbar.className = 'cfx-stage-controls';
    toolbar.setAttribute('role', 'toolbar');
    toolbar.setAttribute('aria-label', 'CommitFX quick controls');

    const makeSep = () => {
      const sep = document.createElement('span');
      sep.className = 'cfx-ctrl-sep';
      sep.setAttribute('aria-hidden', 'true');
      return sep;
    };

    const isTet = isTetTheme();
    const isReef = isReefTheme();
    const isCity = isCityTheme();
    if (isTet) {
      const crackerCtrl = document.createElement('button');
      crackerCtrl.type = 'button';
      crackerCtrl.className = 'cfx-ctrl-btn cfx-fireworks-trigger';
      crackerCtrl.title = 'Ignite Tràng Pháo Đỏ & Giao Thừa Fireworks';
      crackerCtrl.textContent = 'Đốt Pháo';
      crackerCtrl.addEventListener('click', igniteFirecracker);

      const dragonCtrl = document.createElement('button');
      dragonCtrl.type = 'button';
      dragonCtrl.className = 'cfx-ctrl-btn cfx-dragon-trigger';
      dragonCtrl.title = 'Summon Golden Imperial Dragon flyby';
      dragonCtrl.textContent = 'Rồng Vàng';
      dragonCtrl.addEventListener('click', triggerDragon);

      toolbar.append(crackerCtrl, makeSep(), dragonCtrl, makeSep());
    } else if (isReef) {
      const waveCtrl = document.createElement('button');
      waveCtrl.type = 'button';
      waveCtrl.className = 'cfx-ctrl-btn cfx-wave-trigger';
      waveCtrl.title = 'Trigger hydrothermal bubble column & bioluminescent wave';
      waveCtrl.textContent = 'Wave';
      waveCtrl.addEventListener('click', triggerReefWave);

      const mantaCtrl = document.createElement('button');
      mantaCtrl.type = 'button';
      mantaCtrl.className = 'cfx-ctrl-btn cfx-manta-trigger';
      mantaCtrl.title = 'Summon bioluminescent Manta Ray flyby';
      mantaCtrl.textContent = 'Manta';
      mantaCtrl.addEventListener('click', triggerManta);

      toolbar.append(waveCtrl, makeSep(), mantaCtrl, makeSep());
    } else if (isCity) {
      const surgeCtrl = document.createElement('button');
      surgeCtrl.type = 'button';
      surgeCtrl.className = 'cfx-ctrl-btn cfx-surge-trigger';
      surgeCtrl.title = 'Trigger blackout & sequential Power Surge wave';
      surgeCtrl.textContent = 'Surge';
      surgeCtrl.addEventListener('click', triggerPowerSurge);

      const trainCtrl = document.createElement('button');
      trainCtrl.type = 'button';
      trainCtrl.className = 'cfx-ctrl-btn cfx-train-trigger';
      trainCtrl.title = 'Launch Midnight Shinkansen bullet train';
      trainCtrl.textContent = 'Train';
      trainCtrl.addEventListener('click', triggerShinkansen);

      toolbar.append(surgeCtrl, makeSep(), trainCtrl, makeSep());
    } else {
      const sleighBtn = document.createElement('button');
      sleighBtn.type = 'button';
      sleighBtn.className = 'cfx-ctrl-btn cfx-sleigh-trigger';
      sleighBtn.title = 'Summon reindeer sleigh flyby';
      sleighBtn.textContent = 'Sleigh';
      sleighBtn.addEventListener('click', triggerSleigh);
      toolbar.append(sleighBtn, makeSep());
    }

    const pauseBtn = document.createElement('button');
    pauseBtn.type = 'button';
    pauseBtn.className = 'cfx-ctrl-btn cfx-pause-trigger';
    pauseBtn.setAttribute('aria-pressed', settings.paused ? 'true' : 'false');
    pauseBtn.textContent = settings.paused ? 'Resume' : 'Pause';
    pauseBtn.addEventListener('click', () => {
      const nextPaused = !settings.paused;
      settings.paused = nextPaused;
      root.Storage.saveSettings({ paused: nextPaused });
      renderStageContents(stage);
      if (root.RadarFX) {
        root.RadarFX.mountOrUpdate(settings, getActivePreset(), detectLightMode());
      }
    });

    toolbar.append(pauseBtn);
    externalBar.appendChild(toolbar);
  }

  function renderStageContents(stage) {
    const theme = root.ThemeRegistry.get(settings.theme);
    const preset = getActivePreset();
    if (!theme || !preset) return;

    const isTet = theme.id === 'tet';
    const isReef = theme.id === 'reef';
    const isCity = theme.id === 'tokyo-rain';
    const svgs = theme.svgs;
    const isLightMode = detectLightMode();
    const palette = isLightMode ? preset.light : preset.dark;
    const scene = settings.dioramaScene || 'full';
    const showScrolls = isTet && settings.showLights && scene !== 'minimal' && scene !== 'classic';

    stage.classList.add('cfx-stage');
    stage.classList.toggle('cfx-theme-tet', isTet);
    stage.classList.toggle('cfx-theme-reef', isReef);
    stage.classList.toggle('cfx-theme-city', isCity);
    stage.classList.toggle('cfx-has-scrolls', showScrolls);
    stage.classList.toggle('cfx-paused', Boolean(settings.paused));
    stage.classList.toggle('cfx-no-lights', !settings.showLights);
    stage.classList.toggle('cfx-no-diorama', !settings.showDiorama);
    stage.classList.toggle('cfx-snow-dusting', Boolean(settings.showSnowDusting));
    applyThemeVars(stage, preset, isLightMode);

    // Tag Lunar New Year Mùng 1–3 Tết, Reef Ocean/Solstice & City New Year cells
    const allDatedCells = stage.querySelectorAll('td.ContributionCalendar-day[data-date], rect.ContributionCalendar-day[data-date]');
    allDatedCells.forEach((cell) => {
      const iso = cell.getAttribute('data-date');
      if (isTet && root.TetSVGs && root.TetSVGs.isLunarNewYearDate(iso)) {
        cell.setAttribute('data-cfx-tet-day', 'true');
      } else if (cell.hasAttribute('data-cfx-tet-day')) {
        cell.removeAttribute('data-cfx-tet-day');
      }
      if (isReef && root.ReefSVGs && root.ReefSVGs.isReefSpecialDate(iso)) {
        cell.setAttribute('data-cfx-reef-day', 'true');
      } else if (cell.hasAttribute('data-cfx-reef-day')) {
        cell.removeAttribute('data-cfx-reef-day');
      }
      if (isCity && root.CitySVGs && root.CitySVGs.isCitySpecialDate(iso)) {
        cell.setAttribute('data-cfx-city-day', 'true');
      } else if (cell.hasAttribute('data-cfx-city-day')) {
        cell.removeAttribute('data-cfx-city-day');
      }
    });

    // 0. Backdrop Atmosphere: Sunburst (Tet) | Caustics (Reef) | Bokeh (City) | Aurora (Noel)
    let aurora = stage.querySelector('.cfx-aurora-layer');
    let dongSon = stage.querySelector('.cfx-dongson-layer');
    stage.querySelectorAll('.cfx-reef-arch, .cfx-city-arch').forEach((n) => n.remove());

    if (isTet) {
      if (aurora) aurora.remove();
      if (settings.showAurora) {
        if (!dongSon) {
          dongSon = document.createElement('div');
          dongSon.className = 'cfx-dongson-layer cfx-injected';
          dongSon.setAttribute('aria-hidden', 'true');
          stage.prepend(dongSon);
        }
        dongSon.replaceChildren();
        const halo = document.createElement('div');
        halo.className = 'cfx-dongson-halo';
        const sunMount = document.createElement('div');
        svgs.setSvgContent(sunMount, svgs.buildDongSonBackdrop(palette.sunColor || '#fde047'));
        dongSon.append(halo, sunMount);
      } else if (dongSon) {
        dongSon.remove();
      }
    } else if (isReef) {
      if (dongSon) dongSon.remove();
      if (aurora) aurora.remove();
      if (settings.showAurora) {
        if (typeof svgs.buildCurrentContourBackdrop === 'function') {
          const contours = document.createElement('div');
          contours.className = 'cfx-reef-contours cfx-reef-arch cfx-injected';
          contours.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(contours, svgs.buildCurrentContourBackdrop(palette.radar?.primary || '#5eead4'));
          stage.prepend(contours);
        }
        const meniscus = document.createElement('div');
        meniscus.className = 'cfx-reef-meniscus cfx-reef-arch cfx-injected';
        meniscus.setAttribute('aria-hidden', 'true');
        const caustics = document.createElement('div');
        caustics.className = 'cfx-reef-caustics cfx-reef-arch cfx-injected';
        caustics.setAttribute('aria-hidden', 'true');
        ['r1', 'r2', 'r3', 'r4'].forEach((cls) => {
          const ray = document.createElement('div');
          ray.className = `cfx-caustic-ray ${cls}`;
          caustics.appendChild(ray);
        });
        stage.prepend(caustics, meniscus);
      }
    } else if (isCity) {
      if (dongSon) dongSon.remove();
      if (aurora) aurora.remove();
      const viaduct = document.createElement('div');
      viaduct.className = 'cfx-city-viaduct cfx-city-arch cfx-injected';
      viaduct.setAttribute('aria-hidden', 'true');
      const blackout = document.createElement('div');
      blackout.className = 'cfx-city-blackout cfx-city-arch cfx-injected';
      blackout.setAttribute('aria-hidden', 'true');
      stage.append(viaduct, blackout);

      if (settings.showAurora) {
        if (typeof svgs.buildSkylineBackdrop === 'function') {
          const skyline = document.createElement('div');
          skyline.className = 'cfx-city-skyline cfx-city-arch cfx-injected';
          skyline.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(
            skyline,
            svgs.buildSkylineBackdrop(
              palette.radar?.bright || '#fde047',
              palette.radar?.accent || '#ef4444',
              isLightMode
            )
          );
          stage.prepend(skyline);
        }
        if (Array.isArray(palette.bokehColors)) {
          const bokeh = document.createElement('div');
          bokeh.className = 'cfx-city-bokeh cfx-city-arch cfx-injected';
          bokeh.setAttribute('aria-hidden', 'true');
          const spots = [
            { left: '8%', top: '16%', size: 84, color: palette.bokehColors[0] },
            { left: '32%', top: '52%', size: 96, color: palette.bokehColors[2] || palette.bokehColors[0] },
            { left: '62%', top: '20%', size: 78, color: palette.bokehColors[1] || palette.bokehColors[0] },
            { left: '80%', top: '48%', size: 102, color: palette.bokehColors[0] }
          ];
          spots.forEach((sp, i) => {
            const orb = document.createElement('div');
            orb.className = 'cfx-bokeh-orb';
            orb.style.left = sp.left;
            orb.style.top = sp.top;
            orb.style.width = `${sp.size}px`;
            orb.style.height = `${sp.size}px`;
            orb.style.background = sp.color;
            orb.style.animationDelay = `${-i * 1.8}s`;
            bokeh.appendChild(orb);
          });
          stage.prepend(bokeh);
        }
      }
    } else {
      if (dongSon) dongSon.remove();
      if (settings.showAurora) {
        if (!aurora) {
          aurora = document.createElement('div');
          aurora.className = 'cfx-aurora-layer cfx-injected';
          aurora.setAttribute('aria-hidden', 'true');
          const r1 = document.createElement('div');
          r1.className = 'cfx-aurora-ribbon cfx-aurora-ribbon-1';
          const r2 = document.createElement('div');
          r2.className = 'cfx-aurora-ribbon cfx-aurora-ribbon-2';
          aurora.append(r1, r2);
          stage.prepend(aurora);
        }
      } else if (aurora) {
        aurora.remove();
      }
    }

    // Subtle staggered shimmer on Level 4 cells (richer sparkle density in Tet mode)
    const lv4Cells = stage.querySelectorAll('td.ContributionCalendar-day[data-level="4"]');
    const shimmerStep = isTet ? 2 : 3;
    lv4Cells.forEach((cell, idx) => {
      if (idx % shimmerStep === 0) {
        cell.classList.add('cfx-shimmer');
        cell.style.setProperty('--cfx-shimmer-delay', `${((idx * 0.9) % 4.2).toFixed(1)}s`);
      } else {
        cell.classList.remove('cfx-shimmer');
        cell.style.removeProperty('--cfx-shimmer-delay');
      }
    });

    const parsedStats = root.StatsParser ? root.StatsParser.parseGraphStats(stage) : null;

    // 1. Architectural Frame: Tet 4-corner Chữ Vạn + Corner Branches + Hoành Phi + Scrolls + Firecracker OR Noel Roofline
    let roofline = stage.querySelector('.cfx-roofline');
    stage.querySelectorAll('.cfx-tet-arch').forEach((n) => n.remove());

    if (isTet) {
      if (roofline) roofline.remove();
      if (settings.showLights) {
        // 4-Corner Gold Meander Filigree
        const filigreeSvg = svgs.buildCornerFiligree(palette.goldBorder || 'rgba(253,224,71,0.58)');
        for (const pos of ['tl', 'tr', 'bl', 'br']) {
          const corner = document.createElement('div');
          corner.className = `cfx-tet-filigree cfx-tet-filigree-${pos} cfx-tet-arch cfx-injected`;
          corner.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(corner, filigreeSvg);
          stage.prepend(corner);
        }

        // Top Asymmetric Corner Blossom Branches + Centered Hoành Phi Plaque
        const topFrame = document.createElement('div');
        topFrame.className = 'cfx-tet-top-frame cfx-tet-arch cfx-injected';
        topFrame.setAttribute('aria-hidden', 'true');

        const bLeft = document.createElement('div');
        bLeft.className = 'cfx-tet-branch-left';
        svgs.setSvgContent(bLeft, svgs.buildCornerBranch('left', preset.blossomA, preset.blossomB, preset.isHoiAn));

        const plaque = document.createElement('div');
        plaque.className = 'cfx-tet-hoanh-phi';
        plaque.textContent = preset.plaque || 'VẠN SỰ NHƯ Ý';

        const bRight = document.createElement('div');
        bRight.className = 'cfx-tet-branch-right';
        svgs.setSvgContent(bRight, svgs.buildCornerBranch('right', preset.blossomA, preset.blossomB, preset.isHoiAn));

        topFrame.append(bLeft, plaque, bRight);
        stage.prepend(topFrame);

        // Slim Left & Right Vertical Calligraphic Scrolls (hidden on narrow screens & minimal scene)
        if (showScrolls) {
          const sLeft = document.createElement('div');
          sLeft.className = 'cfx-tet-scroll cfx-tet-scroll-left cfx-tet-arch cfx-injected';
          sLeft.setAttribute('aria-hidden', 'true');
          const sLeftText = document.createElement('span');
          sLeftText.className = 'cfx-tet-scroll-text';
          sLeftText.textContent = 'XUÂN AN KHANG';
          sLeft.appendChild(sLeftText);

          const sRight = document.createElement('div');
          sRight.className = 'cfx-tet-scroll cfx-tet-scroll-right cfx-tet-arch cfx-injected';
          sRight.setAttribute('aria-hidden', 'true');
          const sRightText = document.createElement('span');
          sRightText.className = 'cfx-tet-scroll-text';
          sRightText.textContent = 'TẾT THỊNH VƯỢNG';
          sRight.appendChild(sRightText);

          stage.append(sLeft, sRight);
        }

        // Interactive Clickable Braided Red Firecracker String
        const crackerBtn = document.createElement('button');
        crackerBtn.type = 'button';
        crackerBtn.className = 'cfx-firecracker-btn cfx-tet-arch cfx-injected';
        crackerBtn.title = 'CommitFX: Click để đốt Tràng Pháo Đỏ — tung xác pháo & bắn pháo hoa Giao Thừa!';
        crackerBtn.setAttribute('aria-label', 'Ignite Red Firecracker String');
        svgs.setSvgContent(crackerBtn, svgs.buildFirecrackerString(0));
        crackerBtn.addEventListener('click', igniteFirecracker);
        stage.appendChild(crackerBtn);
      }
    } else if (isReef) {
      if (roofline) roofline.remove();
      if (settings.showLights) {
        if (typeof svgs.buildPortholeCorner === 'function') {
          const rivetSvg = svgs.buildPortholeCorner(palette.radar?.ring || 'rgba(153, 246, 228, 0.5)');
          ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
            const c = document.createElement('div');
            c.className = `cfx-reef-corner cfx-reef-corner-${pos} cfx-reef-arch cfx-injected`;
            c.setAttribute('aria-hidden', 'true');
            svgs.setSvgContent(c, rivetSvg);
            stage.prepend(c);
          });
        }
        if (typeof svgs.buildTopKelpBranch === 'function') {
          const kelpL = document.createElement('div');
          kelpL.className = 'cfx-reef-kelp-left cfx-reef-arch cfx-injected';
          kelpL.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(kelpL, svgs.buildTopKelpBranch('left', palette.radar?.primary || '#5eead4', palette.radar?.accent || '#fde68a'));
          const kelpR = document.createElement('div');
          kelpR.className = 'cfx-reef-kelp-right cfx-reef-arch cfx-injected';
          kelpR.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(kelpR, svgs.buildTopKelpBranch('right', palette.radar?.primary || '#5eead4', palette.radar?.accent || '#fde68a'));
          stage.prepend(kelpL, kelpR);
        }
        const ruler = document.createElement('div');
        ruler.className = 'cfx-reef-ruler cfx-reef-arch cfx-injected';
        ruler.setAttribute('aria-hidden', 'true');
        ['-10m', '-20m', '-30m', '-40m'].forEach((lbl) => {
          const tick = document.createElement('span');
          tick.className = 'cfx-reef-tick';
          tick.textContent = lbl;
          ruler.appendChild(tick);
        });
        stage.prepend(ruler);
      }
    } else if (isCity) {
      if (roofline) roofline.remove();
      if (settings.showLights) {
        if (typeof svgs.buildSteelBracket === 'function') {
          const brkSvg = svgs.buildSteelBracket(palette.radar?.axis || 'rgba(245, 176, 65, 0.56)');
          ['tl', 'tr', 'bl', 'br'].forEach((pos) => {
            const c = document.createElement('div');
            c.className = `cfx-city-corner cfx-city-corner-${pos} cfx-city-arch cfx-injected`;
            c.setAttribute('aria-hidden', 'true');
            svgs.setSvgContent(c, brkSvg);
            stage.prepend(c);
          });
        }
        if (typeof svgs.buildTopCatenary === 'function') {
          const catL = document.createElement('div');
          catL.className = 'cfx-city-catenary-left cfx-city-arch cfx-injected';
          catL.setAttribute('aria-hidden', 'true');
          svgs.setSvgContent(catL, svgs.buildTopCatenary(palette.radar?.primary || '#fbbf24', '04', 'left'));
          const catR = document.createElement('div');
          catR.className = 'cfx-city-catenary-right cfx-city-arch cfx-injected';
          catR.setAttribute('aria-hidden', 'true');
          const signTxt = preset.id === 'crossing' ? 'X-02' : preset.id === 'izakaya' ? 'BAR' : 'LN-A';
          svgs.setSvgContent(catR, svgs.buildTopCatenary(palette.radar?.primary || '#fbbf24', signTxt, 'right'));
          stage.prepend(catL, catR);
        }
        const asphalt = document.createElement('div');
        asphalt.className = 'cfx-city-asphalt cfx-city-arch cfx-injected';
        asphalt.setAttribute('aria-hidden', 'true');
        const row = document.createElement('div');
        row.className = 'cfx-city-reflections';
        const cols = collectCalendarColumns(stage);
        cols.forEach((col) => {
          let maxLv = 0;
          col.forEach((cell) => {
            maxLv = Math.max(maxLv, Number(cell.getAttribute('data-level') || '0'));
          });
          const bar = document.createElement('div');
          bar.className = 'cfx-city-refl-bar';
          if (maxLv > 0) {
            const reflCol = maxLv >= 4 ? (palette.radar?.primary || palette.levels[3]) : palette.levels[maxLv];
            bar.style.background = `linear-gradient(180deg, ${reflCol} 0%, transparent 92%)`;
            bar.style.opacity = String(0.18 + maxLv * 0.16);
          }
          row.appendChild(bar);
        });
        asphalt.appendChild(row);
        stage.prepend(asphalt);
      }
    } else if (settings.showLights) {
      if (!roofline) {
        roofline = document.createElement('div');
        roofline.className = 'cfx-roofline cfx-injected';
        stage.prepend(roofline);
      }
      svgs.setSvgContent(roofline, svgs.buildRoofline(preset.bulbs, isLightMode));
    } else if (roofline) {
      roofline.remove();
    }

    // 2. Reindeer sleigh container (Noel only)
    let sleigh = stage.querySelector('.cfx-sleigh');
    if (!isTet && !isReef && !isCity) {
      if (!sleigh) {
        sleigh = document.createElement('div');
        sleigh.className = 'cfx-sleigh cfx-injected';
        svgs.setSvgContent(sleigh, svgs.SLEIGH);
        stage.appendChild(sleigh);
      }
    } else if (sleigh) {
      sleigh.remove();
    }

    // 3. Snow / Sky Lanterns & Blossoms / Bubbles / Rain canvas
    let canvas = stage.querySelector('.cfx-snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'cfx-snow-canvas cfx-injected';
      canvas.setAttribute('aria-hidden', 'true');
      stage.appendChild(canvas);
    }

    const engineConfig = {
      mode: isTet ? 'tet' : isReef ? 'reef' : isCity ? 'tokyo-rain' : 'noel',
      density: settings.snowDensity,
      paused: settings.paused,
      isLightMode,
      petalColors: preset.petalColors,
      burstColors: preset.burstColors
    };

    if (!snowEngine) {
      snowEngine = new root.SnowEngine(canvas, stage, engineConfig);
    } else {
      snowEngine.updateConfig(engineConfig);
    }

    // 4. Scenic bottom diorama (Tet gilded crimson balustrade OR Noel winter snowbank)
    let footer = stage.querySelector('.cfx-diorama-footer');
    if (settings.showDiorama) {
      if (!footer) {
        footer = document.createElement('div');
        footer.className = 'cfx-diorama-footer cfx-injected';
        stage.appendChild(footer);
      }

      const treeWasOff = footer.querySelector('.cfx-tree-btn.cfx-lights-off') !== null;
      const hearthWasOff = footer.querySelector('.cfx-cabin-btn.cfx-hearth-off, .cfx-tea-btn.cfx-hearth-off') !== null;
      const stats = parsedStats || { totalContributions: 250 };

      function makePropBtn(cls, title, ariaLabel, svgMarkup) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cfx-prop-btn ${cls}`;
        btn.title = title;
        btn.setAttribute('aria-label', ariaLabel);
        svgs.setSvgContent(btn, svgMarkup);
        return btn;
      }

      footer.replaceChildren();
      const groundNode = svgs.parseSvgNode(
        isTet
          ? svgs.buildBalustrade(isLightMode)
          : isReef
            ? svgs.buildSeabed(isLightMode, preset.id)
            : isCity
              ? ''
              : svgs.buildSnowbank(isLightMode)
      );
      if (groundNode) footer.appendChild(groundNode);

      const leftGroup = document.createElement('div');
      leftGroup.className = 'cfx-props-group';
      const rightGroup = document.createElement('div');
      rightGroup.className = 'cfx-props-group';

      if (isTet) {
        const treeTier = svgs.getTreeTier(stats.totalContributions);
        const treeSvg = svgs.buildTetTree(treeTier.tier, preset.treeKind || 'mai');
        const treeTooltip = `CommitFX: ${treeTier.name} (Lv.${treeTier.tier}/5 · ${stats.totalContributions.toLocaleString()} commits) — Click bật/tắt ánh hoa`;

        const createLion = () => makePropBtn('cfx-lion-btn', 'CommitFX: Đầu Lân Múa Xuân — Click để nhảy múa tung kim tuyến!', 'Interactive Lion Head', svgs.LION_HEAD);
        const createLionDrum = () => makePropBtn('cfx-lion-drum-btn', 'CommitFX: Đầu Lân & Trống Hội Đỏ — Click đánh trống rung lân & tung xác pháo!', 'Interactive Lion and Festival Drum', svgs.LION_DRUM);
        const createTetTree = () => makePropBtn(`cfx-tree-btn ${treeWasOff ? 'cfx-lights-off' : ''}`, treeTooltip, treeTier.name, treeSvg);
        const createTea = () => makePropBtn(`cfx-tea-btn ${hearthWasOff ? 'cfx-hearth-off' : ''}`, 'CommitFX: Góc Trà Xuân & Bánh Chưng — Click bật/tắt khói trà ấm!', 'Tea and Banh Chung', svgs.TEA_BANH_CHUNG);
        const createLixi = () => makePropBtn('cfx-lixi-btn', 'CommitFX: Click mở Lì Xì Recap & Gieo Quẻ Code!', 'Li Xi Pile — open recap', svgs.LIXI_PILE);

        if (scene === 'lion' || scene === 'rudolph') {
          leftGroup.append(createLion(), createTetTree());
          rightGroup.append(createLixi());
        } else if (scene === 'tea' || scene === 'cabin') {
          leftGroup.append(createTetTree());
          rightGroup.append(createTea(), createLixi());
        } else if (scene === 'minimal' || scene === 'classic') {
          leftGroup.append(createTetTree());
          rightGroup.append(createLixi());
        } else {
          leftGroup.append(createTetTree());
          rightGroup.append(createLionDrum(), createLixi());
        }

        footer.append(leftGroup, rightGroup);

        const lionBtn = footer.querySelector('.cfx-lion-btn');
        if (lionBtn) {
          lionBtn.addEventListener('click', () => {
            lionBtn.classList.add('cfx-hop');
            setTimeout(() => lionBtn.classList.remove('cfx-hop'), 280);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = lionBtn.getBoundingClientRect();
              snowEngine.spawnConfettiBurst(
                bRect.left - sRect.left + bRect.width / 2,
                bRect.top - sRect.top + 8,
                22
              );
            }
          });
        }

        const lionDrumBtn = footer.querySelector('.cfx-lion-drum-btn');
        if (lionDrumBtn) {
          lionDrumBtn.addEventListener('click', () => {
            lionDrumBtn.classList.add('cfx-beat');
            setTimeout(() => lionDrumBtn.classList.remove('cfx-beat'), 220);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = lionDrumBtn.getBoundingClientRect();
              snowEngine.spawnConfettiBurst(
                bRect.left - sRect.left + bRect.width * 0.65,
                bRect.top - sRect.top + 10,
                24
              );
            }
          });
        }

        const treeBtn = footer.querySelector('.cfx-tree-btn');
        if (treeBtn) {
          treeBtn.addEventListener('click', () => {
            treeBtn.classList.toggle('cfx-lights-off');
          });
        }

        const syncTeaSmoke = () => {
          if (!snowEngine) return;
          const teaBtn = footer.querySelector('.cfx-tea-btn');
          if (!teaBtn || teaBtn.classList.contains('cfx-hearth-off')) {
            snowEngine.setSmokeOrigin(null);
            return;
          }
          const sRect = stage.getBoundingClientRect();
          const tRect = teaBtn.getBoundingClientRect();
          if (tRect.width > 0 && sRect.width > 0) {
            snowEngine.setSmokeOrigin({
              x: tRect.left - sRect.left + tRect.width * 0.53,
              y: tRect.top - sRect.top + tRect.height * 0.52
            });
          }
        };

        const teaBtn = footer.querySelector('.cfx-tea-btn');
        if (teaBtn) {
          teaBtn.addEventListener('click', () => {
            const turnedOff = teaBtn.classList.toggle('cfx-hearth-off');
            syncTeaSmoke();
            if (!turnedOff && snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const tRect = teaBtn.getBoundingClientRect();
              snowEngine.spawnSmokePuff(
                tRect.left - sRect.left + tRect.width * 0.53,
                tRect.top - sRect.top + tRect.height * 0.52,
                4
              );
            }
          });
          requestAnimationFrame(syncTeaSmoke);
          if (smokeResizeHandler) window.removeEventListener('resize', smokeResizeHandler);
          smokeResizeHandler = syncTeaSmoke;
          window.addEventListener('resize', smokeResizeHandler, { passive: true });
        } else if (snowEngine) {
          snowEngine.setSmokeOrigin(null);
        }

        const lixiBtn = footer.querySelector('.cfx-lixi-btn');
        if (lixiBtn) {
          lixiBtn.addEventListener('click', () => {
            lixiBtn.classList.add('cfx-pop');
            setTimeout(() => lixiBtn.classList.remove('cfx-pop'), 260);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = lixiBtn.getBoundingClientRect();
              snowEngine.spawnBurst(
                bRect.left - sRect.left + bRect.width / 2,
                bRect.top - sRect.top + 6,
                preset.burstColors,
                24
              );
            }
            showHolidayStatsToast(stage, isLightMode);
          });
        }
      } else if (isReef) {
        const reefTier = svgs.getTreeTier(stats.totalContributions);
        const reefSvg = svgs.buildReefSanctuary(reefTier.tier, preset.id);
        const reefTip = `CommitFX: ${reefTier.name} (Lv.${reefTier.tier}/5 · ${stats.totalContributions.toLocaleString()} commits) — Click to summon Manta Ray`;

        const createVent = () => makePropBtn('cfx-vent-btn', 'CommitFX: Hydrothermal Vent — Click for a bubble column & bioluminescent wave!', 'Hydrothermal Vent', svgs.HYDROTHERMAL_VENT);
        const createClam = () => makePropBtn('cfx-clam-btn', 'CommitFX: Giant Pearl Clam — Click to open Dive Log!', 'Giant Pearl Clam', svgs.GIANT_CLAM);
        const createSanctuary = () => makePropBtn('cfx-reef-btn', reefTip, reefTier.name, reefSvg);

        if (scene === 'reef') {
          leftGroup.append(createSanctuary());
          rightGroup.append(createClam());
        } else if (scene === 'clam') {
          leftGroup.append(createVent());
          rightGroup.append(createClam());
        } else if (scene === 'minimal') {
          rightGroup.append(createClam());
        } else {
          leftGroup.append(createVent());
          rightGroup.append(createClam(), createSanctuary());
        }

        footer.append(leftGroup, rightGroup);
        if (snowEngine) snowEngine.setSmokeOrigin(null);

        const ventBtn = footer.querySelector('.cfx-vent-btn');
        if (ventBtn) ventBtn.addEventListener('click', triggerReefWave);

        const reefBtn = footer.querySelector('.cfx-reef-btn');
        if (reefBtn) reefBtn.addEventListener('click', triggerManta);

        const clamBtn = footer.querySelector('.cfx-clam-btn');
        if (clamBtn) {
          clamBtn.addEventListener('click', () => {
            clamBtn.classList.add('cfx-pop');
            setTimeout(() => clamBtn.classList.remove('cfx-pop'), 260);
            showHolidayStatsToast(stage, isLightMode);
          });
        }
      } else if (isCity) {
        const cityTier = svgs.getTreeTier(stats.totalContributions);
        const towerSvg = svgs.buildCityBlock(cityTier.tier, preset.id);
        const towerTip = `CommitFX: ${cityTier.name} (Lv.${cityTier.tier}/5 · ${stats.totalContributions.toLocaleString()} commits) — Click to launch Shinkansen`;

        const createBreaker = () => makePropBtn('cfx-breaker-btn', 'CommitFX: Crossing Breaker — Click for a blackout & Power Surge wave!', 'Crossing Signal Breaker', svgs.buildBreakerProp(preset.id));
        const createKiosk = () => makePropBtn('cfx-kiosk-btn', 'CommitFX: Retro Vending Machine — Click to open Night Shift Log!', 'Retro Vending Machine', svgs.buildVendingProp(preset.id));
        const createTower = () => makePropBtn('cfx-tower-btn', towerTip, cityTier.name, towerSvg);

        if (scene === 'tower') {
          leftGroup.append(createTower());
          rightGroup.append(createKiosk());
        } else if (scene === 'kiosk') {
          leftGroup.append(createBreaker());
          rightGroup.append(createKiosk());
        } else if (scene === 'minimal') {
          rightGroup.append(createKiosk());
        } else {
          leftGroup.append(createBreaker());
          rightGroup.append(createKiosk(), createTower());
        }

        footer.append(leftGroup, rightGroup);
        if (snowEngine) snowEngine.setSmokeOrigin(null);

        const breakerBtn = footer.querySelector('.cfx-breaker-btn');
        if (breakerBtn) breakerBtn.addEventListener('click', triggerPowerSurge);

        const towerBtn = footer.querySelector('.cfx-tower-btn');
        if (towerBtn) towerBtn.addEventListener('click', triggerShinkansen);

        const kioskBtn = footer.querySelector('.cfx-kiosk-btn');
        if (kioskBtn) {
          kioskBtn.addEventListener('click', () => {
            kioskBtn.classList.add('cfx-pop');
            setTimeout(() => kioskBtn.classList.remove('cfx-pop'), 260);
            showHolidayStatsToast(stage, isLightMode);
          });
        }
      } else {
        const treeTier = svgs.getTreeTier(stats.totalContributions);
        const treeSvg = svgs.buildChristmasTree(treeTier.tier);
        const treeTooltip = `CommitFX: ${treeTier.name} (Lv.${treeTier.tier}/5 · ${stats.totalContributions.toLocaleString()} commits) — Click to toggle lights`;

        const createSnowman = () => makePropBtn('cfx-snowman-btn', 'CommitFX: Click Snowman for a snow burst!', 'Interactive Snowman', svgs.SNOWMAN);
        const createTree = () => makePropBtn(`cfx-tree-btn ${treeWasOff ? 'cfx-lights-off' : ''}`, treeTooltip, treeTier.name, treeSvg);
        const createRudolph = () => makePropBtn('cfx-rudolph-btn', 'CommitFX: Rudolph the Red-Nosed Reindeer — Click to hop!', 'Rudolph Reindeer', svgs.RUDOLPH);
        const createCabin = () => makePropBtn(`cfx-cabin-btn ${hearthWasOff ? 'cfx-hearth-off' : ''}`, 'CommitFX: Nordic A-Frame Chalet — Click to toggle hearth light & chimney smoke!', 'Nordic A-Frame Chalet', svgs.COZY_CABIN);
        const createGifts = () => makePropBtn('cfx-gifts-btn', 'CommitFX: Click to open Holiday Recap!', 'Holiday Gift Pile — open recap', svgs.GIFT_PILE);

        if (scene === 'cabin' || scene === 'tea') {
          leftGroup.append(createCabin(), createTree());
          rightGroup.append(createGifts());
        } else if (scene === 'rudolph' || scene === 'lion') {
          leftGroup.append(createRudolph(), createTree());
          rightGroup.append(createGifts());
        } else if (scene === 'classic' || scene === 'minimal') {
          leftGroup.append(createSnowman(), createTree());
          rightGroup.append(createGifts());
        } else {
          leftGroup.append(createSnowman(), createTree());
          rightGroup.append(createRudolph(), createCabin(), createGifts());
        }

        footer.append(leftGroup, rightGroup);

        const snowmanBtn = footer.querySelector('.cfx-snowman-btn');
        if (snowmanBtn) {
          snowmanBtn.addEventListener('click', () => {
            snowmanBtn.classList.add('cfx-hop');
            setTimeout(() => snowmanBtn.classList.remove('cfx-hop'), 260);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = snowmanBtn.getBoundingClientRect();
              snowEngine.spawnBurst(
                bRect.left - sRect.left + bRect.width / 2,
                bRect.top - sRect.top + 8,
                preset.burstColors,
                20
              );
            }
          });
        }

        const treeBtn = footer.querySelector('.cfx-tree-btn');
        if (treeBtn) {
          treeBtn.addEventListener('click', () => {
            treeBtn.classList.toggle('cfx-lights-off');
          });
        }

        const rudolphBtn = footer.querySelector('.cfx-rudolph-btn');
        if (rudolphBtn) {
          rudolphBtn.addEventListener('click', () => {
            rudolphBtn.classList.add('cfx-hop');
            setTimeout(() => rudolphBtn.classList.remove('cfx-hop'), 280);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = rudolphBtn.getBoundingClientRect();
              snowEngine.spawnBurst(
                bRect.left - sRect.left + bRect.width * 0.22,
                bRect.top - sRect.top + bRect.height * 0.36,
                ['#ef4444', '#fde047', '#ffffff', '#fb7185'],
                18
              );
            }
          });
        }

        const syncCabinSmoke = () => {
          if (!snowEngine) return;
          const cabinBtn = footer.querySelector('.cfx-cabin-btn');
          if (!cabinBtn || cabinBtn.classList.contains('cfx-hearth-off')) {
            snowEngine.setSmokeOrigin(null);
            return;
          }
          const sRect = stage.getBoundingClientRect();
          const cRect = cabinBtn.getBoundingClientRect();
          if (cRect.width > 0 && sRect.width > 0) {
            snowEngine.setSmokeOrigin({
              x: cRect.left - sRect.left + cRect.width * 0.7,
              y: cRect.top - sRect.top + cRect.height * 0.24
            });
          }
        };

        const cabinBtn = footer.querySelector('.cfx-cabin-btn');
        if (cabinBtn) {
          cabinBtn.addEventListener('click', () => {
            const turnedOff = cabinBtn.classList.toggle('cfx-hearth-off');
            syncCabinSmoke();
            if (!turnedOff && snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const cRect = cabinBtn.getBoundingClientRect();
              snowEngine.spawnSmokePuff(
                cRect.left - sRect.left + cRect.width * 0.7,
                cRect.top - sRect.top + cRect.height * 0.24,
                4
              );
            }
          });
          requestAnimationFrame(syncCabinSmoke);
          if (smokeResizeHandler) window.removeEventListener('resize', smokeResizeHandler);
          smokeResizeHandler = syncCabinSmoke;
          window.addEventListener('resize', smokeResizeHandler, { passive: true });
        } else if (snowEngine) {
          snowEngine.setSmokeOrigin(null);
        }

        const giftsBtn = footer.querySelector('.cfx-gifts-btn');
        if (giftsBtn) {
          giftsBtn.addEventListener('click', () => {
            giftsBtn.classList.add('cfx-pop');
            setTimeout(() => giftsBtn.classList.remove('cfx-pop'), 260);
            if (snowEngine) {
              const sRect = stage.getBoundingClientRect();
              const bRect = giftsBtn.getBoundingClientRect();
              snowEngine.spawnBurst(
                bRect.left - sRect.left + bRect.width / 2,
                bRect.top - sRect.top + 6,
                preset.burstColors,
                24
              );
            }
            showHolidayStatsToast(stage, isLightMode);
          });
        }
      }
    } else {
      if (footer) footer.remove();
      if (snowEngine) snowEngine.setSmokeOrigin(null);
    }

    // 5. Render quick controls cleanly OUTSIDE the contribution card
    renderExternalControls(stage, isLightMode);

    // 6. Click burst on contribution cells
    if (!cellClickHandler) {
      cellClickHandler = (event) => {
        if (!settings.showClickBurst || !snowEngine) return;
        const cell = event.target.closest('.ContributionCalendar-day');
        if (!cell) return;
        const level = Number(cell.getAttribute('data-level') || '0');
        const sRect = stage.getBoundingClientRect();
        const cRect = cell.getBoundingClientRect();
        const cx = cRect.left - sRect.left + cRect.width / 2;
        const cy = cRect.top - sRect.top + cRect.height / 2;
        const currentPreset = getActivePreset();
        if (isReefTheme()) {
          snowEngine.spawnBubbleBurst(cx, cy, level >= 4 ? 18 : 10);
        } else if (isCityTheme()) {
          snowEngine.spawnRipple(cx, cy, currentPreset ? currentPreset.burstColors[0] : '#fbbf24');
        } else {
          snowEngine.spawnBurst(
            cx,
            cy,
            currentPreset ? currentPreset.burstColors : null,
            level >= 4 ? 22 : level >= 3 ? 14 : 8
          );
        }
      };
      stage.addEventListener('click', cellClickHandler);
    }

    // 7. Interactive dusting when brushing over Lv3/Lv4 cells (snow in Noel / golden pollen in Tet)
    if (!cellHoverHandler) {
      cellHoverHandler = (event) => {
        if (!settings.showSnowDusting || !snowEngine) return;
        const cell = event.target.closest('td.ContributionCalendar-day');
        if (!cell || cell.classList.contains('cfx-dusted')) return;
        const level = Number(cell.getAttribute('data-level') || '0');
        if (level < 3) return;

        cell.classList.add('cfx-dusted');
        const sRect = stage.getBoundingClientRect();
        const cRect = cell.getBoundingClientRect();
        snowEngine.spawnDust(
          cRect.left - sRect.left + cRect.width / 2,
          cRect.top - sRect.top + 1.5,
          level >= 4 ? 12 : 8
        );

        const tid = setTimeout(() => {
          dustTimers.delete(tid);
          cell.classList.remove('cfx-dusted');
        }, 9000);
        dustTimers.add(tid);
      };
      stage.addEventListener('mouseover', cellHoverHandler, { passive: true });
    }
  }

  function mountOrUpdate() {
    if (!settings.enabled) {
      teardown();
      return;
    }

    const stage = findGraphStageElement();
    if (!stage) {
      teardown();
      return;
    }

    if (activeStage && activeStage !== stage) {
      teardown();
    }

    activeStage = stage;
    renderStageContents(stage);

    if (root.RadarFX) {
      root.RadarFX.mountOrUpdate(settings, getActivePreset(), detectLightMode());
    }
  }

  function scheduleMount() {
    clearTimeout(mountTimer);
    mountTimer = setTimeout(mountOrUpdate, 120);
  }

  function startObservers() {
    document.addEventListener('turbo:load', scheduleMount);
    document.addEventListener('turbo:render', scheduleMount);
    document.addEventListener('turbo:frame-load', scheduleMount);

    observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && m.target === document.documentElement) {
          scheduleMount();
          return;
        }
        if (m.addedNodes && m.addedNodes.length > 0) {
          for (const node of m.addedNodes) {
            if (
              node.nodeType === 1 &&
              (node.matches?.('.js-calendar-graph, .ContributionCalendar-grid, .js-activity-overview-graph, .js-activity-overview-graph-container') ||
                node.querySelector?.('.js-calendar-graph, .js-activity-overview-graph'))
            ) {
              scheduleMount();
              return;
            }
          }
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-color-mode', 'data-dark-theme', 'data-light-theme']
    });
  }

  function listenMessages() {
    const api = root.API;
    if (!api || !api.runtime || !api.runtime.onMessage) return;
    api.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (!message || !message.type) return;
      if (message.type === 'COMMITFX_TRIGGER_SLEIGH') {
        triggerSleigh();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_FIRECRACKER' || message.type === 'COMMITFX_TRIGGER_FIREWORKS') {
        igniteFirecracker();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_DRAGON') {
        triggerDragon();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_REEF_WAVE') {
        triggerReefWave();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_MANTA') {
        triggerManta();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_POWER_SURGE') {
        triggerPowerSurge();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_TRIGGER_SHINKANSEN') {
        triggerShinkansen();
        if (typeof sendResponse === 'function') sendResponse({ ok: true });
        return;
      }
      if (message.type === 'COMMITFX_EXPORT_PNG') {
        const stage = activeStage || findGraphStageElement();
        if (!stage || !root.Exporter) {
          if (typeof sendResponse === 'function') {
            sendResponse({ ok: false, error: 'Open a GitHub profile page to export a snapshot.' });
          }
          return false;
        }
        const promise = root.Exporter.exportSnapshotPNG(stage, settings, detectLightMode());
        promise.then((result) => {
          if (typeof sendResponse === 'function') sendResponse(result);
        });
        return true;
      }
    });
  }

  async function init() {
    settings = await root.Storage.getSettings();
    root.Storage.onSettingsChanged((updated) => {
      settings = { ...settings, ...updated };
      mountOrUpdate();
    });
    listenMessages();
    startObservers();
    mountOrUpdate();
  }

  init();
})();
