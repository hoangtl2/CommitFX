(() => {
  const root = window.CommitFX;
  const theme = root.ThemeRegistry.get('noel');
  const presets = Object.values(theme.presets);

  let settings = { ...root.DEFAULT_SETTINGS };

  const appEl = document.getElementById('app');
  const toggleEnabled = document.getElementById('toggleEnabled');
  const toggleAurora = document.getElementById('toggleAurora');
  const toggleLights = document.getElementById('toggleLights');
  const toggleDiorama = document.getElementById('toggleDiorama');
  const toggleSnowDusting = document.getElementById('toggleSnowDusting');
  const toggleStreakGlow = document.getElementById('toggleStreakGlow');
  const toggleBurst = document.getElementById('toggleBurst');
  const presetListEl = document.getElementById('presetList');
  const snowSegEl = document.getElementById('snowSegmented');
  const sceneSegEl = document.getElementById('sceneSegmented');
  const btnExport = document.getElementById('btnExport');
  const exportLabel = document.getElementById('exportLabel');
  const exportStatus = document.getElementById('exportStatus');
  const btnSleigh = document.getElementById('btnSleigh');
  const btnPause = document.getElementById('btnPause');
  const pauseLabel = document.getElementById('pauseLabel');

  // Preview elements
  const previewStage = document.getElementById('previewStage');
  const previewRoofline = document.getElementById('previewRoofline');
  const previewGrid = document.getElementById('previewGrid');
  const previewSnowbank = document.getElementById('previewSnowbank');
  const previewCanvas = document.getElementById('previewCanvas');
  const pCtx = previewCanvas.getContext('2d');

  // Deterministic miniature grid (18 cols x 4 rows)
  const PREVIEW_CELLS = [];
  for (let i = 0; i < 18 * 4; i++) {
    const h = Math.abs(Math.sin(i * 19.13 + 3.7) * 43758.54) % 1;
    let level = 0;
    if (h > 0.84) level = 4;
    else if (h > 0.66) level = 3;
    else if (h > 0.45) level = 2;
    else if (h > 0.25) level = 1;
    PREVIEW_CELLS.push({ level, isXmas: i === 66 });
  }

  let previewFlakes = [];
  let previewRaf = null;
  let statusTimer = null;

  function showExportStatus(text, isError = false) {
    clearTimeout(statusTimer);
    exportStatus.textContent = text;
    exportStatus.classList.add('is-visible');
    exportStatus.classList.toggle('is-error', isError);
    statusTimer = setTimeout(() => {
      exportStatus.classList.remove('is-visible');
    }, 4500);
  }

  function initPreviewSnow() {
    const w = previewStage.clientWidth || 316;
    const h = previewStage.clientHeight || 98;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    previewCanvas.width = w * dpr;
    previewCanvas.height = h * dpr;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = settings.snowDensity === 'heavy' ? 62 : settings.snowDensity === 'light' ? 24 : 0;
    previewFlakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.45 + 0.6,
      speed: Math.random() * 0.58 + 0.28,
      alpha: Math.random() * 0.52 + 0.32,
      phase: Math.random() * Math.PI * 2
    }));
  }

  function tickPreviewSnow() {
    const w = previewStage.clientWidth || 316;
    const h = previewStage.clientHeight || 98;
    pCtx.clearRect(0, 0, w, h);

    if (settings.enabled && !settings.paused && settings.snowDensity !== 'off') {
      for (const f of previewFlakes) {
        f.y += f.speed;
        f.phase += 0.03;
        f.x += Math.sin(f.phase) * 0.25 + 0.14;
        if (f.y > h) { f.y = -2; f.x = Math.random() * w; }
        if (f.x > w) f.x = 0;
        pCtx.beginPath();
        pCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        pCtx.fillStyle = `rgba(244, 248, 255, ${f.alpha})`;
        pCtx.fill();
      }
      previewRaf = requestAnimationFrame(tickPreviewSnow);
    } else {
      previewRaf = null;
    }
  }

  function syncPreviewLoop() {
    if (previewRaf) {
      cancelAnimationFrame(previewRaf);
      previewRaf = null;
    }
    initPreviewSnow();
    if (settings.enabled && !settings.paused && settings.snowDensity !== 'off') {
      previewRaf = requestAnimationFrame(tickPreviewSnow);
    } else {
      pCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
    }
  }

  function renderPreview() {
    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    if (!preset) return;

    const pal = preset.dark;
    const auroraBg = settings.showAurora ? `${pal.auroraPrimary}, ${pal.auroraSecondary}, ` : '';
    previewStage.style.background = `${auroraBg}${pal.stageBg}`;
    previewRoofline.innerHTML = settings.showLights ? theme.svgs.buildRoofline(preset.bulbs, false) : '';
    previewSnowbank.innerHTML = settings.showDiorama ? theme.svgs.buildSnowbank(false) : '';

    previewGrid.innerHTML = '';
    PREVIEW_CELLS.forEach((cell, idx) => {
      const el = document.createElement('div');
      el.className = 'preview-cell';
      if (cell.isXmas) {
        el.style.backgroundColor = '#15803d';
        el.style.backgroundImage = preset.xmasBg;
        el.style.boxShadow = '0 0 8px rgba(253, 224, 71, 0.9)';
      } else {
        el.style.backgroundColor = pal.levels[cell.level];
        if (cell.level === 1) {
          el.style.boxShadow = `0 0 4px ${pal.glow1}`;
        } else if (cell.level === 2) {
          el.style.boxShadow = `0 0 6px ${pal.glow2}`;
        } else if (cell.level === 3) {
          el.style.backgroundImage = preset.lv3Bg;
          const cap = settings.showSnowDusting ? 'inset 0 2px 0 rgba(248,250,252,0.9), ' : '';
          el.style.boxShadow = `${cap}0 0 8px ${pal.glow3}`;
        } else if (cell.level === 4) {
          el.style.backgroundImage = preset.lv4Bg;
          const cap = settings.showSnowDusting ? 'inset 0 2px 0 rgba(248,250,252,0.94), ' : '';
          el.style.boxShadow = `${cap}0 0 10px ${pal.glow4}`;
        }
      }
      // Show a mini sample streak highlight in the live preview when enabled
      if (settings.showStreakGlow && idx >= 28 && idx <= 32 && cell.level > 0) {
        el.style.outline = '1.2px solid rgba(253, 224, 71, 0.8)';
      }
      previewGrid.appendChild(el);
    });

    syncPreviewLoop();
  }

  function renderPresets() {
    presetListEl.innerHTML = '';
    presets.forEach((preset) => {
      const active = settings.preset === preset.id;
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

  function renderControls() {
    appEl.classList.toggle('is-disabled', !settings.enabled);
    toggleEnabled.checked = Boolean(settings.enabled);
    toggleAurora.checked = Boolean(settings.showAurora);
    toggleLights.checked = Boolean(settings.showLights);
    toggleDiorama.checked = Boolean(settings.showDiorama);
    toggleSnowDusting.checked = Boolean(settings.showSnowDusting);
    toggleStreakGlow.checked = Boolean(settings.showStreakGlow);
    toggleBurst.checked = Boolean(settings.showClickBurst);
    pauseLabel.textContent = settings.paused ? 'Tiếp tục' : 'Tạm dừng';

    snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.density === settings.snowDensity;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });

    sceneSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.scene === (settings.dioramaScene || 'full');
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });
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
  toggleEnabled.addEventListener('change', (e) => updateSetting({ enabled: e.target.checked }));
  toggleAurora.addEventListener('change', (e) => updateSetting({ showAurora: e.target.checked }));
  toggleLights.addEventListener('change', (e) => updateSetting({ showLights: e.target.checked }));
  toggleDiorama.addEventListener('change', (e) => updateSetting({ showDiorama: e.target.checked }));
  toggleSnowDusting.addEventListener('change', (e) => updateSetting({ showSnowDusting: e.target.checked }));
  toggleStreakGlow.addEventListener('change', (e) => updateSetting({ showStreakGlow: e.target.checked }));
  toggleBurst.addEventListener('change', (e) => updateSetting({ showClickBurst: e.target.checked }));

  snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting({ snowDensity: btn.dataset.density }));
  });

  sceneSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting({ dioramaScene: btn.dataset.scene }));
  });

  btnPause.addEventListener('click', () => updateSetting({ paused: !settings.paused }));

  btnSleigh.addEventListener('click', () => {
    sendToActiveTab({ type: 'COMMITFX_TRIGGER_SLEIGH' });
  });

  btnExport.addEventListener('click', async () => {
    btnExport.disabled = true;
    exportLabel.textContent = 'Đang xuất PNG 2x...';
    const reply = await sendToActiveTab({ type: 'COMMITFX_EXPORT_PNG' });
    btnExport.disabled = false;
    exportLabel.textContent = 'Chụp ảnh bảng Noel (PNG 2x)';

    if (reply && reply.ok) {
      showExportStatus(`Đã tải ${reply.filename}`, false);
    } else {
      const msg = (reply && reply.error) || 'Hãy mở trang profile GitHub để chụp ảnh.';
      showExportStatus(msg, true);
    }
  });

  async function init() {
    settings = await root.Storage.getSettings();
    renderAll();
  }

  init();
})();
