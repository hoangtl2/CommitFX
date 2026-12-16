(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  const DENSITY_MAP = {
    off: { dust: 0, medium: 0, crystals: 0 },
    light: { dust: 24, medium: 18, crystals: 5 },
    heavy: { dust: 52, medium: 42, crystals: 11 }
  };

  class SnowEngine {
    constructor(canvas, container, options = {}) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.container = container;
      this.density = options.density || 'heavy';
      this.paused = Boolean(options.paused);
      this.isLightMode = Boolean(options.isLightMode);
      this.visible = true;
      this.reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.windX = 0.18;
      this.targetWindX = 0.18;
      this.flakes = [];
      this.bursts = [];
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
      this.targetWindX = norm * 0.95;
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
      this._initFlakes();
    }

    _initFlakes() {
      const spec = DENSITY_MAP[this.density] || DENSITY_MAP.heavy;
      const w = this.width || 600;
      const h = this.height || 180;
      const flakes = [];

      for (let i = 0; i < spec.dust; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 0.85 + 0.5,
          speed: Math.random() * 0.35 + 0.2,
          opacity: Math.random() * 0.35 + 0.2,
          phase: Math.random() * Math.PI * 2,
          kind: 'dot'
        });
      }

      for (let i = 0; i < spec.medium; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.35 + 1.05,
          speed: Math.random() * 0.65 + 0.38,
          opacity: Math.random() * 0.42 + 0.36,
          phase: Math.random() * Math.PI * 2,
          kind: 'dot'
        });
      }

      for (let i = 0; i < spec.crystals; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: Math.random() * 1.7 + 2.3,
          speed: Math.random() * 0.52 + 0.42,
          opacity: Math.random() * 0.32 + 0.44,
          phase: Math.random() * Math.PI * 2,
          rot: Math.random() * Math.PI * 2,
          rotSpeed: (Math.random() - 0.5) * 0.03,
          kind: 'crystal'
        });
      }

      this.flakes = flakes;
    }

    updateConfig({ density, paused, isLightMode }) {
      let needReinit = false;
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
      if (needReinit) {
        this._initFlakes();
      }
      if (this.paused || this.density === 'off') {
        this.ctx.clearRect(0, 0, this.width, this.height);
      }
      this._syncLoop();
    }

    spawnBurst(x, y, colors, count = 18) {
      const palette = colors && colors.length ? colors : ['#fde047', '#38bdf8', '#ffffff'];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
        const speed = Math.random() * 2.3 + 0.9;
        this.bursts.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 0.85,
          life: 1,
          r: Math.random() * 1.8 + 1.1,
          color: palette[i % palette.length]
        });
      }
      this._syncLoop();
    }

    _shouldRun() {
      const hasSnow = !this.paused && !this.reducedMotion && this.density !== 'off' && this.visible;
      const hasBursts = this.bursts.length > 0 && this.visible;
      return hasSnow || hasBursts;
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

    _drawCrystal(x, y, r, rot, colorRgb, alpha) {
      const ctx = this.ctx;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);
      ctx.strokeStyle = `rgba(${colorRgb}, ${alpha})`;
      ctx.lineWidth = 0.85;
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

    _tick() {
      this.rafId = null;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      this.windX += (this.targetWindX - this.windX) * 0.05;
      const snowRgb = this.isLightMode ? '100, 149, 210' : '241, 245, 249';

      if (!this.paused && !this.reducedMotion && this.density !== 'off') {
        const landZone = h - 16;
        for (const f of this.flakes) {
          f.y += f.speed;
          f.phase += 0.022;
          f.x += this.windX * (f.kind === 'crystal' ? 1.15 : 0.7) + Math.sin(f.phase) * 0.28;

          let alpha = f.opacity;
          if (f.y > landZone) {
            alpha = f.opacity * Math.max(0, 1 - (f.y - landZone) / 14);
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
          } else {
            ctx.beginPath();
            ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${snowRgb}, ${alpha})`;
            ctx.fill();
          }
        }
      }

      for (let i = this.bursts.length - 1; i >= 0; i--) {
        const b = this.bursts[i];
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.06;
        b.life -= 0.024;
        if (b.life <= 0) {
          this.bursts.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = b.life;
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
      this.resizeObserver.disconnect();
      this.intersectionObserver.disconnect();
      this.container.removeEventListener('mousemove', this._onMouseMove);
    }
  }

  root.SnowEngine = SnowEngine;
})();
