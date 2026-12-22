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
  const btnDragon = document.getElementById('btnDragon');
  const dragonActionIcon = document.getElementById('dragonActionIcon');
  const btnPause = document.getElementById('btnPause');
  const pauseActionIcon = document.getElementById('pauseActionIcon');
  const pauseLabel = document.getElementById('pauseLabel');

  // Preview elements
  const previewStage = document.getElementById('previewStage');
  const previewSunburst = document.getElementById('previewSunburst');
  const previewRoofline = document.getElementById('previewRoofline');
  const previewGrid = document.getElementById('previewGrid');
  const previewSnowbank = document.getElementById('previewSnowbank');
  const previewCanvas = document.getElementById('previewCanvas');
  const pCtx = previewCanvas.getContext('2d');

  const ICON_SLEIGH = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M2 11.5H12.5C13.8 11.5 14.5 10.6 14.5 9.5M3.5 9.5H11L12 7.5H10.2L9.5 8.5H4.5L3.5 9.5Z" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>' +
    '<circle cx="6.5" cy="5.5" r="1.4" fill="currentColor"/>' +
    '</svg>';

  const ICON_FIREWORKS = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M8 1.8V4.6M8 11.4V14.2M1.8 8H4.6M11.4 8H14.2M3.6 3.6L5.5 5.5M10.5 10.5L12.4 12.4M12.4 3.6L10.5 5.5M5.5 10.5L3.6 12.4" stroke="currentColor" stroke-width="1.45" stroke-linecap="round"/>' +
    '<circle cx="8" cy="8" r="1.5" fill="currentColor"/>' +
    '</svg>';

  const ICON_DRAGON = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M2 10.5C4 7.2 6.5 11.5 9 8C10.8 5.5 12.5 5 14 6.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>' +
    '<circle cx="13.6" cy="4.2" r="1.3" fill="currentColor"/>' +
    '</svg>';

  const ICON_WAVE = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M1.5 8.5C3.5 5.5 5.5 11.5 8 8.5C10.5 5.5 12.5 11.5 14.5 8.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
    '<circle cx="5.2" cy="4.2" r="1.1" fill="currentColor"/>' +
    '<circle cx="11.2" cy="3.5" r="0.9" fill="currentColor"/>' +
    '</svg>';

  const ICON_MANTA = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M13 8L7 2.5L4.5 8L7 13.5L13 8Z" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round"/>' +
    '<path d="M4.5 8H1.5" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>' +
    '</svg>';

  const ICON_SURGE = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M9.2 1.8L3.8 8.8H8L6.8 14.2L12.2 7.2H8L9.2 1.8Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
    '</svg>';

  const ICON_TRAIN = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 16 16" fill="none">' +
    '<path d="M1.5 10.5H12.2C13.8 10.5 14.6 9.6 14.6 8.5C14.6 7.4 13.4 6.2 11.4 6.2H1.5V10.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/>' +
    '<line x1="3.5" y1="8.2" x2="10.5" y2="8.2" stroke="currentColor" stroke-width="1.2"/>' +
    '</svg>';

  const ICON_PAUSE = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 16 16" fill="none">' +
    '<rect x="4" y="3" width="3" height="10" rx="1" fill="currentColor"/>' +
    '<rect x="9" y="3" width="3" height="10" rx="1" fill="currentColor"/>' +
    '</svg>';

  const ICON_PLAY = '<svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" viewBox="0 0 16 16" fill="none">' +
    '<path d="M4.5 3.2L12.8 8L4.5 12.8V3.2Z" fill="currentColor"/>' +
    '</svg>';

  // Strictly English display labels for presets (keeps theme data files untouched)
  const PRESET_DISPLAY_NAMES = {
    evergreen: 'Evergreen & Gift',
    nordic: 'Nordic Frost',
    village: 'Snow Village',
    'mai-vang': 'Imperial Lacquer',
    'dao-xuan': 'Peach Blossom',
    'hoi-an': 'Lantern River',
    abyssal: 'Abyssal Glow',
    coral: 'Sunlit Coral',
    kelp: 'Kelp Twilight',
    sodium: 'Sodium Rain',
    crossing: 'Cyan Crossing',
    izakaya: 'Izakaya Dusk'
  };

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
    ],
    reef: [
      { id: 'full', label: 'Full' },
      { id: 'reef', label: 'Reef' },
      { id: 'clam', label: 'Clam' },
      { id: 'minimal', label: 'Minimal' }
    ],
    'tokyo-rain': [
      { id: 'full', label: 'Full' },
      { id: 'tower', label: 'Tower' },
      { id: 'kiosk', label: 'Kiosk' },
      { id: 'minimal', label: 'Minimal' }
    ]
  };

  // Deterministic miniature grid (18 cols x 5 rows)
  const PREVIEW_CELLS = [];
  for (let i = 0; i < 18 * 5; i++) {
    const h = Math.abs(Math.sin(i * 19.13 + 3.7) * 43758.54) % 1;
    let level = 0;
    if (h > 0.84) level = 4;
    else if (h > 0.66) level = 3;
    else if (h > 0.45) level = 2;
    else if (h > 0.25) level = 1;
    PREVIEW_CELLS.push({ level, isSpecial: i === 84 });
  }

  let previewParticles = [];
  let previewRaf = null;
  let statusTimer = null;
  const reducedMotionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  let prefersReducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);

  function shouldAnimatePreview() {
    return settings.enabled
      && !settings.paused
      && settings.snowDensity !== 'off'
      && !prefersReducedMotion
      && !document.hidden;
  }

  function getActiveTheme() {
    return root.ThemeRegistry.get(settings.theme) || root.ThemeRegistry.get('noel');
  }

  function isTetActive() {
    const theme = getActiveTheme();
    return Boolean(theme && theme.id === 'tet');
  }

  function isReefActive() {
    const theme = getActiveTheme();
    return Boolean(theme && theme.id === 'reef');
  }

  function isCityActive() {
    const theme = getActiveTheme();
    return Boolean(theme && theme.id === 'tokyo-rain');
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
    const w = previewStage.clientWidth || 306;
    const h = previewStage.clientHeight || 108;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    previewCanvas.width = w * dpr;
    previewCanvas.height = h * dpr;
    pCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const preset = root.ThemeRegistry.getPreset(settings.theme, settings.preset);
    const isTet = isTetActive();
    const isReef = isReefActive();
    const isCity = isCityActive();
    const count = settings.snowDensity === 'heavy'
      ? (isTet ? 56 : isCity ? 60 : isReef ? 46 : 52)
      : settings.snowDensity === 'light'
        ? (isTet ? 22 : isCity ? 24 : isReef ? 18 : 20)
        : 0;
    const colors = (preset && preset.petalColors) || ['#fde047', '#fbbf24', '#fef08a'];

    previewParticles = Array.from({ length: count }, (_, idx) => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: isTet ? (Math.random() * 1.4 + 1.4) : isReef ? (Math.random() * 1.8 + 0.9) : (Math.random() * 1.45 + 0.6),
      speed: isCity ? (Math.random() * 2.2 + 2.6) : (Math.random() * 0.45 + 0.22),
      alpha: Math.random() * 0.48 + 0.36,
      phase: Math.random() * Math.PI * 2,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.05,
      color: colors[idx % colors.length],
      kind: isReef
        ? 'bubble'
        : isCity
          ? 'rain'
          : !isTet
            ? 'snow'
            : (idx % 6 === 0 ? 'lantern' : idx % 6 === 1 ? 'lixi' : 'flower')
    }));
  }

  function tickPreviewParticles() {
    const w = previewStage.clientWidth || 306;
    const h = previewStage.clientHeight || 108;
    pCtx.clearRect(0, 0, w, h);

    if (shouldAnimatePreview()) {
      for (const f of previewParticles) {
        f.phase += 0.032;
        if (f.kind === 'lantern') {
          f.y -= f.speed * 0.65;
          f.x += Math.sin(f.phase) * 0.22;
          if (f.y < -8) { f.y = h + 6; f.x = Math.random() * w; }
          pCtx.save();
          pCtx.globalAlpha = f.alpha;
          pCtx.fillStyle = '#f97316';
          pCtx.fillRect(f.x - 2.4, f.y - 3, 4.8, 6);
          pCtx.fillStyle = '#fef08a';
          pCtx.beginPath();
          pCtx.arc(f.x, f.y + 0.8, 1.3, 0, Math.PI * 2);
          pCtx.fill();
          pCtx.restore();
        } else if (f.kind === 'lixi') {
          f.y -= f.speed * 0.72;
          f.x += Math.sin(f.phase) * 0.26;
          if (f.y < -8) { f.y = h + 6; f.x = Math.random() * w; }
          pCtx.save();
          pCtx.translate(f.x, f.y);
          pCtx.rotate(Math.sin(f.phase) * 0.16);
          pCtx.globalAlpha = f.alpha;
          pCtx.fillStyle = '#ef4444';
          pCtx.strokeStyle = '#fde047';
          pCtx.lineWidth = 0.6;
          pCtx.fillRect(-2.4, -3.2, 4.8, 6.4);
          pCtx.strokeRect(-2.4, -3.2, 4.8, 6.4);
          pCtx.fillStyle = '#fef08a';
          pCtx.beginPath();
          pCtx.arc(0, -0.4, 1, 0, Math.PI * 2);
          pCtx.fill();
          pCtx.restore();
        } else if (f.kind === 'flower') {
          f.x += f.speed * 0.85;
          f.y += f.speed * 0.5;
          f.rot += f.rotSpeed;
          if (f.x > w + 4) f.x = -4;
          if (f.y > h + 4) { f.y = -4; f.x = Math.random() * w; }
          pCtx.save();
          pCtx.translate(f.x, f.y);
          pCtx.rotate(f.rot);
          pCtx.globalAlpha = f.alpha;
          pCtx.fillStyle = f.color;
          for (let k = 0; k < 5; k++) {
            const a = (k * Math.PI * 2) / 5;
            pCtx.beginPath();
            pCtx.arc(Math.cos(a) * f.r * 0.52, Math.sin(a) * f.r * 0.52, f.r * 0.44, 0, Math.PI * 2);
            pCtx.fill();
          }
          pCtx.restore();
        } else if (f.kind === 'bubble') {
          f.y -= f.speed * 0.72;
          f.x += Math.sin(f.phase) * 0.24;
          if (f.y < -6) { f.y = h + 6; f.x = Math.random() * w; }
          pCtx.save();
          pCtx.globalAlpha = f.alpha;
          pCtx.strokeStyle = f.color;
          pCtx.lineWidth = 0.8;
          pCtx.beginPath();
          pCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          pCtx.stroke();
          pCtx.restore();
        } else if (f.kind === 'rain') {
          f.y += f.speed;
          f.x -= 0.75;
          if (f.y > h + 8) { f.y = -10; f.x = Math.random() * (w + 40); }
          if (f.x < -8) f.x = w + 6;
          pCtx.save();
          pCtx.globalAlpha = f.alpha * 0.65;
          pCtx.strokeStyle = f.color;
          pCtx.lineWidth = 0.9;
          pCtx.beginPath();
          pCtx.moveTo(f.x, f.y);
          pCtx.lineTo(f.x - 2.2, f.y + 8);
          pCtx.stroke();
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
    if (shouldAnimatePreview()) {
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
    const isReef = theme.id === 'reef';
    const isCity = theme.id === 'tokyo-rain';
    const pal = preset.dark;
    const auroraBg = settings.showAurora ? `${pal.auroraPrimary}, ${pal.auroraSecondary}, ` : '';
    previewStage.style.background = `${auroraBg}${pal.stageBg}`;

    if (isTet && settings.showAurora && typeof theme.svgs.buildDongSonBackdrop === 'function') {
      theme.svgs.setSvgContent(previewSunburst, theme.svgs.buildDongSonBackdrop(pal.sunColor || '#fde047'));
    } else {
      previewSunburst.replaceChildren();
    }

    theme.svgs.setSvgContent(previewRoofline, settings.showLights ? theme.svgs.buildRoofline(preset.bulbs, false) : '');
    theme.svgs.setSvgContent(
      previewSnowbank,
      settings.showDiorama
        ? (isTet ? theme.svgs.buildBalustrade(false) : theme.svgs.buildSnowbank(false))
        : ''
    );

    const dustCap3 = isTet
      ? 'inset 0 2px 0 rgba(254,240,138,0.86), '
      : isReef
        ? 'inset 0 1.5px 0 rgba(204,251,241,0.75), '
        : isCity
          ? 'inset 0 1.5px 0 rgba(253,224,71,0.65), '
          : 'inset 0 2px 0 rgba(248,250,252,0.9), ';
    const dustCap4 = isTet
      ? 'inset 0 2px 0 rgba(254,249,195,0.94), '
      : isReef
        ? 'inset 0 1.5px 0 rgba(236,254,255,0.85), '
        : isCity
          ? 'inset 0 1.5px 0 rgba(254,249,195,0.75), '
          : 'inset 0 2px 0 rgba(248,250,252,0.94), ';

    previewGrid.replaceChildren();
    PREVIEW_CELLS.forEach((cell) => {
      const el = document.createElement('div');
      el.className = 'preview-cell';
      if (cell.isSpecial) {
        el.style.backgroundColor = isTet ? '#b91c1c' : isReef ? '#0d9488' : isCity ? '#7f1d1d' : '#15803d';
        el.style.backgroundImage = preset.xmasBg;
        el.style.boxShadow = '0 0 8px rgba(253, 224, 71, 0.92)';
      } else {
        el.style.backgroundColor = pal.levels[cell.level];
        if (cell.level === 1) {
          if (preset.lv1Bg) el.style.backgroundImage = preset.lv1Bg;
          el.style.boxShadow = `0 0 6px ${pal.glow1}`;
        } else if (cell.level === 2) {
          if (preset.lv2Bg) el.style.backgroundImage = preset.lv2Bg;
          el.style.boxShadow = `0 0 8px ${pal.glow2}`;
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
    presetCountEl.textContent = `${presets.length} styles`;
    presetListEl.replaceChildren();

    presets.forEach((preset) => {
      const active = activePreset && activePreset.id === preset.id;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `preset-card ${active ? 'is-active' : ''}`;
      btn.setAttribute('role', 'radio');
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      if (preset.description) {
        btn.title = preset.description;
      }

      const pal = preset.dark;

      const left = document.createElement('span');
      left.className = 'preset-left';

      const radio = document.createElement('span');
      radio.className = 'preset-radio';
      radio.setAttribute('aria-hidden', 'true');

      const nameEl = document.createElement('span');
      nameEl.className = 'preset-name';
      nameEl.textContent = PRESET_DISPLAY_NAMES[preset.id] || preset.shortName || preset.name;

      left.append(radio, nameEl);

      const swatches = document.createElement('div');
      swatches.className = 'preset-swatches';
      swatches.setAttribute('aria-hidden', 'true');
      [0, 1, 2, 3, 4].forEach((lvl) => {
        const sw = document.createElement('span');
        sw.className = 'swatch';
        sw.style.backgroundColor = pal.levels[lvl];
        if (lvl === 1 && preset.lv1Bg) sw.style.backgroundImage = preset.lv1Bg;
        if (lvl === 2 && preset.lv2Bg) sw.style.backgroundImage = preset.lv2Bg;
        if (lvl === 3) sw.style.backgroundImage = preset.lv3Bg;
        if (lvl === 4) sw.style.backgroundImage = preset.lv4Bg;
        swatches.appendChild(sw);
      });

      btn.append(left, swatches);
      btn.addEventListener('click', () => updateSetting({ preset: preset.id }));
      presetListEl.appendChild(btn);
    });
  }

  function renderSceneButtons() {
    const theme = getActiveTheme();
    const themeId = theme ? theme.id : 'noel';
    const options = SCENE_OPTIONS[themeId] || SCENE_OPTIONS.noel;
    const validIds = options.map((o) => o.id);
    const activeScene = validIds.includes(settings.dioramaScene) ? settings.dioramaScene : 'full';

    sceneSegEl.replaceChildren();
    options.forEach((opt) => {
      const isAct = opt.id === activeScene;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `opt-btn ${isAct ? 'is-active' : ''}`;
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
    const isReef = isReefActive();
    const isCity = isCityActive();

    document.body.classList.toggle('is-tet', isTet);
    document.body.classList.toggle('is-reef', isReef);
    document.body.classList.toggle('is-city', isCity);
    appEl.classList.toggle('is-disabled', !settings.enabled);
    themeBadge.textContent = isTet
      ? 'Spring Lacquer'
      : isReef
        ? 'Pelagic Glass'
        : isCity
          ? 'Wet Asphalt'
          : 'Winter Pine';
    presetsHeading.textContent = 'Palette';
    densityHeading.textContent = isTet ? 'Particles' : isReef ? 'Bubbles' : isCity ? 'Rainfall' : 'Snowfall';
    dioramaHeading.textContent = 'Scene';

    labelAurora.textContent = isTet
      ? 'Sunburst sky motif'
      : isReef
        ? 'Surface caustic rays'
        : isCity
          ? 'Distant street bokeh'
          : 'Night sky aurora';
    labelLights.textContent = isTet
      ? 'Branches & firecrackers'
      : isReef
        ? 'Depth ruler & glass rim'
        : isCity
          ? 'Wet asphalt reflections'
          : 'Roofline fairy lights';
    labelDiorama.textContent = isTet
      ? 'Lion, drum & bonsai'
      : isReef
        ? 'Seabed, reef & clam'
        : isCity
          ? 'Breaker, kiosk & tower'
          : 'Snowbank, cast & tree';
    labelDusting.textContent = isTet
      ? 'Hover blossom pollen'
      : isReef
        ? 'Hover plankton swirl'
        : isCity
          ? 'Hover rain splash'
          : 'Hover snow dusting';
    labelRadar.textContent = isTet
      ? 'Bronze drum radar'
      : isReef
        ? 'Bathymetry sonar radar'
        : isCity
          ? 'Metro hub radar'
          : 'Aurora pulse radar';
    labelBurst.textContent = isTet
      ? 'Click firework bursts'
      : isReef
        ? 'Click bubble bursts'
        : isCity
          ? 'Click puddle ripples'
          : 'Click particle bursts';

    if (!btnExport.disabled) {
      exportLabel.textContent = 'Export Snapshot';
    }

    const hasSecondAction = isTet || isReef || isCity;
    btnDragon.classList.toggle('is-hidden', !hasSecondAction);
    const secondLabel = btnDragon.querySelector('span:last-child');
    if (secondLabel) {
      secondLabel.textContent = isTet ? 'Dragon' : isReef ? 'Manta' : isCity ? 'Train' : 'Dragon';
    }
    specialActionLabel.textContent = isTet
      ? 'Firecrackers'
      : isReef
        ? 'Wave'
        : isCity
          ? 'Surge'
          : 'Sleigh';
    if (theme && theme.svgs) {
      theme.svgs.setSvgContent(
        specialActionIcon,
        isTet ? ICON_FIREWORKS : isReef ? ICON_WAVE : isCity ? ICON_SURGE : ICON_SLEIGH
      );
      theme.svgs.setSvgContent(
        dragonActionIcon,
        isTet ? ICON_DRAGON : isReef ? ICON_MANTA : isCity ? ICON_TRAIN : ICON_DRAGON
      );
      theme.svgs.setSvgContent(pauseActionIcon, settings.paused ? ICON_PLAY : ICON_PAUSE);
    }

    toggleEnabled.checked = Boolean(settings.enabled);
    toggleAurora.checked = Boolean(settings.showAurora);
    toggleLights.checked = Boolean(settings.showLights);
    toggleDiorama.checked = Boolean(settings.showDiorama);
    toggleSnowDusting.checked = Boolean(settings.showSnowDusting);
    toggleRadarFX.checked = Boolean(settings.showRadarFX);
    toggleBurst.checked = Boolean(settings.showClickBurst);
    pauseLabel.textContent = settings.paused ? 'Resume' : 'Pause';

    themeSegEl.querySelectorAll('.pill-btn').forEach((btn) => {
      const isAct = btn.dataset.theme === (theme ? theme.id : 'noel');
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-checked', isAct ? 'true' : 'false');
    });

    snowSegEl.querySelectorAll('.opt-btn').forEach((btn) => {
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
  themeSegEl.querySelectorAll('.pill-btn').forEach((btn) => {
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

  snowSegEl.querySelectorAll('.opt-btn').forEach((btn) => {
    btn.addEventListener('click', () => updateSetting({ snowDensity: btn.dataset.density }));
  });

  btnPause.addEventListener('click', () => updateSetting({ paused: !settings.paused }));

  btnSleigh.addEventListener('click', () => {
    const msgType = isTetActive()
      ? 'COMMITFX_TRIGGER_FIRECRACKER'
      : isReefActive()
        ? 'COMMITFX_TRIGGER_REEF_WAVE'
        : isCityActive()
          ? 'COMMITFX_TRIGGER_POWER_SURGE'
          : 'COMMITFX_TRIGGER_SLEIGH';
    sendToActiveTab({ type: msgType });
  });

  btnDragon.addEventListener('click', () => {
    const msgType = isReefActive()
      ? 'COMMITFX_TRIGGER_MANTA'
      : isCityActive()
        ? 'COMMITFX_TRIGGER_SHINKANSEN'
        : 'COMMITFX_TRIGGER_DRAGON';
    sendToActiveTab({ type: msgType });
  });

  btnExport.addEventListener('click', async () => {
    btnExport.disabled = true;
    exportLabel.textContent = 'Exporting PNG...';
    const reply = await sendToActiveTab({ type: 'COMMITFX_EXPORT_PNG' });
    btnExport.disabled = false;
    exportLabel.textContent = 'Export Snapshot';

    if (reply && reply.ok) {
      showExportStatus(`Saved ${reply.filename}`, false);
    } else {
      const msg = (reply && reply.error) || 'Open a GitHub profile to export.';
      showExportStatus(msg, true);
    }
  });

  if (reducedMotionQuery) {
    const onMotionChange = (e) => {
      prefersReducedMotion = e.matches;
      syncPreviewLoop();
    };
    if (typeof reducedMotionQuery.addEventListener === 'function') {
      reducedMotionQuery.addEventListener('change', onMotionChange);
    } else if (typeof reducedMotionQuery.addListener === 'function') {
      reducedMotionQuery.addListener(onMotionChange);
    }
  }

  document.addEventListener('visibilitychange', () => syncPreviewLoop());

  async function init() {
    settings = await root.Storage.getSettings();
    renderAll();
  }

  init();
})();
