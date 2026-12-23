const test = require('node:test');
const assert = require('node:assert/strict');
const { createSandbox, loadScript } = require('./helpers/load-script');

function makeElement(tagName, attrs = {}) {
  const classes = new Set();
  const el = {
    tagName: tagName.toUpperCase(),
    attrs: {},
    children: [],
    parentNode: null,
    parentElement: null,
    style: {
      vars: new Map(),
      setProperty(name, value) {
        this.vars.set(name, String(value));
      },
      removeProperty(name) {
        this.vars.delete(name);
      }
    },
    classList: {
      add(...items) {
        for (const item of items) {
          if (item) classes.add(item);
        }
        el.attrs.class = [...classes].join(' ');
      },
      remove(...items) {
        for (const item of items) {
          classes.delete(item);
        }
        el.attrs.class = [...classes].join(' ');
      },
      toggle(item, force) {
        const next = force === undefined ? !classes.has(item) : Boolean(force);
        if (next) classes.add(item);
        else classes.delete(item);
        el.attrs.class = [...classes].join(' ');
        return next;
      },
      contains(item) {
        return classes.has(item);
      }
    },
    setAttribute(name, value) {
      const str = String(value);
      this.attrs[name] = str;
      if (name === 'class') {
        classes.clear();
        for (const part of str.split(/\s+/).filter(Boolean)) classes.add(part);
      }
    },
    getAttribute(name) {
      return Object.prototype.hasOwnProperty.call(this.attrs, name) ? this.attrs[name] : null;
    },
    appendChild(child) {
      if (child.parentNode) child.remove();
      child.parentNode = this;
      child.parentElement = this;
      this.children.push(child);
      return child;
    },
    prepend(child) {
      if (child.parentNode) child.remove();
      child.parentNode = this;
      child.parentElement = this;
      this.children.unshift(child);
      return child;
    },
    remove() {
      if (!this.parentNode) return;
      this.parentNode.children = this.parentNode.children.filter((c) => c !== this);
      this.parentNode = null;
      this.parentElement = null;
    },
    closest(selector) {
      let cur = this;
      while (cur) {
        if (matchesSimpleSelector(cur, selector)) return cur;
        cur = cur.parentNode;
      }
      return null;
    },
    querySelectorAll(selector) {
      const parts = selector.split(',').map((s) => s.trim()).filter(Boolean);
      const out = [];
      const walk = (node) => {
        for (const child of node.children) {
          if (parts.some((p) => matchesSimpleSelector(child, p))) out.push(child);
          walk(child);
        }
      };
      walk(this);
      return out;
    },
    querySelector(selector) {
      return this.querySelectorAll(selector)[0] || null;
    }
  };

  for (const [k, v] of Object.entries(attrs)) {
    el.setAttribute(k, v);
  }
  return el;
}

function matchesSimpleSelector(el, selector) {
  if (!el || !el.tagName) return false;
  if (selector.startsWith('.')) {
    return el.classList.contains(selector.slice(1));
  }
  if (selector.includes('.')) {
    const [tag, cls] = selector.split('.');
    return el.tagName === tag.toUpperCase() && el.classList.contains(cls);
  }
  return el.tagName === selector.toUpperCase();
}

function createRadarFixture({ useAxisClass = true, extraLeadingLine = false } = {}) {
  const card = makeElement('div', { class: 'activity-overview-box' });
  const svg = makeElement('svg', { class: 'js-activity-overview-graph' });
  const axisGroup = makeElement('g');

  if (extraLeadingLine) {
    // Shorter decoy line before the real axes to verify .activity-overview-axis priority
    axisGroup.appendChild(makeElement('line', { x1: 60, y1: 60, x2: 140, y2: 60 }));
    axisGroup.appendChild(makeElement('line', { x1: 60, y1: 60, x2: 60, y2: 140 }));
  }

  const axisAttrs = useAxisClass ? { class: 'activity-overview-axis' } : {};
  axisGroup.appendChild(makeElement('line', { ...axisAttrs, x1: 20, y1: 100, x2: 180, y2: 100 }));
  axisGroup.appendChild(makeElement('line', { ...axisAttrs, x1: 100, y1: 20, x2: 100, y2: 180 }));
  svg.appendChild(axisGroup);
  card.appendChild(svg);

  const doc = {
    querySelector(selector) {
      if (selector.includes('activity-overview')) return svg;
      return null;
    },
    createElementNS(_ns, tag) {
      return makeElement(tag);
    },
    createElement(tag) {
      return makeElement(tag);
    }
  };

  const sandbox = createSandbox({ document: doc });
  const root = loadScript('src/content/radar-fx.js', sandbox);
  return { root, svg, axisGroup, card };
}

