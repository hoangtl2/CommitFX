(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  // Upgraded richer snowfall densities (v0.2)
  const DENSITY_MAP = {
    off: { dust: 0, medium: 0, crystals: 0 },
    light: { dust: 34, medium: 26, crystals: 8 },
    heavy: { dust: 88, medium: 74, crystals: 24 }
  };

  const TET_DENSITY_MAP = {
    off: { lanterns: 0, lixi: 0, petals: 0, motes: 0 },
    light: { lanterns: 7, lixi: 7, petals: 28, motes: 18 },
    heavy: { lanterns: 18, lixi: 18, petals: 72, motes: 44 }
  };

  const REEF_DENSITY_MAP = {
    off: { bubbles: 0, plankton: 0, jellies: 0, fish: 0 },
    light: { bubbles: 22, plankton: 16, jellies: 3, fish: 4 },
    heavy: { bubbles: 52, plankton: 38, jellies: 7, fish: 9 }
  };

  const CITY_DENSITY_MAP = {
    off: { drops: 0, streaks: 0 },
    light: { drops: 42, streaks: 1 },
    heavy: { drops: 108, streaks: 3 }
  };

  class SnowEngine {
    constructor(canvas, container, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.container = container;
      this.mode = options.mode || 'noel';
      this.density = options.density || 'heavy';
      this.paused = Boolean(options.paused);
      this.isLightMode = Boolean(options.isLightMode);
      this.petalColors = Array.isArray(options.petalColors) && options.petalColors.length
        ? options.petalColors
        : ['#fde047', '#facc15', '#fbbf24', '#fef08a'];
      this.burstColors = Array.isArray(options.burstColors) && options.burstColors.length
        ? options.burstColors
        : ['#fde047', '#fbbf24', '#ef4444', '#fff7ed', '#fb923c'];
      this.visible = true;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.windX = 0.2;
      this.targetWindX = 0.2;
      this.pointerX = -999;
      this.pointerY = -999;
      this.flakes = [];
      this.stars = [];
      this.lanterns = [];
      this.floatingLixi = [];
      this.petals = [];
      this.motes = [];
      this.bubbles = [];
      this.plankton = [];
      this.miniJellies = [];
      this.bgFish = [];
      this.bubbleBursts = [];
      this.rainDrops = [];
      this.ripples = [];
      this.splashes = [];
      this.carStreaks = [];
      this.confetti = [];
      this.bursts = [];
      this.rockets = [];
      this.dragon = null;
      this.manta = null;
      this.shinkansen = null;
      this.fireworkTimers = new Set();
      this.smokeOrigin = null;
      this.smokePuffs = [];
      this.smokeTick = 0;
      this.rafId = null;
      this.width = 0;
      this.height = 0;

      this._onResize = this.resize.bind(this);
      this._onMouseMove = this._handleMouseMove.bind(this);
      this._tick = this._tick.bind(this);

      this.resizeObserver = new ResizeObserver(this._onResize);
      this.resizeObserver.observe(this.container);

      this.intersectionObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          this.visible = Boolean(entry && entry.isIntersecting);
          this._syncLoop();
        },
        { threshold: 0.05 }
      );
      this.intersectionObserver.observe(this.container);

      this.container.addEventListener('mousemove', this._onMouseMove, { passive: true });
      this.resize();
      this._syncLoop();
    }

    _handleMouseMove(event) {
      const rect = this.container.getBoundingClientRect();
      if (rect.width <= 0) return;
      this.pointerX = event.clientX - rect.left;
      this.pointerY = event.clientY - rect.top;
      const norm = this.pointerX / rect.width - 0.5;
      this.targetWindX = norm * 1.05;
    }

    resize() {
      const rect = this.container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = rect.width;
      this.height = rect.height;
      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this._initAmbient();
    }

    _initAmbient() {
      if (this.mode === 'tet') {
        this._initTetParticles();
      } else if (this.mode === 'reef') {
        this._initReefParticles();
      } else if (this.mode === 'tokyo-rain') {
        this._initCityRain();
      } else {
        this._initFlakes();
        this._initStars();
      }
    }

    _initCityRain() {
      const spec = CITY_DENSITY_MAP[this.density] || CITY_DENSITY_MAP.heavy;
      const w = this.width || 600;
      const h = this.height || 180;
      this.rainDrops = Array.from({ length: spec.drops }, (_, idx) => {
        const layer = idx % 3; // 0: far mist, 1: mid sheet, 2: foreground crisp drops
        const scale = layer === 0 ? 0.65 : layer === 1 ? 1.0 : 1.35;
        return {
          layer,
          x: Math.random() * (w + 140),
          y: Math.random() * h,
          len: (8 + Math.random() * 11) * scale,
          vy: (3.6 + Math.random() * 2.8) * scale,
          vx: (-1.15 - Math.random() * 0.35) * scale,
          alpha: (layer === 0 ? 0.14 : layer === 1 ? 0.26 : 0.42) + Math.random() * 0.12,
          color: this.petalColors[idx % this.petalColors.length] || 'rgba(203, 213, 225, 0.55)'
        };
      });
      this.carStreaks = Array.from({ length: spec.streaks }, (_, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        return {
          x: Math.random() * w,
          dir,
          speed: dir * (2.6 + Math.random() * 2.4),
          len: 54 + Math.random() * 48,
          isRed: dir < 0,
          yOff: 10 + (idx % 3) * 8
        };
      });
    }

    _initReefParticles() {
      const spec = REEF_DENSITY_MAP[this.density] || REEF_DENSITY_MAP.heavy;
      const w = this.width || 600;
      const h = this.height || 180;
      this.bubbles = Array.from({ length: spec.bubbles }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 1.1 + Math.random() * 2.5,
        vy: -(0.28 + Math.random() * 0.62),
        vx: (Math.random() - 0.5) * 0.16,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.42,
        color: this.petalColors[idx % this.petalColors.length] || '#99f6e4'
      }));
      this.plankton = Array.from({ length: spec.plankton }, (_, idx) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.8 + Math.random() * 1.35,
        vx: (Math.random() - 0.5) * 0.18,
        vy: -(0.04 + Math.random() * 0.12),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.34 + Math.random() * 0.48,
        color: this.petalColors[idx % this.petalColors.length] || '#5eead4'
      }));
      this.miniJellies = Array.from({ length: spec.jellies }, (_, idx) => ({
        x: 24 + Math.random() * Math.max(80, w - 48),
        y: Math.random() * h,
        r: 4.5 + Math.random() * 3.4,
        vy: -(0.18 + Math.random() * 0.24),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.26,
        color: this.petalColors[idx % this.petalColors.length] || '#5eead4'
      }));
      this.bgFish = Array.from({ length: spec.fish }, (_, idx) => {
        const dir = idx % 2 === 0 ? 1 : -1;
        return {
          x: Math.random() * w,
          y: 26 + Math.random() * Math.max(40, h - 72),
          dir,
          vx: dir * (0.38 + Math.random() * 0.55),
          len: 4.8 + Math.random() * 3.8,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.26 + Math.random() * 0.28,
          color: this.petalColors[idx % this.petalColors.length] || '#99f6e4'
        };
      });
    }

    _initStars() {
      const w = this.width || 600;
      const h = this.height || 180;
      this.stars = Array.from({ length: 14 }, () => ({
        x: Math.random() * w,
        y: 14 + Math.random() * (h * 0.45),
        r: Math.random() * 1.1 + 0.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.018 + Math.random() * 0.02
      }));
    }

    _initFlakes() {
      const spec = DENSITY_MAP[this.density] || DENSITY_MAP.heavy;
      const w = this.width || 600;
      const h = this.height || 180;
      const flakes = [];

      // Layer 1: Fine ambient snow dust
      for (let i = 0; i < spec.dust; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 0.9 + 0.55,
          speed: Math.random() * 0.42 + 0.24,
          opacity: Math.random() * 0.4 + 0.22,
          phase: Math.random() * Math.PI * 2,
          kind: 'dot'
        });
      }

      // Layer 2: Soft luminous snowballs
      for (let i = 0; i < spec.medium; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.45 + 1.1,
          speed: Math.random() * 0.72 + 0.44,
          opacity: Math.random() * 0.45 + 0.42,
          phase: Math.random() * Math.PI * 2,
          kind: 'glowDot'
        });
      }

      // Layer 3: Crisp rotating 6-point crystal flakes
      for (let i = 0; i < spec.crystals; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.9 + 2.4,
          speed: Math.random() * 0.6 + 0.46,
          opacity: Math.random() * 0.36 + 0.5,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.032,
          kind: 'crystal'
        });
      }

      this.flakes = flakes;
    }

    _initTetParticles() {
      const spec = TET_DENSITY_MAP[this.density] || TET_DENSITY_MAP.heavy;
      const w = this.width || 600;
      const h = this.height || 180;

      // Upward-drifting glowing Sky Lanterns (Thiên Đăng — opposite gravity to Noel snow!)
      this.lanterns = Array.from({ length: spec.lanterns }, () => ({
        x: 20 + Math.random() * Math.max(40, w - 40),
        y: Math.random() * h,
        size: 4.4 + Math.random() * 4.2,
        speedY: -(0.22 + Math.random() * 0.28),
        sway: Math.random() * Math.PI * 2,
        alpha: 0.36 + Math.random() * 0.4
      }));

      // Upward-drifting glowing mini Red Lì Xì Envelopes (Lộc Xuân bay lên!)
      this.floatingLixi = Array.from({ length: spec.lixi }, () => ({
        x: 20 + Math.random() * Math.max(40, w - 40),
        y: Math.random() * h,
        size: 4.8 + Math.random() * 3.4,
        speedY: -(0.26 + Math.random() * 0.32),
        sway: Math.random() * Math.PI * 2,
        tilt: (Math.random() - 0.5) * 0.32,
        alpha: 0.44 + Math.random() * 0.38
      }));

      // 4x Dense layered wind-swept 5-petal blossoms & 3D tumbling petals
      this.petals = Array.from({ length: spec.petals }, (_, i) => {
        const isFlower5 = i % 2 === 0;
        const isFar = i % 3 === 0;
        return {
          x: Math.random() * w,
          y: Math.random() * h,
          r: isFlower5 ? (isFar ? 2.1 + Math.random() * 1.1 : 3.0 + Math.random() * 1.9) : (1.8 + Math.random() * 1.7),
          vx: (isFar ? 0.26 : 0.46) + Math.random() * 0.45,
          vy: (isFar ? 0.18 : 0.28) + Math.random() * 0.36,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.052,
          flipPhase: Math.random() * Math.PI * 2,
          color: this.petalColors[i % this.petalColors.length],
          alpha: isFar ? (0.34 + Math.random() * 0.26) : (0.62 + Math.random() * 0.34),
          kind: isFlower5 ? 'flower5' : 'petal'
        };
      });

      this.motes = Array.from({ length: spec.motes }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.1,
        speedY: -(0.12 + Math.random() * 0.22),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.28 + Math.random() * 0.46
      }));
    }

    updateConfig({ mode, density, paused, isLightMode, petalColors, burstColors }) {
      let needReinit = false;
      if (mode !== undefined && mode !== this.mode) {
        this.mode = mode;
        needReinit = true;
      }
      if (density !== undefined && density !== this.density) {
        this.density = density;
        needReinit = true;
      }
      if (paused !== undefined) {
        this.paused = Boolean(paused);
      }
      if (isLightMode !== undefined) {
        this.isLightMode = Boolean(isLightMode);
      }
      if (Array.isArray(petalColors) && petalColors.length) {
        const changed = petalColors.join(',') !== this.petalColors.join(',');
        this.petalColors = petalColors;
        if (changed && (this.mode === 'tet' || this.mode === 'reef' || this.mode === 'tokyo-rain')) {
          needReinit = true;
        }
      }
      if (Array.isArray(burstColors) && burstColors.length) {
        this.burstColors = burstColors;
      }
      if (needReinit) {
        this._initAmbient();
      }
      if (this.paused || this.density === 'off') {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
      this._syncLoop();
    }

    spawnBurst(x, y, colors, count = 20) {
      const palette = colors && colors.length ? colors : this.burstColors;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = Math.random() * 2.5 + 1.0;
        this.bursts.push({
          x,
          y,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.9,
          gravity: 0.06,
          decay: 0.024,
          life: 1,
          r: Math.random() * 1.9 + 1.15,
          color: palette[i % palette.length],
          trail: false
        });
      }
      this._syncLoop();
    }

    spawnBubbleBurst(x, y, count = 14) {
      const colors = this.petalColors.length ? this.petalColors : ['#ccfbf1', '#5eead4', '#99f6e4'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
        const speed = 0.65 + Math.random() * 1.5;
        this.bubbleBursts.push({
          x: x + (Math.random() - 0.5) * 10,
          y: y + (Math.random() - 0.5) * 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed * 0.65 - 0.85,
          r: 1.4 + Math.random() * 2.6,
          life: 1.0 + Math.random() * 0.25,
          decay: 0.02 + Math.random() * 0.012,
          color: colors[i % colors.length]
        });
      }
      this._syncLoop();
    }

    launchBubbleColumn(x, y, count = 34) {
      for (let i = 0; i < count; i++) {
        this.bubbleBursts.push({
          x: x + (Math.random() - 0.5) * 20,
          y: y + (Math.random() - 0.5) * 12,
          vx: (Math.random() - 0.35) * 0.9,
          vy: -(1.4 + Math.random() * 2.7),
          r: 1.8 + Math.random() * 3.8,
          life: 1.2 + Math.random() * 0.35,
          decay: 0.016 + Math.random() * 0.008,
          color: i % 3 === 0 ? '#ffffff' : '#99f6e4'
        });
      }
      this._syncLoop();
    }

    spawnRipple(x, y, color) {
      const c = color || (this.burstColors && this.burstColors[0]) || '#fbbf24';
      this.ripples.push({ x, y, r: 2.5, life: 1, color: c, maxR: 38 });
      this.ripples.push({ x, y, r: 0.5, life: 0.85, color: c, maxR: 26 });
      this._syncLoop();
    }

    launchShinkansen(stripeColor = '#f59e0b') {
      this.shinkansen = {
        x: -240,
        y: 8,
        speed: 9.8,
        stripeColor
      };
      this._syncLoop();
    }

    spawnDust(x, y, count = 10) {
      if (this.mode === 'reef') {
        this.spawnBubbleBurst(x, y, Math.min(count, 8));
        return;
      }
      if (this.mode === 'tokyo-rain') {
        this.spawnRipple(x, y, this.burstColors[0] || '#fbbf24');
        return;
      }
      const isTet = this.mode === 'tet';
      const snowColor = this.isLightMode ? '#7dd3fc' : '#f8fafc';
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = Math.random() * 1.35 + 0.45;
        const color = isTet
          ? this.petalColors[i % this.petalColors.length]
          : (i % 3 === 0 ? '#e0f2fe' : snowColor);
        this.bursts.push({
          x: x + (Math.random() - 0.5) * 8,
          y: y + (Math.random() - 0.5) * 2,
          px: x,
          py: y,
          vx: Math.cos(angle) * speed + this.windX * 0.5,
          vy: Math.sin(angle) * speed - 0.25,
          gravity: 0.032,
          decay: 0.03,
          life: 0.95,
          r: isTet ? (Math.random() * 1.1 + 0.9) : (Math.random() * 0.95 + 0.65),
          color,
          trail: false
        });
      }
      this._syncLoop();
    }

    spawnConfettiBurst(x, y, count = 22) {
      const reds = ['#ef4444', '#dc2626', '#fb7185', '#fde047', '#f97316'];
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 1.3 + Math.random() * 3.1;
        this.confetti.push({
          x,
          y,
          vx: Math.cos(ang) * spd - 0.6,
          vy: Math.sin(ang) * spd - 1.1,
          w: 3.1 + Math.random() * 2.4,
          h: 1.7 + Math.random() * 1.5,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.24,
          life: 1,
          decay: 0.01 + Math.random() * 0.008,
          color: reds[i % reds.length]
        });
      }
      this.spawnBurst(x, y, ['#ffffff', '#fef08a', '#f97316'], 10);
      this._syncLoop();
    }

    launchGoldenDragon() {
      if (this.reducedMotion) return;
      const h = this.height || 200;
      this.dragon = {
        x: -110,
        baseY: Math.max(60, h * 0.4),
        speed: 3.6,
        phase: 0,
        segments: 26
      };
      this._syncLoop();
    }

    launchFireworksShow(colors) {
      if (this.reducedMotion) return;
      const palette = colors && colors.length ? colors : this.burstColors;
      const launches = [
        { delay: 0, xFrac: 0.24, yTarget: 0.28 },
        { delay: 220, xFrac: 0.54, yTarget: 0.22 },
        { delay: 440, xFrac: 0.76, yTarget: 0.30 },
        { delay: 700, xFrac: 0.38, yTarget: 0.24 },
        { delay: 960, xFrac: 0.65, yTarget: 0.26 }
      ];

      launches.forEach((cfg, idx) => {
        const tid = setTimeout(() => {
          this.fireworkTimers.delete(tid);
          const w = this.width || 600;
          const h = this.height || 200;
          const x = w * cfg.xFrac + (Math.random() - 0.5) * 32;
          const targetY = Math.max(32, h * cfg.yTarget);
          this.rockets.push({
            x,
            y: h - 8,
            vx: (Math.random() - 0.5) * 0.8,
            vy: -(4.6 + Math.random() * 1.3),
            targetY,
            color: palette[idx % palette.length],
            palette,
            trail: []
          });
          this._syncLoop();
        }, cfg.delay);
        this.fireworkTimers.add(tid);
      });
    }

    _explodeRocket(rocket) {
      const palette = rocket.palette || this.burstColors;
      const count = 34;
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.16;
        const ring = i % 2 === 0 ? 1 : 0.62;
        const speed = (1.8 + Math.random() * 2.2) * ring;
        this.bursts.push({
          x: rocket.x,
          y: rocket.y,
          px: rocket.x,
          py: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          gravity: 0.048,
          decay: 0.015 + Math.random() * 0.008,
          life: 1,
          r: 1.45 + Math.random() * 1.1,
          color: i % 3 === 0 ? '#ffffff' : palette[i % palette.length],
          trail: true
        });
      }
    }

    setSmokeOrigin(origin) {
      this.smokeOrigin = origin && typeof origin.x === 'number' && typeof origin.y === 'number'
        ? { x: origin.x, y: origin.y }
        : null;
      if (!this.smokeOrigin) {
        this.smokePuffs = [];
      }
      this._syncLoop();
    }

    spawnSmokePuff(x, y, count = 1) {
      for (let i = 0; i < count; i++) {
        this.smokePuffs.push({
          x: x + (Math.random() - 0.5) * 3.5,
          y: y - i * 2.5,
          vx: (Math.random() - 0.5) * 0.16,
          vy: -(0.34 + Math.random() * 0.22),
          r: 2.0 + Math.random() * 1.1,
          maxR: 6.5 + Math.random() * 3.2,
          life: 1,
          decay: 0.0085 + Math.random() * 0.004,
          phase: Math.random() * Math.PI * 2
        });
      }
      this._syncLoop();
    }

    _shouldRun() {
      const hasAmbient = !this.paused && !this.reducedMotion && this.density !== 'off' && this.visible;
      const hasSmoke = !this.paused && !this.reducedMotion && Boolean(this.smokeOrigin) && this.visible;
      const hasDynamic = (
        this.bursts.length > 0 ||
        this.bubbleBursts.length > 0 ||
        this.ripples.length > 0 ||
        this.confetti.length > 0 ||
        this.rockets.length > 0 ||
        this.smokePuffs.length > 0 ||
        Boolean(this.dragon) ||
        Boolean(this.manta) ||
        Boolean(this.shinkansen)
      ) && this.visible;
      return hasAmbient || hasSmoke || hasDynamic;
    }

    _syncLoop() {
      if (this._shouldRun()) {
        if (!this.rafId) {
          this.rafId = requestAnimationFrame(this._tick);
        }
      } else if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
    }

    _drawStar(x, y, r, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeStyle = `rgba(254, 249, 195, ${alpha})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(-r * 2.1, 0);
      ctx.lineTo(r * 2.1, 0);
      ctx.moveTo(0, -r * 2.1);
      ctx.lineTo(0, r * 2.1);
      ctx.stroke();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, alpha * 1.3)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawCrystal(x, y, r, rot, colorRgb, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(${colorRgb}, ${alpha})`;
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let a = 0; a < 3; a++) {
        const ang = (a * Math.PI) / 3;
        const dx = Math.cos(ang) * r;
        const dy = Math.sin(ang) * r;
        ctx.moveTo(-dx, -dy);
        ctx.lineTo(dx, dy);
      }
      ctx.stroke();
      ctx.restore();
    }

    _tickNoelAmbient(ctx, w, h) {
      const snowRgb = this.isLightMode ? '92, 146, 214' : '244, 248, 255';

      if (!this.isLightMode) {
        for (const s of this.stars) {
          s.phase += s.speed;
          const twinkle = 0.16 + 0.34 * (0.5 + 0.5 * Math.sin(s.phase));
          this._drawStar(s.x, s.y, s.r, twinkle);
        }
      }

      const landZone = h - 18;
      for (const f of this.flakes) {
        f.y += f.speed;
        f.phase += 0.024;
        f.x += this.windX * (f.kind === 'crystal' ? 1.2 : 0.72) + Math.sin(f.phase) * 0.32;

        let alpha = f.opacity;
        if (f.y > landZone) {
          alpha = f.opacity * Math.max(0, 1 - (f.y - landZone) / 16);
        }

        if (f.y > h - 2) {
          f.y = -4;
          f.x = Math.random() * w;
        }
        if (f.x > w + 6) f.x = -6;
        if (f.x < -6) f.x = w + 6;

        if (f.kind === 'crystal') {
          f.rot += f.rotSpeed;
          this._drawCrystal(f.x, f.y, f.r, f.rot, snowRgb, alpha);
        } else if (f.kind === 'glowDot' && !this.isLightMode) {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 1.9, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${snowRgb}, ${alpha * 0.22})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${snowRgb}, ${alpha})`;
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${snowRgb}, ${alpha})`;
          ctx.fill();
        }
      }
    }

    _drawSkyLantern(ctx, l) {
      const s = l.size;
      ctx.save();
      ctx.translate(l.x, l.y);
      const auraAlpha = this.isLightMode ? l.alpha * 0.3 : l.alpha * 0.55;
      const g = ctx.createRadialGradient(0, 0, s * 0.2, 0, 0, s * 2.3);
      g.addColorStop(0, `rgba(251, 146, 60, ${auraAlpha.toFixed(3)})`);
      g.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s * 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalAlpha = this.isLightMode ? l.alpha * 0.75 : l.alpha;
      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(-s * 0.65, -s * 0.75);
      ctx.lineTo(s * 0.65, -s * 0.75);
      ctx.lineTo(s * 0.42, s * 0.75);
      ctx.lineTo(-s * 0.42, s * 0.75);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, s * 0.25, s * 0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawFloatingLixi(ctx, item) {
      const s = item.size;
      const w = s * 1.15;
      const h = s * 1.48;
      ctx.save();
      ctx.translate(item.x, item.y);
      ctx.rotate(item.tilt + Math.sin(item.sway) * 0.14);

      // Soft golden halo
      if (!this.isLightMode) {
        ctx.fillStyle = `rgba(253, 224, 71, ${(item.alpha * 0.2).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(0, 0, s * 1.45, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = this.isLightMode ? item.alpha * 0.8 : item.alpha;
      // Red envelope body + crisp gold border
      ctx.fillStyle = '#ef4444';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.7;
      ctx.fillRect(-w / 2, -h / 2, w, h);
      ctx.strokeRect(-w / 2, -h / 2, w, h);

      // Gold flap V-line & center lucky coin dot
      ctx.beginPath();
      ctx.moveTo(-w / 2, -h * 0.26);
      ctx.quadraticCurveTo(0, -h * 0.02, w / 2, -h * 0.26);
      ctx.stroke();

      ctx.fillStyle = '#fef08a';
      ctx.beginPath();
      ctx.arc(0, -h * 0.05, s * 0.23, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawFlower5(ctx, b) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.rot);
      ctx.globalAlpha = b.alpha;
      ctx.fillStyle = b.color;
      if (b.kind === 'petal') {
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(b.flipPhase)));
        ctx.beginPath();
        ctx.ellipse(0, 0, b.r * 1.3, b.r * 0.74, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        for (let k = 0; k < 5; k++) {
          const a = (k * Math.PI * 2) / 5;
          ctx.beginPath();
          ctx.arc(Math.cos(a) * b.r * 0.55, Math.sin(a) * b.r * 0.55, b.r * 0.48, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#dc2626';
        ctx.beginPath();
        ctx.arc(0, 0, b.r * 0.26, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    _drawDragonClaw(ctx, x, y, angle, reachForward) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      const dir = reachForward ? 1 : -1;
      // Crimson elbow flame tuft
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, 3);
      ctx.lineTo(-dir * 9, 10);
      ctx.lineTo(-dir * 3, 12);
      ctx.lineTo(-dir * 7, 17);
      ctx.lineTo(dir * 2, 11);
      ctx.closePath();
      ctx.fill();

      // Muscular golden leg & forearm
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 5.4;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(dir * 5, 11);
      ctx.lineTo(dir * 13, 14);
      ctx.stroke();

      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3.4;
      ctx.beginPath();
      ctx.moveTo(0, 2);
      ctx.lineTo(dir * 5, 11);
      ctx.lineTo(dir * 13, 14);
      ctx.stroke();

      // 4 sharp ivory dragon talons
      ctx.strokeStyle = '#fef9c3';
      ctx.lineWidth = 1.45;
      const talons = [
        [dir * 18, 10],
        [dir * 19.5, 14.2],
        [dir * 17.5, 18.2],
        [dir * 12, 19.2]
      ];
      for (const [tx, ty] of talons) {
        ctx.beginPath();
        ctx.moveTo(dir * 13, 14);
        ctx.quadraticCurveTo(dir * 16.5, (14 + ty) / 2, tx, ty);
        ctx.stroke();
      }
      ctx.restore();
    }

    _drawDragonHead(ctx, hx, hy, angle, phase) {
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(angle);

      // 1. Blazing multi-tongue crimson & gold mane streaming behind crown
      const wave = Math.sin(phase * 1.6) * 2.4;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(-4, -8);
      ctx.quadraticCurveTo(-18, -18 + wave, -28, -12 + wave);
      ctx.quadraticCurveTo(-17, -9, -25, -4 - wave * 0.6);
      ctx.quadraticCurveTo(-16, -2, -26, 4 + wave * 0.7);
      ctx.quadraticCurveTo(-16, 6, -22, 12 - wave * 0.5);
      ctx.lineTo(-4, 7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.moveTo(-3, -6);
      ctx.quadraticCurveTo(-14, -14 + wave, -22, -9 + wave);
      ctx.quadraticCurveTo(-13, -5, -19, 1 - wave * 0.5);
      ctx.quadraticCurveTo(-12, 5, -17, 9 - wave * 0.4);
      ctx.lineTo(-3, 5);
      ctx.closePath();
      ctx.fill();

      // 2. Twin branched majestic ivory-gold antler horns sweeping backward
      ctx.strokeStyle = '#b45309';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.quadraticCurveTo(-12, -17, -25, -21);
      ctx.moveTo(-11, -13);
      ctx.lineTo(-14, -22);
      ctx.moveTo(-18, -18);
      ctx.lineTo(-22, -25);
      ctx.stroke();

      ctx.strokeStyle = '#fef3c7';
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      ctx.moveTo(-2, -6);
      ctx.quadraticCurveTo(-12, -17, -25, -21);
      ctx.moveTo(-11, -13);
      ctx.lineTo(-14, -22);
      ctx.moveTo(-18, -18);
      ctx.lineTo(-22, -25);
      ctx.stroke();

      // 3. Fiery glowing throat inside roaring open jaw
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.moveTo(4, -1);
      ctx.lineTo(22, 2);
      ctx.lineTo(18, 10);
      ctx.lineTo(2, 7);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#f97316';
      ctx.beginPath();
      ctx.moveTo(6, 1);
      ctx.lineTo(17, 4);
      ctx.lineTo(6, 6);
      ctx.closePath();
      ctx.fill();

      // 4. Hinged armored lower jaw roaring open + sharp lower fangs
      ctx.fillStyle = '#f59e0b';
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-2, 4);
      ctx.lineTo(19, 9.5);
      ctx.quadraticCurveTo(22, 11.5, 16, 12.8);
      ctx.lineTo(-3, 9);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Lower fangs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(15, 8.8); ctx.lineTo(17, 5.2); ctx.lineTo(18.6, 9.3);
      ctx.moveTo(10, 7.6); ctx.lineTo(11.4, 5.1); ctx.lineTo(12.8, 8.1);
      ctx.fill();

      // 5. Sculpted armored upper cranium & fierce upturned snout
      const headGrad = ctx.createLinearGradient(-6, -10, 22, 4);
      headGrad.addColorStop(0, '#fef08a');
      headGrad.addColorStop(0.5, '#fbbf24');
      headGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = headGrad;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-6, -6);
      ctx.quadraticCurveTo(1, -12, 9, -8.5);
      ctx.lineTo(22, -5.5);
      ctx.quadraticCurveTo(26.5, -4, 25, -0.5);
      ctx.lineTo(21, 1.8);
      ctx.lineTo(4, 1.2);
      ctx.lineTo(-6, 4);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Upper razor fangs
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(17.5, 1.4); ctx.lineTo(19.5, 5.5); ctx.lineTo(21, 1.5);
      ctx.moveTo(12.2, 1.2); ctx.lineTo(13.6, 4.1); ctx.lineTo(15, 1.2);
      ctx.fill();

      // Flared nostril & golden snout ridge
      ctx.fillStyle = '#7f1d1d';
      ctx.beginPath();
      ctx.ellipse(21.5, -3.2, 1.8, 1.1, -0.25, 0, Math.PI * 2);
      ctx.fill();

      // 6. Armored fierce brow ridge & blazing dragon eye with vertical slit pupil
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(1, -8.5);
      ctx.lineTo(11, -7.2);
      ctx.lineTo(9, -4.5);
      ctx.lineTo(1.5, -5.5);
      ctx.closePath();
      ctx.fill();

      ctx.save();
      ctx.shadowColor = '#fef08a';
      ctx.shadowBlur = 7;
      ctx.fillStyle = '#fef9c3';
      ctx.beginPath();
      ctx.ellipse(6.5, -4.5, 3.3, 2.2, -0.15, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      ctx.fillStyle = '#991b1b';
      ctx.beginPath();
      ctx.ellipse(7.1, -4.5, 0.85, 1.85, 0, 0, Math.PI * 2);
      ctx.fill();

      // 7. Long flowing S-curved golden whiskers whipping back in slipstream
      const w1 = Math.sin(phase * 1.4) * 4.5;
      const w2 = Math.cos(phase * 1.4) * 4.5;
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(21, -2);
      ctx.bezierCurveTo(31, -9 + w1, 20, -18 - w1, 6, -21 + w2);
      ctx.moveTo(20, 0.5);
      ctx.bezierCurveTo(30, 6 + w2, 18, 16 - w2, 4, 18 + w1);
      ctx.stroke();

      ctx.restore();
    }

    _drawGoldenDragon(ctx) {
      const d = this.dragon;
      if (!d) return;
      d.x += d.speed;
      d.phase += 0.155;

      // Build smooth 26-point muscular undulating spine (pts[0] = neck/head, pts[N] = tail tip)
      const N = d.segments;
      const spacing = 8.4;
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const px = d.x - i * spacing;
        const py = d.baseY + Math.sin(d.phase - i * 0.34) * 23 + Math.sin(d.phase * 0.6 - i * 0.18) * 5;
        const t = i / N;
        // Muscular tapering profile: thick powerful chest tapering cleanly into whip tail
        const radius = i === 0
          ? 10.5
          : Math.max(2.1, (1 - Math.pow(t, 1.35)) * 12.2 + Math.sin(t * Math.PI) * 2.2);
        pts.push({ x: px, y: py, r: radius });
      }

      // Compute smooth tangents & perpendicular normals at every spine point
      for (let i = 0; i <= N; i++) {
        const prev = pts[Math.max(0, i - 1)];
        const next = pts[Math.min(N, i + 1)];
        const dx = prev.x - next.x;
        const dy = prev.y - next.y;
        const len = Math.hypot(dx, dy) || 1;
        pts[i].angle = Math.atan2(dy, dx);
        pts[i].nx = -dy / len;
        pts[i].ny = dx / len;
      }

      // 1. Blazing Flaming Pearl (Hỏa Châu) orbiting ahead of the Dragon's claws!
      const pearlX = pts[0].x + 42;
      const pearlY = d.baseY + Math.sin(d.phase + 0.85) * 19;
      ctx.save();
      const pg = ctx.createRadialGradient(pearlX, pearlY, 1, pearlX, pearlY, 22);
      pg.addColorStop(0, 'rgba(255, 255, 255, 1)');
      pg.addColorStop(0.28, 'rgba(254, 240, 138, 0.88)');
      pg.addColorStop(0.62, 'rgba(239, 68, 68, 0.42)');
      pg.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = pg;
      ctx.beginPath();
      ctx.arc(pearlX, pearlY, 22, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting flame ring around pearl
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.85)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(pearlX, pearlY, 8.5, d.phase * 1.4, d.phase * 1.4 + Math.PI * 1.25);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pearlX, pearlY, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // 2. Flared Crimson & Gold Phoenix-Flame Tail Plume (đuôi rồng bốc lửa)
      const tail = pts[N];
      ctx.save();
      ctx.translate(tail.x, tail.y);
      ctx.rotate(tail.angle);
      const tWave = Math.sin(d.phase * 1.5) * 3;
      ctx.fillStyle = '#dc2626';
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(-12, -13 + tWave, -24, -8 + tWave);
      ctx.quadraticCurveTo(-14, -2, -26, 2 - tWave * 0.5);
      ctx.quadraticCurveTo(-13, 5, -20, 11 + tWave * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.quadraticCurveTo(-9, -7 + tWave, -17, -4 + tWave);
      ctx.quadraticCurveTo(-10, 0, -18, 2 - tWave * 0.4);
      ctx.quadraticCurveTo(-9, 3, -14, 7 + tWave * 0.5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Blazing Crimson-Gold Dorsal Flame Ridge along the ENTIRE upper back!
      ctx.save();
      ctx.fillStyle = '#dc2626';
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 0.7;
      for (let i = 1; i < N; i++) {
        const p = pts[i];
        const spineH = (1 - i / N) * 8.5 + 3.2;
        const bx = p.x - p.nx * (p.r * 0.85);
        const by = p.y - p.ny * (p.r * 0.85);
        const tipX = bx - p.nx * spineH - Math.cos(p.angle) * 6;
        const tipY = by - p.ny * spineH - Math.sin(p.angle) * 6;
        const nextP = pts[i + 1];
        const b2x = nextP.x - nextP.nx * (nextP.r * 0.8);
        const b2y = nextP.y - nextP.ny * (nextP.r * 0.8);
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(tipX, tipY);
        ctx.lineTo(b2x, b2y);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();

      // 4. Rear Muscular 4-Talon Dragon Claw (drawn behind body)
      const rearIdx = Math.floor(N * 0.6);
      this._drawDragonClaw(ctx, pts[rearIdx].x, pts[rearIdx].y, pts[rearIdx].angle, false);

      // 5. Continuous Sculpted Muscular Tapered Golden Body Ribbon (zero fish-bead seams!)
      ctx.save();
      ctx.shadowColor = 'rgba(245, 158, 11, 0.75)';
      ctx.shadowBlur = 12;
      const bodyGrad = ctx.createLinearGradient(pts[0].x, d.baseY - 24, pts[N].x, d.baseY + 24);
      bodyGrad.addColorStop(0, '#fef08a');
      bodyGrad.addColorStop(0.28, '#fbbf24');
      bodyGrad.addColorStop(0.68, '#f59e0b');
      bodyGrad.addColorStop(1, '#d97706');

      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const ux = pts[i].x - pts[i].nx * pts[i].r;
        const uy = pts[i].y - pts[i].ny * pts[i].r;
        if (i === 0) ctx.moveTo(ux, uy);
        else ctx.lineTo(ux, uy);
      }
      for (let i = N; i >= 0; i--) {
        const lx = pts[i].x + pts[i].nx * pts[i].r;
        const ly = pts[i].y + pts[i].ny * pts[i].r;
        ctx.lineTo(lx, ly);
      }
      ctx.closePath();
      ctx.fillStyle = bodyGrad;
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#92400e';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      // Segmented cream-gold belly stripe along lower contour
      ctx.beginPath();
      for (let i = 0; i <= N; i++) {
        const bx = pts[i].x + pts[i].nx * (pts[i].r * 0.52);
        const by = pts[i].y + pts[i].ny * (pts[i].r * 0.52);
        if (i === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      for (let i = N; i >= 0; i--) {
        const lx = pts[i].x + pts[i].nx * (pts[i].r * 0.94);
        const ly = pts[i].y + pts[i].ny * (pts[i].r * 0.94);
        ctx.lineTo(lx, ly);
      }
      ctx.closePath();
      ctx.fillStyle = '#fef3c7';
      ctx.fill();

      // Overlapping golden flank scales & belly ribs
      ctx.strokeStyle = 'rgba(146, 64, 14, 0.55)';
      ctx.lineWidth = 0.95;
      for (let i = 1; i < N - 1; i++) {
        const p = pts[i];
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * 0.62, p.angle - 1.1, p.angle + 1.1);
        ctx.stroke();
      }
      ctx.restore();

      // 6. Front Powerful 4-Talon Dragon Claw reaching fiercely toward the Flaming Pearl!
      const frontIdx = 4;
      this._drawDragonClaw(ctx, pts[frontIdx].x, pts[frontIdx].y, pts[frontIdx].angle, true);

      // 7. Heroic Fierce Sculpted Imperial Dragon Head!
      this._drawDragonHead(ctx, pts[0].x, pts[0].y, pts[0].angle, d.phase);

      // 8. Blazing golden & crimson ember trail from tail + fiery breath sparks from jaws
      if (Math.random() < 0.85) {
        this.bursts.push({
          x: tail.x - 10,
          y: tail.y + (Math.random() - 0.5) * 6,
          px: tail.x - 10,
          py: tail.y,
          vx: -1.1 + (Math.random() - 0.5) * 0.8,
          vy: (Math.random() - 0.5) * 0.9,
          gravity: 0.015,
          decay: 0.026,
          life: 0.95,
          r: 1.4 + Math.random() * 1.1,
          color: Math.random() < 0.35 ? '#ef4444' : '#fde047',
          trail: true
        });
      }
      if (Math.random() < 0.45) {
        const mx = pts[0].x + Math.cos(pts[0].angle) * 20;
        const my = pts[0].y + Math.sin(pts[0].angle) * 20;
        this.bursts.push({
          x: mx,
          y: my,
          px: mx,
          py: my,
          vx: Math.cos(pts[0].angle) * 2.2 + (Math.random() - 0.5),
          vy: Math.sin(pts[0].angle) * 2.2 + (Math.random() - 0.5),
          gravity: 0.01,
          decay: 0.045,
          life: 0.85,
          r: 1.5,
          color: '#fef08a',
          trail: false
        });
      }

      if (pts[N].x > this.width + 60) {
        this.dragon = null;
      }
    }

    _tickTetAmbient(ctx, w, h) {
      // Layer 1: Floating gold dust motes
      for (const m of this.motes) {
        m.y += m.speedY;
        m.phase += 0.032;
        m.x += Math.sin(m.phase) * 0.2 + this.windX * 0.22;
        if (m.y < -4) {
          m.y = h + 2;
          m.x = Math.random() * w;
        }
        if (m.x > w + 4) m.x = -4;
        if (m.x < -4) m.x = w + 4;

        const tw = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(m.phase * 1.4))) * m.alpha;
        ctx.fillStyle = this.isLightMode
          ? `rgba(217, 119, 6, ${(tw * 0.62).toFixed(3)})`
          : `rgba(254, 240, 138, ${tw.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 2: Upward-drifting Sky Lanterns (Thiên Đăng) & Glowing Mini Lì Xì Envelopes
      for (const l of this.lanterns) {
        l.y += l.speedY;
        l.sway += 0.022;
        l.x += Math.sin(l.sway) * 0.26 + this.windX * 0.2;
        if (l.y < -18) {
          l.y = h + 14;
          l.x = 20 + Math.random() * Math.max(40, w - 40);
        }
        if (l.x > w + 14) l.x = -14;
        if (l.x < -14) l.x = w + 14;
        this._drawSkyLantern(ctx, l);
      }

      for (const lx of this.floatingLixi) {
        lx.y += lx.speedY;
        lx.sway += 0.028;
        lx.x += Math.sin(lx.sway) * 0.3 + this.windX * 0.22;
        if (lx.y < -18) {
          lx.y = h + 14;
          lx.x = 20 + Math.random() * Math.max(40, w - 40);
        }
        if (lx.x > w + 14) lx.x = -14;
        if (lx.x < -14) lx.x = w + 14;
        this._drawFloatingLixi(ctx, lx);
      }

      // Layer 3: 4x Dense diagonal wind-swept 5-petal blossoms & tumbling petals
      for (const p of this.petals) {
        p.x += p.vx + this.windX * 0.5;
        p.y += p.vy;
        p.rot += p.rotSpeed;
        p.flipPhase += 0.05;
        if (p.x > w + 10) p.x = -10;
        if (p.x < -10) p.x = w + 10;
        if (p.y > h + 10) {
          p.y = -10;
          p.x = Math.random() * w;
        }
        this._drawFlower5(ctx, p);
      }
      ctx.globalAlpha = 1;
    }

    launchMantaRay() {
      const h = this.height || 180;
      this.manta = {
        x: -110,
        baseY: Math.max(48, Math.min(h - 54, h * 0.42)),
        phase: 0,
        speed: 2.35,
        fish: Array.from({ length: 9 }, (_, i) => ({
          dx: -36 - i * 14 + (Math.random() - 0.5) * 8,
          dy: (Math.random() - 0.5) * 48,
          r: 1.8 + Math.random() * 1.4,
          color: i % 3 === 0 ? '#fde68a' : i % 2 === 0 ? '#99f6e4' : '#67e8f9'
        }))
      };
      this._syncLoop();
    }

    _drawMantaRay(ctx) {
      const m = this.manta;
      if (!m) return;
      m.x += m.speed;
      m.phase += 0.082;
      const y = m.baseY + Math.sin(m.phase * 0.65) * 16;
      const flap = Math.sin(m.phase) * 11;

      // Darting neon fish school in wake
      ctx.save();
      m.fish.forEach((fi, idx) => {
        const fx = m.x + fi.dx;
        const fy = y + fi.dy + Math.sin(m.phase * 1.25 + idx) * 4.5;
        ctx.fillStyle = this.isLightMode ? '#0f766e' : fi.color;
        ctx.globalAlpha = this.isLightMode ? 0.72 : 0.88;
        ctx.beginPath();
        ctx.ellipse(fx, fy, fi.r * 1.65, fi.r * 0.72, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(fx - fi.r * 1.4, fy);
        ctx.lineTo(fx - fi.r * 2.5, fy - fi.r * 0.8);
        ctx.lineTo(fx - fi.r * 2.5, fy + fi.r * 0.8);
        ctx.closePath();
        ctx.fill();
      });
      ctx.globalAlpha = 1;

      ctx.translate(m.x, y);
      // Bioluminescent slipstream ribbons
      ctx.strokeStyle = this.isLightMode ? 'rgba(13, 148, 136, 0.25)' : 'rgba(94, 234, 212, 0.3)';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-6, -12 + flap * 0.45);
      ctx.quadraticCurveTo(-52, -19, -104, -10);
      ctx.moveTo(-6, 12 - flap * 0.45);
      ctx.quadraticCurveTo(-52, 19, -104, 10);
      ctx.stroke();

      // Long trailing whip tail
      ctx.strokeStyle = this.isLightMode ? '#0f766e' : '#5eead4';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-19, 0);
      ctx.quadraticCurveTo(-45, Math.sin(m.phase * 1.2) * 9, -74, -Math.sin(m.phase) * 6);
      ctx.stroke();

      // Swept sculpted flapping wings
      ctx.shadowColor = this.isLightMode ? 'rgba(13, 148, 136, 0.28)' : 'rgba(45, 212, 191, 0.82)';
      ctx.shadowBlur = this.isLightMode ? 8 : 16;
      const bodyGrad = ctx.createLinearGradient(-22, 0, 26, 0);
      bodyGrad.addColorStop(0, '#0f766e');
      bodyGrad.addColorStop(0.62, '#14b8a6');
      bodyGrad.addColorStop(1, '#ccfbf1');
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.moveTo(24, 0);
      ctx.quadraticCurveTo(7, -13, -4, -32 + flap);
      ctx.quadraticCurveTo(-15, -14, -20, 0);
      ctx.quadraticCurveTo(-15, 14, -4, 32 - flap);
      ctx.quadraticCurveTo(7, 13, 24, 0);
      ctx.closePath();
      ctx.fill();

      ctx.shadowBlur = 0;
      ctx.strokeStyle = this.isLightMode ? '#134e4a' : '#ccfbf1';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Specular bioluminescent mantle markings
      ctx.fillStyle = '#ecfeff';
      ctx.beginPath();
      ctx.arc(8, -5, 1.4, 0, Math.PI * 2);
      ctx.arc(8, 5, 1.4, 0, Math.PI * 2);
      ctx.arc(0, -11 + flap * 0.28, 1.05, 0, Math.PI * 2);
      ctx.arc(0, 11 - flap * 0.28, 1.05, 0, Math.PI * 2);
      ctx.fill();

      // Cephalic feeding lobes
      ctx.strokeStyle = this.isLightMode ? '#0f766e' : '#99f6e4';
      ctx.lineWidth = 1.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(20, -4);
      ctx.lineTo(31, -7.5);
      ctx.moveTo(20, 4);
      ctx.lineTo(31, 7.5);
      ctx.stroke();
      ctx.restore();

      if (Math.random() < 0.55) {
        this.bubbleBursts.push({
          x: m.x - 18,
          y: y + (Math.random() - 0.5) * 20,
          vx: -0.6 + (Math.random() - 0.5) * 0.4,
          vy: -(0.35 + Math.random() * 0.65),
          r: 1.1 + Math.random() * 1.4,
          life: 0.9,
          decay: 0.025,
          color: '#ccfbf1'
        });
      }

      if (m.x > this.width + 150) {
        this.manta = null;
      }
    }

    _tickReefAmbient(ctx, w, h) {
      for (const b of this.bubbles) {
        b.phase += 0.032;
        b.y += b.vy;
        b.x += Math.sin(b.phase) * 0.3 + b.vx + this.windX * 0.14;
        if (b.y < -8) {
          b.y = h + 6;
          b.x = Math.random() * w;
        }
        if (b.x > w + 8) b.x = -8;
        if (b.x < -8) b.x = w + 8;

        ctx.save();
        ctx.strokeStyle = this.isLightMode ? '#0d9488' : b.color;
        ctx.globalAlpha = this.isLightMode ? b.alpha * 0.65 : b.alpha;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.32, b.y - b.r * 0.32, b.r * 0.25, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (const p of this.plankton) {
        p.phase += 0.025;
        const dx = p.x - this.pointerX;
        const dy = p.y - this.pointerY;
        const dist = Math.hypot(dx, dy);
        if (dist < 62 && dist > 1) {
          p.x += (dx / dist) * 1.45;
          p.y += (dy / dist) * 1.45;
        }
        p.x += p.vx + Math.sin(p.phase) * 0.16;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.save();
        ctx.fillStyle = this.isLightMode ? '#0f766e' : p.color;
        ctx.globalAlpha = p.alpha * (0.55 + 0.45 * Math.sin(p.phase * 1.5)) * (this.isLightMode ? 0.55 : 1);
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Layer 3: Translucent upward-drifting mini jellyfish
      for (const j of this.miniJellies) {
        j.phase += 0.045;
        const pulse = Math.sin(j.phase);
        j.y += j.vy - Math.max(0, pulse) * 0.16;
        j.x += Math.sin(j.phase * 0.5) * 0.22 + this.windX * 0.12;
        if (j.y < -18) {
          j.y = h + 16;
          j.x = 24 + Math.random() * Math.max(60, w - 48);
        }
        const bellW = j.r * (1 + pulse * 0.14);
        const bellH = j.r * (0.76 - pulse * 0.08);
        ctx.save();
        ctx.translate(j.x, j.y);
        ctx.globalAlpha = this.isLightMode ? j.alpha * 0.55 : j.alpha;
        ctx.fillStyle = this.isLightMode ? '#0d9488' : j.color;
        ctx.strokeStyle = this.isLightMode ? '#0f766e' : '#ecfeff';
        ctx.lineWidth = 0.7;
        ctx.beginPath();
        ctx.arc(0, 0, bellW, Math.PI, 0, false);
        ctx.quadraticCurveTo(0, bellH * 0.32, -bellW, 0);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        for (let t = -1; t <= 1; t++) {
          const tx = t * bellW * 0.48;
          ctx.moveTo(tx, bellH * 0.12);
          ctx.quadraticCurveTo(tx + pulse * 2.2, bellH * 0.9, tx - pulse * 1.4, bellH * 1.65);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Layer 4: Horizontal darting neon background fish
      for (const f of this.bgFish) {
        f.phase += 0.12;
        f.x += f.vx;
        f.y += Math.sin(f.phase * 0.4) * 0.22;
        if (f.dir > 0 && f.x > w + 18) {
          f.x = -18;
          f.y = 26 + Math.random() * Math.max(40, h - 72);
        } else if (f.dir < 0 && f.x < -18) {
          f.x = w + 18;
          f.y = 26 + Math.random() * Math.max(40, h - 72);
        }
        ctx.save();
        ctx.translate(f.x, f.y);
        ctx.scale(f.dir, 1);
        ctx.globalAlpha = this.isLightMode ? f.alpha * 0.6 : f.alpha;
        ctx.fillStyle = this.isLightMode ? '#0f766e' : f.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, f.len, f.len * 0.44, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        const tailWag = Math.sin(f.phase) * 1.4;
        ctx.moveTo(-f.len * 0.85, 0);
        ctx.lineTo(-f.len * 1.45, -f.len * 0.48 + tailWag);
        ctx.lineTo(-f.len * 1.45, f.len * 0.48 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    _tickCityAmbient(ctx, w, h) {
      const dropLightColor = 'rgba(51, 65, 85, 0.45)';
      // Passing distant car headlight & taillight reflections streaking across the bottom wet asphalt
      for (const cs of this.carStreaks) {
        cs.x += cs.speed;
        if (cs.dir > 0 && cs.x - cs.len > w + 30) cs.x = -40;
        if (cs.dir < 0 && cs.x + cs.len < -30) cs.x = w + 40;
        const sy = h - cs.yOff;
        const grad = ctx.createLinearGradient(cs.x - cs.dir * cs.len, sy, cs.x, sy);
        if (cs.isRed) {
          grad.addColorStop(0, 'rgba(239, 68, 68, 0)');
          grad.addColorStop(1, this.isLightMode ? 'rgba(220, 38, 38, 0.34)' : 'rgba(239, 68, 68, 0.46)');
        } else {
          grad.addColorStop(0, 'rgba(253, 224, 71, 0)');
          grad.addColorStop(1, this.isLightMode ? 'rgba(217, 119, 6, 0.28)' : 'rgba(254, 240, 138, 0.42)');
        }
        ctx.save();
        ctx.strokeStyle = grad;
        ctx.lineWidth = 2.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(cs.x - cs.dir * cs.len, sy);
        ctx.lineTo(cs.x, sy);
        ctx.stroke();
        ctx.restore();
      }

      for (const r of this.rainDrops) {
        r.x += r.vx + this.windX * (0.45 + r.layer * 0.22);
        r.y += r.vy;
        if (r.y > h + 8) {
          if (r.layer === 2 && Math.random() < 0.26 && this.splashes.length < 28) {
            this.splashes.push({
              x: r.x,
              y: h - 18 - Math.random() * 14,
              vx: (Math.random() - 0.5) * 1.6,
              vy: -(0.9 + Math.random() * 1.1),
              life: 0.75,
              color: this.isLightMode ? '#475569' : (this.burstColors[0] || '#fde047')
            });
          } else if (r.layer >= 1 && Math.random() < 0.08 && this.ripples.length < 24) {
            this.ripples.push({
              x: r.x,
              y: h - 10 - Math.random() * 14,
              r: 1.5,
              life: 0.55,
              color: this.isLightMode ? '#475569' : (this.burstColors[0] || '#fde047'),
              maxR: 16
            });
          }
          r.y = -r.len - Math.random() * 20;
          r.x = Math.random() * (w + 150);
        }
        if (r.x < -30) r.x = w + 20;

        ctx.save();
        ctx.strokeStyle = this.isLightMode ? dropLightColor : r.color;
        ctx.globalAlpha = this.isLightMode ? Math.min(0.68, r.alpha * 1.35) : r.alpha;
        ctx.lineWidth = r.layer === 2 ? 1.25 : r.layer === 1 ? 0.95 : 0.65;
        ctx.beginPath();
        ctx.moveTo(r.x, r.y);
        ctx.lineTo(r.x + r.vx * 2.0, r.y + r.len);
        ctx.stroke();
        ctx.restore();
      }

      // Micro splash sparks along wet asphalt curb
      for (let i = this.splashes.length - 1; i >= 0; i--) {
        const sp = this.splashes[i];
        sp.x += sp.vx;
        sp.y += sp.vy;
        sp.vy += 0.14;
        sp.life -= 0.06;
        if (sp.life <= 0) {
          this.splashes.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.fillStyle = sp.color;
        ctx.globalAlpha = sp.life;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, 1.05, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
    }

    _drawShinkansen(ctx) {
      const s = this.shinkansen;
      if (!s) return;
      s.x += s.speed;
      const y = s.y;
      const len = 188;

      ctx.save();
      // Lingering vermilion tail-light laser streak
      const tailGrad = ctx.createLinearGradient(s.x - 150, y, s.x, y);
      tailGrad.addColorStop(0, 'rgba(239, 68, 68, 0)');
      tailGrad.addColorStop(1, 'rgba(239, 68, 68, 0.72)');
      ctx.strokeStyle = tailGrad;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(s.x - 150, y + 6);
      ctx.lineTo(s.x, y + 6);
      ctx.stroke();

      // Forward headlight cone slicing through rain
      const headGrad = ctx.createLinearGradient(s.x + len, y, s.x + len + 125, y);
      headGrad.addColorStop(0, this.isLightMode ? 'rgba(217, 119, 6, 0.35)' : 'rgba(254, 249, 195, 0.65)');
      headGrad.addColorStop(1, 'rgba(254, 249, 195, 0)');
      ctx.fillStyle = headGrad;
      ctx.beginPath();
      ctx.moveTo(s.x + len, y + 4);
      ctx.lineTo(s.x + len + 125, y - 10);
      ctx.lineTo(s.x + len + 125, y + 20);
      ctx.lineTo(s.x + len, y + 9);
      ctx.closePath();
      ctx.fill();

      // Aerodynamic nose & cabin body
      ctx.fillStyle = this.isLightMode ? '#1e293b' : '#e2e8f0';
      ctx.beginPath();
      ctx.moveTo(s.x, y + 1);
      ctx.lineTo(s.x + len - 24, y + 1);
      ctx.quadraticCurveTo(s.x + len, y + 2, s.x + len + 4, y + 8.5);
      ctx.lineTo(s.x, y + 8.5);
      ctx.closePath();
      ctx.fill();

      // Accent livery stripe
      ctx.fillStyle = s.stripeColor || '#f59e0b';
      ctx.fillRect(s.x, y + 5.8, len - 6, 1.5);

      // Warm lit passenger windows
      ctx.fillStyle = '#fef08a';
      for (let wx = 10; wx < len - 32; wx += 11) {
        ctx.fillRect(s.x + wx, y + 2.6, 7.5, 2.2);
      }

      // Tail marker & headlight dot
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(s.x, y + 3, 2.5, 4);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(s.x + len, y + 6.5, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      if (s.x > this.width + 260) {
        this.shinkansen = null;
      }
    }

    _tick() {
      this.rafId = null;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      this.windX += (this.targetWindX - this.windX) * 0.05;

      if (!this.paused && !this.reducedMotion && this.density !== 'off') {
        if (this.mode === 'tet') {
          this._tickTetAmbient(ctx, w, h);
        } else if (this.mode === 'reef') {
          this._tickReefAmbient(ctx, w, h);
        } else if (this.mode === 'tokyo-rain') {
          this._tickCityAmbient(ctx, w, h);
        } else {
          this._tickNoelAmbient(ctx, w, h);
        }
      }

      // Emit & draw gentle rising smoke (Cabin chimney in Noel / Teapot steam in Tet)
      if (!this.paused && !this.reducedMotion && this.smokeOrigin) {
        this.smokeTick++;
        if (this.smokeTick >= 22) {
          this.smokeTick = 0;
          this.spawnSmokePuff(this.smokeOrigin.x, this.smokeOrigin.y, 1);
        }
      }

      if (this.smokePuffs.length > 0) {
        const smokeRgb = this.mode === 'tet'
          ? (this.isLightMode ? '180, 140, 95' : '254, 243, 199')
          : (this.isLightMode ? '148, 163, 184' : '226, 232, 240');
        for (let i = this.smokePuffs.length - 1; i >= 0; i--) {
          const p = this.smokePuffs[i];
          p.phase += 0.035;
          p.x += p.vx + this.windX * 0.45 + Math.sin(p.phase) * 0.22;
          p.y += p.vy;
          p.r = Math.min(p.maxR, p.r + 0.055);
          p.life -= p.decay;
          if (p.life <= 0) {
            this.smokePuffs.splice(i, 1);
            continue;
          }
          const alpha = Math.sin(p.life * Math.PI) * (this.isLightMode ? 0.4 : 0.34);
          const grad = ctx.createRadialGradient(p.x, p.y, p.r * 0.15, p.x, p.y, p.r);
          grad.addColorStop(0, `rgba(${smokeRgb}, ${alpha})`);
          grad.addColorStop(1, `rgba(${smokeRgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Golden Imperial Dragon Flyby
      if (this.dragon && !this.paused && !this.reducedMotion) {
        this._drawGoldenDragon(ctx);
      }

      // Bioluminescent Manta Ray Flyby
      if (this.manta && !this.paused && !this.reducedMotion) {
        this._drawMantaRay(ctx);
      }

      // Midnight Shinkansen Bullet Train Flyby
      if (this.shinkansen && !this.paused && !this.reducedMotion) {
        this._drawShinkansen(ctx);
      }

      // Midnight City concentric puddle ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += 1.55;
        rp.life -= 0.025;
        if (rp.life <= 0 || rp.r > (rp.maxR || 38)) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = this.isLightMode ? '#334155' : rp.color;
        ctx.globalAlpha = Math.max(0, rp.life * (this.isLightMode ? 0.45 : 0.72));
        ctx.lineWidth = 1.35;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.r * 1.35, rp.r * 0.56, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Firecracker red/pink paper confetti (Xác pháo)
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.x += c.vx;
        c.y += c.vy;
        c.vy += 0.045;
        c.vx *= 0.985;
        c.rot += c.rotSpeed;
        c.life -= c.decay;
        if (c.life <= 0) {
          this.confetti.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.globalAlpha = Math.max(0, c.life);
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        ctx.restore();
      }

      // Rising Giao Thừa firework rockets
      for (let i = this.rockets.length - 1; i >= 0; i--) {
        const r = this.rockets[i];
        r.trail.push({ x: r.x, y: r.y });
        if (r.trail.length > 7) r.trail.shift();
        r.x += r.vx;
        r.y += r.vy;
        r.vy *= 0.985;

        ctx.save();
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 1.8;
        ctx.lineCap = 'round';
        ctx.beginPath();
        r.trail.forEach((pt, idx) => {
          if (idx === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (r.y <= r.targetY || r.vy > -1.2) {
          this._explodeRocket(r);
          this.rockets.splice(i, 1);
        }
      }

      // Deep Reef buoyant bubble bursts & hydrothermal column
      for (let i = this.bubbleBursts.length - 1; i >= 0; i--) {
        const bb = this.bubbleBursts[i];
        bb.x += bb.vx;
        bb.y += bb.vy;
        bb.vy -= 0.04;
        bb.vx *= 0.985;
        bb.life -= bb.decay;
        if (bb.life <= 0) {
          this.bubbleBursts.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = this.isLightMode ? '#0f766e' : bb.color;
        ctx.globalAlpha = Math.max(0, Math.min(1, bb.life));
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(bb.x, bb.y, bb.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(bb.x - bb.r * 0.3, bb.y - bb.r * 0.3, bb.r * 0.24, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Sparks, bursts & dust
      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.px = b.x;
        b.py = b.y;
        b.x += b.vx;
        b.y += b.vy;
        if (b.trail) {
          b.vx *= 0.98;
        }
        b.vy += b.gravity || 0.06;
        b.life -= b.decay || 0.024;
        if (b.life <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, b.life);
        if (b.trail) {
          ctx.strokeStyle = b.color;
          ctx.lineWidth = b.r * 0.9;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(b.px, b.py);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      this._syncLoop();
    }

    destroy() {
      if (this.rafId) {
        cancelAnimationFrame(this.rafId);
        this.rafId = null;
      }
      this.fireworkTimers.forEach((id) => clearTimeout(id));
      this.fireworkTimers.clear();
      this.resizeObserver.disconnect();
      this.intersectionObserver.disconnect();
      this.container.removeEventListener('mousemove', this._onMouseMove);
    }
  }

  root.SnowEngine = SnowEngine;
})();
