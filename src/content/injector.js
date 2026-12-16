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
  const dustTimers = new Set();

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
      '--cfx-aurora-1',
      '--cfx-aurora-2',
      '--cfx-bg-0',
      '--cfx-bg-1',
      '--cfx-bg-2',
      '--cfx-bg-3',
      '--cfx-bg-4',
      '--cfx-glow-1',
      '--cfx-glow-2',
      '--cfx-glow-3',
      '--cfx-glow-4',
      '--cfx-img-3',
      '--cfx-img-4',
      '--cfx-img-xmas'
    ];
    for (const v of vars) {
      el.style.removeProperty(v);
    }
  }

  function teardown() {
    clearTimeout(statsToastTimer);
    dustTimers.forEach((id) => clearTimeout(id));
    dustTimers.clear();
    if (smokeResizeHandler) {
      window.removeEventListener('resize', smokeResizeHandler);
      smokeResizeHandler = null;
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
      activeStage.querySelectorAll('.cfx-shimmer, .cfx-dusted, .cfx-streak-day').forEach((cell) => {
        cell.classList.remove('cfx-shimmer', 'cfx-dusted', 'cfx-streak-day');
        cell.style.removeProperty('--cfx-shimmer-delay');
        cell.style.removeProperty('--cfx-streak-delay');
      });
      activeStage.classList.remove('cfx-stage', 'cfx-paused', 'cfx-no-lights', 'cfx-no-diorama', 'cfx-snow-dusting', 'cfx-streak-glow');
      clearCssVars(activeStage);
      activeStage = null;
    }
  }

  function getActivePreset() {
    return root.ThemeRegistry.getPreset(settings.theme, settings.preset);
  }

  function applyThemeVars(stage, preset, isLightMode) {
    const palette = isLightMode ? preset.light : preset.dark;
    stage.style.setProperty('--cfx-stage-bg', palette.stageBg);
    stage.style.setProperty('--cfx-aurora-1', palette.auroraPrimary);
    stage.style.setProperty('--cfx-aurora-2', palette.auroraSecondary);
    stage.style.setProperty('--cfx-bg-0', palette.levels[0]);
    stage.style.setProperty('--cfx-bg-1', palette.levels[1]);
    stage.style.setProperty('--cfx-bg-2', palette.levels[2]);
    stage.style.setProperty('--cfx-bg-3', palette.levels[3]);
    stage.style.setProperty('--cfx-bg-4', palette.levels[4]);
    stage.style.setProperty('--cfx-glow-1', palette.glow1);
    stage.style.setProperty('--cfx-glow-2', palette.glow2);
    stage.style.setProperty('--cfx-glow-3', palette.glow3);
    stage.style.setProperty('--cfx-glow-4', palette.glow4);
    stage.style.setProperty('--cfx-img-3', preset.lv3Bg);
    stage.style.setProperty('--cfx-img-4', preset.lv4Bg);
    stage.style.setProperty('--cfx-img-xmas', preset.xmasBg);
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

    const peakVal = stats.peakDay ? `${stats.peakDay.count} commits` : `${stats.level4Days} ngày Lv4`;
    const peakSub = stats.peakDay ? stats.peakDay.dateLabel : `${stats.activeDays} ngày hoạt động`;
    const streakVal = `${stats.longestStreak} ngày`;
    const streakSub = `Tổng ${stats.totalContributions.toLocaleString()} commits`;
    const treeTier = root.NoelSVGs.getTreeTier(stats.totalContributions);
    const tierHint = treeTier.nextAt
      ? `Cấp ${treeTier.tier}/5 · còn ${Math.max(0, treeTier.nextAt - stats.totalContributions)}`
      : `Cấp 5/5 · Đỉnh cao`;

    const toast = document.createElement('div');
    toast.className = `cfx-stats-toast cfx-injected ${isLightMode ? 'cfx-light' : ''}`;
    toast.setAttribute('role', 'status');
    toast.innerHTML = `
      <div class="cfx-stats-head">
        <div class="cfx-stats-title">
          <svg width="14" height="14" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M6 3 C4.4 0.8 2.8 2.2 4.6 3.2 Z" fill="#fef08a"/>
            <path d="M6 3 C7.6 0.8 9.2 2.2 7.4 3.2 Z" fill="#fef08a"/>
            <rect x="1.4" y="4.8" width="9.2" height="6.4" rx="1.2" fill="#0d9488"/>
            <rect x="0.8" y="3" width="10.4" height="2.4" rx="0.8" fill="#2dd4bf"/>
            <rect x="5.2" y="3" width="1.6" height="8.2" fill="#fde68a"/>
          </svg>
          <span>Tổng kết Noel · ${stats.year}</span>
        </div>
        <button type="button" class="cfx-stats-close" aria-label="Đóng thẻ tổng kết">&times;</button>
      </div>
      <div class="cfx-stats-grid">
        <div class="cfx-stat-box">
          <div class="cfx-stat-label">Ngày đỉnh nhất</div>
          <div class="cfx-stat-value">${peakVal}</div>
          <div class="cfx-stat-sub">${peakSub}</div>
        </div>
        <div class="cfx-stat-box">
          <div class="cfx-stat-label">Chuỗi dài nhất</div>
          <div class="cfx-stat-value">${streakVal}</div>
          <div class="cfx-stat-sub">${streakSub}</div>
        </div>
      </div>
      <div class="cfx-stats-tier-banner">
        <span class="cfx-tier-name">${treeTier.name}</span>
        <span class="cfx-tier-meta">${tierHint}</span>
      </div>
    `;

    const dismiss = () => {
      clearTimeout(statsToastTimer);
      toast.remove();
    };

    toast.querySelector('.cfx-stats-close').addEventListener('click', dismiss);
    toast.addEventListener('mouseenter', () => clearTimeout(statsToastTimer));
    toast.addEventListener('mouseleave', () => {
      statsToastTimer = setTimeout(dismiss, 4000);
    });

    stage.appendChild(toast);
    statsToastTimer = setTimeout(dismiss, 6000);
  }

  function triggerSleigh() {
    if (!activeStage) return;
    const sleigh = activeStage.querySelector('.cfx-sleigh');
    if (!sleigh) return;
    sleigh.classList.remove('cfx-flying');
    void sleigh.offsetWidth;
    sleigh.classList.add('cfx-flying');
  }

  function renderExternalControls(stage, isLightMode) {
    if (!externalBar || !externalBar.isConnected) {
      document.querySelectorAll('.cfx-external-bar').forEach((node) => node.remove());
      externalBar = document.createElement('div');
      externalBar.className = 'cfx-external-bar';
      stage.insertAdjacentElement('afterend', externalBar);
    }

    externalBar.classList.toggle('cfx-light', isLightMode);
    externalBar.innerHTML = `
      <div class="cfx-stage-controls" role="toolbar" aria-label="CommitFX quick controls">
        <button type="button" class="cfx-ctrl-btn cfx-sleigh-trigger" title="Gọi xe tuần lộc bay ngang">
          Tuần lộc
        </button>
        <span class="cfx-ctrl-sep" aria-hidden="true"></span>
        <button type="button" class="cfx-ctrl-btn cfx-pause-trigger" aria-pressed="${settings.paused ? 'true' : 'false'}">
          ${settings.paused ? 'Tiếp tục' : 'Tạm dừng'}
        </button>
      </div>
    `;

    externalBar.querySelector('.cfx-sleigh-trigger').addEventListener('click', triggerSleigh);
    externalBar.querySelector('.cfx-pause-trigger').addEventListener('click', () => {
      const nextPaused = !settings.paused;
      settings.paused = nextPaused;
      root.Storage.saveSettings({ paused: nextPaused });
      renderStageContents(stage);
    });
  }

  function renderStageContents(stage) {
    const theme = root.ThemeRegistry.get(settings.theme);
    const preset = getActivePreset();
    if (!theme || !preset) return;

    const svgs = theme.svgs;
    const isLightMode = detectLightMode();

    stage.classList.add('cfx-stage');
    stage.classList.toggle('cfx-paused', Boolean(settings.paused));
    stage.classList.toggle('cfx-no-lights', !settings.showLights);
    stage.classList.toggle('cfx-no-diorama', !settings.showDiorama);
    stage.classList.toggle('cfx-snow-dusting', Boolean(settings.showSnowDusting));
    stage.classList.toggle('cfx-streak-glow', Boolean(settings.showStreakGlow));
    applyThemeVars(stage, preset, isLightMode);

    // 0. Animated 2-ribbon Aurora Borealis glow behind graph (toggleable)
    let aurora = stage.querySelector('.cfx-aurora-layer');
    if (settings.showAurora) {
      if (!aurora) {
        aurora = document.createElement('div');
        aurora.className = 'cfx-aurora-layer cfx-injected';
        aurora.setAttribute('aria-hidden', 'true');
        aurora.innerHTML = '<div class="cfx-aurora-ribbon cfx-aurora-ribbon-1"></div><div class="cfx-aurora-ribbon cfx-aurora-ribbon-2"></div>';
        stage.prepend(aurora);
      }
    } else if (aurora) {
      aurora.remove();
    }

    // Subtle staggered shimmer on a tasteful subset of Level 4 cells
    const lv4Cells = stage.querySelectorAll('td.ContributionCalendar-day[data-level="4"]');
    lv4Cells.forEach((cell, idx) => {
      if (idx % 3 === 0) {
        cell.classList.add('cfx-shimmer');
        cell.style.setProperty('--cfx-shimmer-delay', `${((idx * 1.1) % 4.4).toFixed(1)}s`);
      }
    });

    // Longest Streak luminous trail (when streak >= 3 days)
    stage.querySelectorAll('.cfx-streak-day').forEach((cell) => {
      cell.classList.remove('cfx-streak-day');
      cell.style.removeProperty('--cfx-streak-delay');
    });
    const parsedStats = root.StatsParser ? root.StatsParser.parseGraphStats(stage) : null;
    if (settings.showStreakGlow && parsedStats && parsedStats.longestStreakDates && parsedStats.longestStreakDates.length >= 3) {
      const dateIndexMap = new Map(parsedStats.longestStreakDates.map((d, idx) => [d, idx]));
      stage.querySelectorAll('td.ContributionCalendar-day[data-date]').forEach((cell) => {
        const d = cell.getAttribute('data-date');
        if (dateIndexMap.has(d)) {
          const idx = dateIndexMap.get(d);
          cell.classList.add('cfx-streak-day');
          cell.style.setProperty('--cfx-streak-delay', `${((idx * 0.14) % 3.2).toFixed(2)}s`);
        }
      });
    }

    // 1. Roofline fairy lights + snow overhang
    let roofline = stage.querySelector('.cfx-roofline');
    if (settings.showLights) {
      if (!roofline) {
        roofline = document.createElement('div');
        roofline.className = 'cfx-roofline cfx-injected';
        stage.prepend(roofline);
      }
      roofline.innerHTML = svgs.buildRoofline(preset.bulbs, isLightMode);
    } else if (roofline) {
      roofline.remove();
    }

    // 2. Reindeer sleigh container
    let sleigh = stage.querySelector('.cfx-sleigh');
    if (!sleigh) {
      sleigh = document.createElement('div');
      sleigh.className = 'cfx-sleigh cfx-injected';
      sleigh.innerHTML = svgs.SLEIGH;
      stage.appendChild(sleigh);
    }

    // 3. Snow & burst particles canvas
    let canvas = stage.querySelector('.cfx-snow-canvas');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'cfx-snow-canvas cfx-injected';
      canvas.setAttribute('aria-hidden', 'true');
      stage.appendChild(canvas);
    }

    if (!snowEngine) {
      snowEngine = new root.SnowEngine(canvas, stage, {
        density: settings.snowDensity,
        paused: settings.paused,
        isLightMode
      });
    } else {
      snowEngine.updateConfig({
        density: settings.snowDensity,
        paused: settings.paused,
        isLightMode
      });
    }

    // 4. Pure scenic bottom snowbank with configurable Cozy Cabin, Rudolph, Snowman, Evolving Tree & Gift Pile
    let footer = stage.querySelector('.cfx-diorama-footer');
    if (settings.showDiorama) {
      if (!footer) {
        footer = document.createElement('div');
        footer.className = 'cfx-diorama-footer cfx-injected';
        stage.appendChild(footer);
      }

      const treeWasOff = footer.querySelector('.cfx-tree-btn.cfx-lights-off') !== null;
      const hearthWasOff = footer.querySelector('.cfx-cabin-btn.cfx-hearth-off') !== null;
      const stats = parsedStats || { totalContributions: 250 };
      const treeTier = svgs.getTreeTier(stats.totalContributions);
      const treeSvg = svgs.buildChristmasTree(treeTier.tier);
      const treeTooltip = `CommitFX: ${treeTier.name} (Cấp ${treeTier.tier}/5 · ${stats.totalContributions.toLocaleString()} commits) — Click bật/tắt đèn`;
      const scene = settings.dioramaScene || 'full';

      const snowmanHtml = `<button type="button" class="cfx-prop-btn cfx-snowman-btn" title="CommitFX: Click để người tuyết tung tuyết!" aria-label="Người tuyết tương tác">${svgs.SNOWMAN}</button>`;
      const treeHtml = `<button type="button" class="cfx-prop-btn cfx-tree-btn ${treeWasOff ? 'cfx-lights-off' : ''}" title="${treeTooltip}" aria-label="${treeTier.name}">${treeSvg}</button>`;
      const rudolphHtml = `<button type="button" class="cfx-prop-btn cfx-rudolph-btn" title="CommitFX: Tuần lộc Rudolph mũi đỏ — Click để nhảy vui!" aria-label="Tuần lộc Rudolph">${svgs.RUDOLPH}</button>`;
      const cabinHtml = `<button type="button" class="cfx-prop-btn cfx-cabin-btn ${hearthWasOff ? 'cfx-hearth-off' : ''}" title="CommitFX: Ngôi nhà gỗ tuyết — Click để bật/tắt lò sưởi & khói ống khói!" aria-label="Ngôi nhà gỗ tuyết">${svgs.COZY_CABIN}</button>`;
      const giftsHtml = `<button type="button" class="cfx-prop-btn cfx-gifts-btn" title="CommitFX: Click để mở Thẻ tổng kết Noel!" aria-label="Cụm hộp quà Noel - mở thẻ tổng kết">${svgs.GIFT_PILE}</button>`;

      let leftProps = '';
      let rightProps = '';
      if (scene === 'cabin') {
        leftProps = `${cabinHtml}${treeHtml}`;
        rightProps = `${giftsHtml}`;
      } else if (scene === 'rudolph') {
        leftProps = `${rudolphHtml}${treeHtml}`;
        rightProps = `${giftsHtml}`;
      } else if (scene === 'classic') {
        leftProps = `${snowmanHtml}${treeHtml}`;
        rightProps = `${giftsHtml}`;
      } else {
        // 'full': rich winter village across both snowbank sides
        leftProps = `${snowmanHtml}${treeHtml}`;
        rightProps = `${rudolphHtml}${cabinHtml}${giftsHtml}`;
      }

      footer.innerHTML = `
        ${svgs.buildSnowbank(isLightMode)}
        <div class="cfx-props-group">${leftProps}</div>
        <div class="cfx-props-group">${rightProps}</div>
      `;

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
            x: cRect.left - sRect.left + cRect.width * 0.72,
            y: cRect.top - sRect.top + 4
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
              cRect.left - sRect.left + cRect.width * 0.72,
              cRect.top - sRect.top + 4,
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
        const currentPreset = getActivePreset();
        snowEngine.spawnBurst(
          cRect.left - sRect.left + cRect.width / 2,
          cRect.top - sRect.top + cRect.height / 2,
          currentPreset ? currentPreset.burstColors : null,
          level >= 4 ? 22 : level >= 3 ? 14 : 8
        );
      };
      stage.addEventListener('click', cellClickHandler);
    }

    // 7. Interactive snow dusting when brushing over Lv3/Lv4 cells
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
            if (node.nodeType === 1 && (node.matches?.('.js-calendar-graph, .ContributionCalendar-grid') || node.querySelector?.('.js-calendar-graph'))) {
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
      if (message.type === 'COMMITFX_EXPORT_PNG') {
        const stage = activeStage || findGraphStageElement();
        if (!stage || !root.Exporter) {
          if (typeof sendResponse === 'function') {
            sendResponse({ ok: false, error: 'Hãy mở trang profile GitHub để chụp ảnh.' });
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