function makePreset(radarVariant) {
  const radar = {
    primary: '#0ea5e9',
    bright: '#7dd3fc',
    accent: '#fef08a',
    ring: 'rgba(125, 211, 252, 0.35)',
    axis: '#7dd3fc',
    glow: 'rgba(14, 165, 233, 0.6)',
    cardBg: 'rgba(2, 6, 23, 0.85)',
    cardAurora: 'radial-gradient(circle, rgba(14, 165, 233, 0.16), transparent)'
  };
  return {
    radarVariant,
    dark: { radar },
    light: { radar }
  };
}

function readSweepGeometry(axisGroup) {
  const backs = axisGroup.querySelectorAll('.cfx-radar-back');
  const fronts = axisGroup.querySelectorAll('.cfx-radar-front');
  assert.equal(backs.length, 1, 'Expected exactly one .cfx-radar-back layer');
  assert.equal(fronts.length, 1, 'Expected exactly one .cfx-radar-front layer');

  const sweep = backs[0].querySelector('.cfx-radar-sweep');
  assert.ok(sweep, 'Expected .cfx-radar-sweep inside .cfx-radar-back');
  const ray = sweep.querySelector('line');
  assert.ok(ray, 'Expected leading scanner ray line inside .cfx-radar-sweep');

  const cx = Number(ray.getAttribute('x1'));
  const cy = Number(ray.getAttribute('y1'));
  const radius = cy - Number(ray.getAttribute('y2'));
  return { cx, cy, radius };
}

test('RadarFX keeps cx, cy, and radius stable across repeated mounts for every theme variant', () => {
  const cases = [
    ['reef', 'sonar'],
    ['reef', 'atoll'],
    ['reef', 'nautilus'],
    ['tokyo-rain', 'tower'],
    ['tokyo-rain', 'crosswalk'],
    ['tokyo-rain', 'kumiko'],
    ['tet', undefined],
    ['noel', undefined]
  ];

  for (const [theme, variant] of cases) {
    const { root, axisGroup } = createRadarFixture();
    const settings = {
      enabled: true,
      showRadarFX: true,
      showAurora: true,
      showLights: true,
      theme,
      paused: false
    };
    const preset = makePreset(variant);

    for (let i = 1; i <= 6; i++) {
      root.RadarFX.mountOrUpdate(settings, preset, i % 2 === 0);
      const geom = readSweepGeometry(axisGroup);
      assert.deepEqual(
        geom,
        { cx: 100, cy: 100, radius: 80 },
        `Geometry drifted for ${theme}/${variant || 'default'} on mount #${i}`
      );
    }
  }
});

test('RadarFX keeps geometry stable when switching across presets and variants', () => {
  const { root, axisGroup } = createRadarFixture();
  const sequence = [
    ['reef', 'sonar'],
    ['reef', 'atoll'],
    ['tokyo-rain', 'tower'],
    ['tokyo-rain', 'kumiko'],
    ['tokyo-rain', 'crosswalk'],
    ['reef', 'nautilus'],
    ['tet', undefined],
    ['noel', undefined],
    ['reef', 'sonar']
  ];

  for (const [theme, variant] of sequence) {
    root.RadarFX.mountOrUpdate(
      { enabled: true, showRadarFX: true, showAurora: true, showLights: true, theme, paused: false },
      makePreset(variant),
      false
    );
    assert.deepEqual(
      readSweepGeometry(axisGroup),
      { cx: 100, cy: 100, radius: 80 },
      `Geometry drifted after switching to ${theme}/${variant || 'default'}`
    );
  }
});

test('RadarFX prioritizes .activity-overview-axis and falls back safely to plain lines', () => {
  const prioritized = createRadarFixture({ useAxisClass: true, extraLeadingLine: true });
  for (let i = 0; i < 4; i++) {
    prioritized.root.RadarFX.mountOrUpdate(
      { enabled: true, showRadarFX: true, showAurora: false, showLights: false, theme: 'reef', paused: false },
      makePreset('sonar'),
      false
    );
    assert.deepEqual(readSweepGeometry(prioritized.axisGroup), { cx: 100, cy: 100, radius: 80 });
  }

  const fallback = createRadarFixture({ useAxisClass: false, extraLeadingLine: false });
  for (let i = 0; i < 4; i++) {
    fallback.root.RadarFX.mountOrUpdate(
      { enabled: true, showRadarFX: true, showAurora: false, showLights: false, theme: 'tokyo-rain', paused: false },
      makePreset('tower'),
      false
    );
    assert.deepEqual(readSweepGeometry(fallback.axisGroup), { cx: 100, cy: 100, radius: 80 });
  }
});
