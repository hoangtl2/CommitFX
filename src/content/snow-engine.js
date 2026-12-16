(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  // Upgraded richer snowfall densities (v0.2)
  const DENSITY_MAP = {
    off: { dust: 0, medium: 0, crystals: 0 },
    light: { dust: 34, medium: 26, crystals: 8 },
    heavy: { dust: 88, medium: 74, crystals: 24 }
  };

  const TET_DENSITY_MAP = {
    off: { petals: 0, motes: 0 },
    light: { petals: 18, motes: 16 },
    heavy: { petals: 46, motes: 42 }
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
      this.flakes = [];
      this.stars = [];
      this.petals = [];
      this.motes = [];
      this.bursts = [];
      this.rockets = [];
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
      const norm = (event.clientX - rect.left) / rect.width - 0.5;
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
      } else {
        this._initFlakes();
        this._initStars();
      }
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

      this.petals = Array.from({ length: spec.petals }, (_, i) => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 2.0 + Math.random() * 2.1,
        speedY: 0.34 + Math.random() * 0.5,
        swayPhase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.04,
        flipPhase: Math.random() * Math.PI * 2,
        color: this.petalColors[i % this.petalColors.length],
        alpha: 0.55 + Math.random() * 0.4
      }));

      this.motes = Array.from({ length: spec.motes }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.7 + Math.random() * 1.15,
        speedY: -(0.12 + Math.random() * 0.24),
        phase: Math.random() * Math.PI * 2,
        alpha: 0.3 + Math.random() * 0.5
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
        if (changed && this.mode === 'tet') needReinit = true;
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

    spawnDust(x, y, count = 10) {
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
      const hasDynamic = (this.bursts.length > 0 || this.rockets.length > 0 || this.smokePuffs.length > 0) && this.visible;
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

    _tickTetAmbient(ctx, w, h) {
      // Layer 1: Floating gold dust motes
      for (const m of this.motes) {
        m.y += m.speedY;
        m.phase += 0.032;
        m.x += Math.sin(m.phase) * 0.2 + this.windX * 0.25;
        if (m.y < -4) {
          m.y = h + 2;
          m.x = Math.random() * w;
        }
        if (m.x > w + 4) m.x = -4;
        if (m.x < -4) m.x = w + 4;

        const tw = (0.35 + 0.65 * (0.5 + 0.5 * Math.sin(m.phase * 1.4))) * m.alpha;
        ctx.fillStyle = this.isLightMode
          ? `rgba(217, 119, 6, ${(tw * 0.68).toFixed(3)})`
          : `rgba(254, 240, 138, ${tw.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Layer 2: Tumbling 3D-flip blossom petals
      const landZone = h - 18;
      for (const p of this.petals) {
        p.y += p.speedY;
        p.swayPhase += 0.026;
        p.rot += p.rotSpeed;
        p.flipPhase += 0.045;
        p.x += this.windX * 0.85 + Math.sin(p.swayPhase) * 0.42;

        let alpha = p.alpha;
        if (p.y > landZone) {
          alpha *= Math.max(0, 1 - (p.y - landZone) / 16);
        }
        if (p.y > h - 2) {
          p.y = -6;
          p.x = Math.random() * w;
        }
        if (p.x > w + 8) p.x = -8;
        if (p.x < -8) p.x = w + 8;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.scale(1, 0.45 + 0.55 * Math.abs(Math.cos(p.flipPhase)));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.ellipse(0, 0, p.r * 1.25, p.r * 0.78, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.globalAlpha = 1;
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
