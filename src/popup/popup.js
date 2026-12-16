(() => {
  const root = window.CommitFX;
  const theme = root.ThemeRegistry.get('noel');
  const presets = Object.values(theme.presets);

  let settings = { ...root.DEFAULT_SETTINGS };

  const appEl = document.getElementById('app');
  const toggleEnabled = document.getElementById('toggleEnabled');
  const toggleLights = document.getElementById('toggleLights');
  const toggleDiorama = document.getElementById('toggleDiorama');
  const toggleBurst = document.getElementById('toggleBurst');
  const presetListEl = document.getElementById('presetList');
  const snowSegEl = document.getElementById('snowSegmented');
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

  function initPreviewSnow() {
    const w = previewStage.clientWidth || 316;
    const h = previewStage.clientHeight || 98;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    previewCanvas.width = w * dpr;
    previewCanvas.height = h * dpr;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const count = settings.snowDensity === 'heavy' ? 42 : settings.snowDensity === 'light' ? 18 : 0;
    previewFlakes = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: Math.random() * 1.4 + 0.6,
      speed: Math.random() * 0.55 + 0.25,
      alpha: Math.random() * 0.5 + 0.3,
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
        f.x += Math.sin(f.phase) * 0.25 + 0.12;
        if (f.y > h) { f.y = -2; f.x = Math.random() * w; }
        if (f.x > w) f.x = 0;
        pCtx.beginPath();
        pCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        pCtx.fillStyle = `rgba(241, 245, 249, ${f.alpha})`;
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
    PREVIEW_CELLS.forEach((cell) => {
      const el = document.createElement('div');
      el.className = 'preview-cell';
      if (cell.isXmas) {
        el.style.backgroundColor = '#15803d';
        el.style.backgroundImage = preset.xmasBg;
        el.style.boxShadow = '0 0 8px rgba(253, 224, 71, 0.9)';
      } else {
        el.style.backgroundColor = pal.levels[cell.level];
        if (cell.level === 1) {
          el.style.boxShadow = `0 0 3px ${pal.glow1}`;
        } else if (cell.level === 2) {
          el.style.boxShadow = `0 0 5px ${pal.glow2}`;
        } else if (cell.level === 3) {
          el.style.backgroundImage = preset.lv3Bg;
          el.style.boxShadow = `0 0 7px ${pal.glow3}`;
        } else if (cell.level === 4) {
          el.style.backgroundImage = preset.lv4Bg;
          el.style.boxShadow = `0 0 9px ${pal.glow4}`;
        }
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
    toggleLights.checked = Boolean(settings.showLights);
    toggleDiorama.checked = Boolean(settings.showDiorama);
    toggleBurst.checked = Boolean(settings.showClickBurst);
    pauseLabel.textContent = settings.paused ? 'Tiếp tục' : 'Tạm dừng';

    snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
      const isAct = btn.dataset.density === settings.snowDensity;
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
    if (!api || !api.tabs || !api.tabs.query) return;
    try {
      const tabs = await new Promise((resolve) => {
        const res = api.tabs.query({ active: true, currentWindow: true }, resolve);
        if (res && typeof res.then === 'function') res.then(resolve).catch(() => resolve([]));
      });
      if (tabs && tabs[0] && tabs[0].id !== undefined) {
        const sendRes = api.tabs.sendMessage(tabs[0].id, message);
        if (sendRes && typeof sendRes.catch === 'function') {
          sendRes.catch(() => {});
        }
      }
    } catch (_err) {
      // Active tab is not a GitHub page; safely ignore.
    }
  }

  // Event bindings
  toggleEnabled.addEventListener('change', (e) => updateSetting({ enabled: e.target.checked }));
  toggleLights.addEventListener('change', (e) => updateSetting({ showLights: e.target.checked }));
  toggleDiorama.addEventListener('change', (e) => updateSetting({ showDiorama: e.target.checked }));
  toggleBurst.addEventListener('change', (e) => updateSetting({ showClickBurst: e.target.checked }));

  snowSegEl.querySelectorAll('.seg-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting({ snowDensity: btn.dataset.density }));
  });

  btnPause.addEventListener('click', () => updateSetting({ paused: !settings.paused }));

  btnSleigh.addEventListener('click', () => {
    sendToActiveTab({ type: 'COMMITFX_TRIGGER_SLEIGH' });
  });

  async function init() {
    settings = await root.Storage.getSettings();
    renderAll();
  }

  init();
})();
