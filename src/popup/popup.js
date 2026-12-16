(() => {
  const root = window.CommitFX;

  let settings = { ...root.DEFAULT_SETTINGS };

  const appEl = document.getElementById('app');
  const themeBadge = document.getElementById('themeBadge');
  const themeSegEl = document.getElementById('themeSegmented');
  const toggleEnabled = document.getElementById('toggleEnabled');
  const toggleAurora = document.getElementById('toggleAurora');
  const toggleLights = document.getElementById('toggleLights');
  const toggleDiorama = document.getElementById('toggleDiorama');
  const toggleSnowDusting = document.getElementById('toggleSnowDusting');
  const toggleRadarFX = document.getElementById('toggleRadarFX');
  const toggleBurst = document.getElementById('toggleBurst');
  const presetListEl = document.getElementById('presetList');
  const presetCountEl = document.getElementById('presetCount');
  const presetsHeading = document.getElementById('presetsHeading');
  const densityHeading = document.getElementById('densityHeading');
  const dioramaHeading = document.getElementById('dioramaHeading');
  const snowSegEl = document.getElementById('snowSegmented');
  const sceneSegEl = document.getElementById('sceneSegmented');
  const labelAurora = document.getElementById('labelAurora');
  const labelLights = document.getElementById('labelLights');
  const labelDiorama = document.getElementById('labelDiorama');
  const labelDusting = document.getElementById('labelDusting');
  const labelRadar = document.getElementById('labelRadar');
  const labelBurst = document.getElementById('labelBurst');
  const btnExport = document.getElementById('btnExport');
  const exportLabel = document.getElementById('exportLabel');
  const exportStatus = document.getElementById('exportStatus');
  const btnSleigh = document.getElementById('btnSleigh');
  const specialActionIcon = document.getElementById('specialActionIcon');
  const specialActionLabel = document.getElementById('specialActionLabel');
  const btnPause = document.getElementById('btnPause');
  const pauseLabel = document.getElementById('pauseLabel');

  // Preview elements
  const previewStage = document.getElementById('previewStage');
  const previewRoofline = document.getElementById('previewRoofline');
  const previewGrid = document.getElementById('previewGrid');
  const previewSnowbank = document.getElementById('previewSnowbank');
  const previewCanvas = document.getElementById('previewCanvas');
  const pCtx = previewCanvas.getContext('2d');

  const ICON_SLEIGH = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" fill="none">' +
    '<path d="M2 11.5H12.5C13.8 11.5 14.5 10.6 14.5 9.5M3.5 9.5H11L12 7.5H10.2L9.5 8.5H4.5L3.5 9.5Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="6.5" cy="5.5" r="1.4" fill="currentColor"/>' +
    '</svg>';

  const ICON_FIREWORKS = '<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 16 16" fill="none">' +
    '<path d="M8 1.8V4.6M8 11.4V14.2M1.8 8H4.6M11.4 8H14.2M3.6 3.6L5.5 5.5M10.5 10.5L12.4 12.4M12.4 3.6L10.5 5.5M5.5 10.5L3.6 12.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>' +
    '<circle cx="8" cy="8" r="1.5" fill="currentColor"/>' +
    '</svg>';

  const SCENE_OPTIONS = {
    noel: [
      { id: 'full', label: 'Full' },
      { id: 'cabin', label: 'Cabin' },
      { id: 'rudolph', label: 'Rudolph' },
      { id: 'classic', label: 'Classic' }
    ],
    tet: [
      { id: 'full', label: 'Full' },
      { id: 'lion', label: 'Lion' },
      { id: 'tea', label: 'Tea' },
      { id: 'minimal', label: 'Minimal' }
    ]
  };

  // Deterministic miniature grid (18 cols x 4 rows)
  const PREVIEW_CELLS = [];
  for (let i = 0; i < 18 * 4; i++) {
    const h = Math.abs(Math.sin(i * 19.13 + 3.7) * 43758.54) % 1;
    let level = 0;
    if (h > 0.84) level = 4;
    else if (h > 0.66) level = 3;
    else if (h > 0.45) level = 2;
    else if (h > 0.25) level = 1;
    PREVIEW_CELLS.push({ level, isSpecial: i === 66 });
  }

  let previewParticles = [];
  let previewRaf = null;
  let statusTimer = null;

  function getActiveTheme() {
    return root.ThemeRegistry.get(settings.theme) || root.ThemeRegistry.get('noel');
  }

  function isTetActive() {
    const theme = getActiveTheme();
    return Boolean(theme && theme.id === 'tet');
  }

  function showExportStatus(text, isError = false) {
    clearTimeout(statusTimer);
    exportStatus.textContent = text;
    exportStatus.classList.add('is-visible');
    exportStatus.classList.toggle('is-error', isError);
    statusTimer = setTimeout(() => {
      exportStatus.classList.remove('is-visible');
    }, 4500);
  }

  function initPreviewParticles() {
    const w = previewStage.clientWidth || 316;
    const h = previewStage.clientHeight || 98;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    previewCanvas.width = w * dpr;
    previewCanvas.height = h * dpr;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    const isTet = isTetActive();
    const count = settings.snowDensity === 'heavy'
      ? (isTet ? 36 : 62)
      : settings.snowDensity === 'light'
        ? (isTet ? 14 : 24)
        : 0;
    const colors = (preset && preset.petalColors) || ['#fde047', '#fbbf24', '#fef08a'];

    previewParticles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: isTet ? (Math.random() * 1.4 + 1.2) : (Math.random() * 1.45 + 0.6),
      speed: Math.random() * 0.55 + 0.26,
      alpha: Math.random() * 0.48 + 0.36,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.05,
      color: colors[idx % colors.length],
      isMote: isTet && idx % 3 === 0
    }));
  }

  function tickPreviewParticles() {
    const w = previewStage.clientWidth || 316;
    const h = previewStage.clientHeight || 98;
    pCtx.clearRect(0, 0, w, h);

    if (settings.enabled && !settings.paused && settings.snowDensity !== 'off') {
      const isTet = isTetActive();
      for (const f of previewParticles) {
        f.phase += 0.032;
        if (f.isMote) {
          f.y -= f.speed * 0.45;
          f.x += Math.sin(f.phase) * 0.22;
          if (f.y < -2) { f.y = h + 2; f.x = Math.random() * w; }
          pCtx.beginPath();
          pCtx.arc(f.x, f.y, 0.9, 0, Math.PI * 2);
          pCtx.fillStyle = `rgba(254, 240, 138, ${f.alpha})`;
          pCtx.fill();
        } else if (isTet) {
          f.y += f.speed;
          f.x += Math.sin(f.phase) * 0.34 + 0.16;
          f.rot += f.rotSpeed;
          if (f.y > h) { f.y = -3; f.x = Math.random() * w; }
          if (f.x > w) f.x = 0;
          pCtx.save();
          pCtx.translate(f.x, f.y);
          pCtx.rotate(f.rot);
          pCtx.scale(1, 0.5 + 0.5 * Math.abs(Math.cos(f.phase)));
          pCtx.globalAlpha = f.alpha;
          pCtx.fillStyle = f.color;
          pCtx.beginPath();
          pCtx.ellipse(0, 0, f.r * 1.2, f.r * 0.72, 0, 0, Math.PI * 2);
          pCtx.fill();
          pCtx.restore();
        } else {
          f.y += f.speed;
          f.x += Math.sin(f.phase) * 0.25 + 0.14;
          if (f.y > h) { f.y = -2; f.x = Math.random() * w; }
          if (f.x > w) f.x = 0;
          pCtx.beginPath();
          pCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          pCtx.fillStyle = `rgba(244, 248, 255, ${f.alpha})`;
          pCtx.fill();
        }
      }
      pCtx.globalAlpha = 1;
      previewRaf = requestAnimationFrame(tickPreviewParticles);
    } else {
      previewRaf = null;
    }
  }

  function syncPreviewLoop() {
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = null;
    }
    initPreviewParticles();
    if (settings.enabled && !settings.paused && settings.snowDensity !== 'off') {
      previewRaf = requestAnimationFrame(tickPreviewParticles);
    } else {
      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }
  }

  function renderPreview() {
    const theme = getActiveTheme();
    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    if (!theme || !preset) return;

    const isTet = theme.id === 'tet';
    const pal = preset.dark;
    const auroraBg = settings.showAurora ? `${pal.auroraPrimary}, ${pal.auroraSecondary}, ` : '';
    previewStage.style.background = `${auroraBg}${pal.stageBg}`;
    theme.svgs.setSvgContent(previewRoofline, settings.showLights ? theme.svgs.buildRoofline(preset.bulbs, false) : '');
    theme.svgs.setSvgContent(
      previewSnowbank,
      settings.showDiorama
        ? (isTet ? theme.svgs.buildSnowbank(false, preset.id) : theme.svgs.buildSnowbank(false))
        : ''
    );

    const dustCap3 = isTet ? 'inset 0 2px 0 rgba(254,240,138,0.86), ' : 'inset 0 2px 0 rgba(248,250,252,0.9), ';
    const dustCap4 = isTet ? 'inset 0 2px 0 rgba(254,249,195,0.94), ' : 'inset 0 2px 0 rgba(248,250,252,0.94), ';

    previewGrid.replaceChildren();
    PREVIEW_CELLS.forEach((cell) => {
      const el = document.createElement('div');
      el.className = 'preview-cell';
      if (cell.isSpecial) {
        el.style.backgroundColor = isTet ? '#b91c1c' : '#15803d';
        el.style.backgroundImage = preset.xmasBg;
        el.style.boxShadow = '0 0 8px rgba(253, 224, 71, 0.92)';
      } else {
        el.style.backgroundColor = pal.levels[cell.level];
        if (cell.level === 1) {
          el.style.boxShadow = `0 0 4px ${pal.glow1}`;
        } else if (cell.level === 2) {
          el.style.boxShadow = `0 0 6px ${pal.glow2}`;
        } else if (cell.level === 3) {
          el.style.backgroundImage = preset.lv3Bg;
          const cap = settings.showSnowDusting ? dustCap3 : '';
          el.style.boxShadow = `${cap}0 0 8px ${pal.glow3}`;
        } else if (cell.level === 4) {
          el.style.backgroundImage = preset.lv4Bg;
          const cap = settings.showSnowDusting ? dustCap4 : '';
          el.style.boxShadow = `${cap}0 0 10px ${pal.glow4}`;
        }
      }
      previewGrid.appendChild(el);
    });

    syncPreviewLoop();
  }

  function renderPresets() {
    const theme = getActiveTheme();
    const presets = theme ? Object.values(theme.presets) : [];
    const activePreset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    presetCountEl.textContent = `${presets.length} themes`;
    presetListEl.replaceChildren();

    presets.forEach((preset) => {
      const active = activePreset && activePreset.id === preset.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-card ${active ? 'is-active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', active ? 'true' : 'false');

      const pal = preset.dark;

      const info = document.createElement('div');
      info.className = 'preset-info';
      const nameEl = document.createElement('div');
      nameEl.className = 'preset-name';
      nameEl.textContent = preset.name;
      const descEl = document.createElement('div');
      descEl.className = 'preset-desc';
      descEl.textContent = preset.description;
      info.append(nameEl, descEl);

      const swatches = document.createElement('div');
      swatches.className = 'preset-swatches';
      swatches.setAttribute('aria-hidden', 'true');
      [0, 1, 2, 3, 4].forEach((lvl) => {
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.style.backgroundColor = pal.levels[lvl];
        if (lvl === 3) sw.style.backgroundImage = preset.lv3Bg;
        if (lvl === 4) sw.style.backgroundImage = preset.lv4Bg;
        swatches.appendChild(sw);
      });

      btn.append(info, swatches);
      btn.addEventListener('click', () => updateSetting({ preset: preset.id }));
      presetListEl.appendChild(btn);
    });
  }

  function renderSceneButtons() {
    const isTet = isTetActive();
    const options = isTet ? SCENE_OPTIONS.tet : SCENE_OPTIONS.noel;
    const validIds = options.map((o) => o.id);
    const activeScene = validIds.includes(settings.dioramaScene) ? settings.dioramaScene : 'full';

    sceneSegEl.replaceChildren();
    options.forEach((opt) => {
      const isAct = opt.id === activeScene;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `seg-btn ${isAct ? 'is-active' : ''}`;
      btn.dataset.scene = opt.id;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
      btn.textContent = opt.label;
      btn.addEventListener('click', () => updateSetting({ dioramaScene: opt.id }));
      sceneSegEl.appendChild(btn);
    });
  }

  function renderControls() {
    const theme = getActiveTheme();
    const isTet = isTetActive();

    document.body.classList.toggle('is-tet', isTet);
    appEl.classList.toggle('is-disabled', !settings.enabled);
    themeBadge.textContent = isTet ? 'Tết v0.4' : 'Noel v0.4';
    presetsHeading.textContent = isTet ? 'Tết Presets' : 'Noel Presets';
    densityHeading.textContent = isTet ? 'Blossoms & Gold' : 'Snowfall';
    dioramaHeading.textContent = isTet ? 'Tết Diorama' : 'Winter Diorama';

    labelAurora.textContent = isTet ? 'Giao Thừa sky glow' : 'Night sky aurora';
    labelLights.textContent = isTet ? 'Swaying silk lanterns' : 'Roofline fairy lights & snow';
    labelDiorama.textContent = isTet ? 'Cloud ground, Lion & evolving tree' : 'Snowbank, characters & evolving tree';
    labelDusting.textContent = isTet ? 'Hover blossom pollen (Lv3–4)' : 'Hover snow dusting (Lv3–4)';
    labelRadar.textContent = isTet ? 'Hoa Đăng Pulse Radar (Activity)' : 'Aurora Pulse Radar (Activity)';
    labelBurst.textContent = isTet ? 'Click firework bursts' : 'Click particle bursts';

    if (!btnExport.disabled) {
      exportLabel.textContent = isTet ? 'Export Tết Snapshot (PNG 2x)' : 'Export Noel Snapshot (PNG 2x)';
    }

    specialActionLabel.textContent = isTet ? 'Fireworks' : 'Summon Sleigh';
    if (theme && theme.svgs) {
      theme.svgs.setSvgContent(specialActionIcon, isTet ? ICON_FIREWORKS : ICON_SLEIGH);
    }

    toggleEnabled.checked = Boolean(settings.enabled);
    toggleAurora.checked = Boolean(settings.showAurora);
    toggleLights.checked = Boolean(settings.showLights);
    toggleDiorama.checked = Boolean(settings.showDiorama);
    toggleSnowDusting.checked = Boolean(settings.showSnowDusting);
    toggleRadarFX.checked = Boolean(settings.showRadarFX);
    toggleBurst.checked = Boolean(settings.showClickBurst);
    pauseLabel.textContent = settings.paused ? 'Resume' : 'Pause';

    themeSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.theme === (theme ? theme.id : 'noel');
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });

    snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.density === settings.snowDensity;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });

    renderSceneButtons();
  }

  function renderAll() {
    renderControls();
    renderPresets();
    renderPreview();
  }

  async function updateSetting(partial) {
    settings = { ...settings, ...partial };
    renderAll();
    await root.Storage.saveSettings(partial);
  }

  async function sendToActiveTab(message) {
    const api = root.API;
    if (!api || !api.tabs || !api.tabs.query) return null;
    try {
      const tabs = await new Promise((resolve) => {
        const res = api.tabs.query({ active: true, currentWindow: true }, resolve);
        if (res && typeof res.then === 'function') res.then(resolve).catch(() => resolve([]));
      });
      if (!tabs || !tabs[0] || tabs[0].id === undefined) return null;

      return await new Promise((resolve) => {
        try {
          const res = api.tabs.sendMessage(tabs[0].id, message, (reply) => {
            if (api.runtime && api.runtime.lastError) {
              resolve(null);
              return;
            }
            resolve(reply || null);
          });
          if (res && typeof res.then === 'function') {
            res.then(resolve).catch(() => resolve(null));
          }
        } catch (_err) {
          resolve(null);
        }
      });
    } catch (_err) {
      return null;
    }
  }

  // Event bindings
  themeSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextThemeId = btn.dataset.theme;
      const nextTheme = root.ThemeRegistry.get(nextThemeId);
      if (!nextTheme) return;
      updateSetting({
        theme: nextTheme.id,
        preset: nextTheme.defaultPreset,
        dioramaScene: 'full'
      });
    });
  });

  toggleEnabled.addEventListener('change', (e) => updateSetting({ enabled: e.target.checked }));
  toggleAurora.addEventListener('change', (e) => updateSetting({ showAurora: e.target.checked }));
  toggleLights.addEventListener('change', (e) => updateSetting({ showLights: e.target.checked }));
  toggleDiorama.addEventListener('change', (e) => updateSetting({ showDiorama: e.target.checked }));
  toggleSnowDusting.addEventListener('change', (e) => updateSetting({ showSnowDusting: e.target.checked }));
  toggleRadarFX.addEventListener('change', (e) => updateSetting({ showRadarFX: e.target.checked }));
  toggleBurst.addEventListener('change', (e) => updateSetting({ showClickBurst: e.target.checked }));

  snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting({ snowDensity: btn.dataset.density }));
  });

  btnPause.addEventListener('click', () => updateSetting({ paused: !settings.paused }));

  btnSleigh.addEventListener('click', () => {
    sendToActiveTab({
      type: isTetActive() ? 'COMMITFX_TRIGGER_FIREWORKS' : 'COMMITFX_TRIGGER_SLEIGH'
    });
  });

  btnExport.addEventListener('click', async () => {
    btnExport.disabled = true;
    exportLabel.textContent = 'Exporting PNG 2x...';
    const reply = await sendToActiveTab({ type: 'COMMITFX_EXPORT_PNG' });
    btnExport.disabled = false;
    exportLabel.textContent = isTetActive()
      ? 'Export Tết Snapshot (PNG 2x)'
      : 'Export Noel Snapshot (PNG 2x)';

    if (reply && reply.ok) {
      showExportStatus(`Saved ${reply.filename}`, false);
    } else {
      const msg = (reply && reply.error) || 'Open a GitHub profile page to export.';
      showExportStatus(msg, true);
    }
  });

  async function init() {
    settings = await root.Storage.getSettings();
    renderAll();
  }

  init();
})();
