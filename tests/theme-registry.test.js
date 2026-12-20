const test = require('node:test');
const assert = require('node:assert/strict');
const { createSandbox, loadScript } = require('./helpers/load-script');

function loadFullRegistry() {
  const ctx = createSandbox();
  loadScript('src/shared/theme-registry.js', ctx);
  loadScript('src/themes/noel/svgs.js', ctx);
  loadScript('src/themes/noel/presets.js', ctx);
  loadScript('src/themes/noel/index.js', ctx);
  loadScript('src/themes/tet/svgs.js', ctx);
  loadScript('src/themes/tet/presets.js', ctx);
  loadScript('src/themes/tet/index.js', ctx);
  return ctx.window.CommitFX;
}

test('ThemeRegistry rejects packs without an id', () => {
  const ctx = createSandbox();
  const cfx = loadScript('src/shared/theme-registry.js', ctx);
  assert.throws(() => cfx.ThemeRegistry.register(null), /requires an id/);
  assert.throws(() => cfx.ThemeRegistry.register({ name: 'Missing ID' }), /requires an id/);
});

test('ThemeRegistry registers, lists, and falls back safely', () => {
  const ctx = createSandbox();
  const cfx = loadScript('src/shared/theme-registry.js', ctx);

  assert.equal(cfx.ThemeRegistry.get('missing'), null);
  assert.equal(cfx.ThemeRegistry.getPreset('missing', 'p1'), null);

  cfx.ThemeRegistry.register({
    id: 'noel',
    defaultPreset: 'evergreen',
    presets: {
      evergreen: { id: 'evergreen' },
      nordic: { id: 'nordic' }
    }
  });

  assert.equal(cfx.ThemeRegistry.list().length, 1);
  assert.equal(cfx.ThemeRegistry.get('unknown').id, 'noel');
  assert.equal(cfx.ThemeRegistry.getPreset('noel', 'nordic').id, 'nordic');
  assert.equal(cfx.ThemeRegistry.getPreset('noel', 'nope').id, 'evergreen');
});

test('Noel and Tet theme packs expose valid 5-level dark/light palettes', () => {
  const cfx = loadFullRegistry();
  const ids = cfx.ThemeRegistry.list().map((t) => t.id).sort();
  assert.deepEqual(ids, ['noel', 'tet']);

  for (const theme of cfx.ThemeRegistry.list()) {
    const presets = Object.values(theme.presets);
    assert.ok(presets.length >= 3, `${theme.id} should define at least 3 presets`);
    assert.ok(theme.presets[theme.defaultPreset], `${theme.id} defaultPreset must exist`);

    for (const preset of presets) {
      for (const mode of ['dark', 'light']) {
        assert.equal(preset[mode].levels.length, 5, `${preset.id}.${mode} needs 5 levels`);
        assert.ok(preset[mode].stageBg, `${preset.id}.${mode} needs stageBg`);
      }
      assert.ok(preset.lv3Bg.startsWith("url('data:image/svg+xml,"), `${preset.id} lv3Bg must be data URI`);
      assert.ok(preset.lv4Bg.startsWith("url('data:image/svg+xml,"), `${preset.id} lv4Bg must be data URI`);
      assert.ok(preset.xmasBg.startsWith("url('data:image/svg+xml,"), `${preset.id} xmasBg must be data URI`);
    }
  }
});

test('Tree tiers map boundary contribution counts consistently for Noel and Tet', () => {
  const cfx = loadFullRegistry();
  const cases = [
    [0, 1],
    [99, 1],
    [100, 2],
    [199, 2],
    [200, 3],
    [399, 3],
    [400, 4],
    [599, 4],
    [600, 5],
    [1500, 5]
  ];

  for (const [count, expectedTier] of cases) {
    assert.equal(cfx.NoelSVGs.getTreeTier(count).tier, expectedTier, `Noel tier for ${count}`);
    assert.equal(cfx.TetSVGs.getTreeTier(count).tier, expectedTier, `Tet tier for ${count}`);
  }
});

test('TetSVGs.isLunarNewYearDate detects exact Mung 1-3 dates', () => {
  const cfx = loadFullRegistry();
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2025-01-29'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2026-02-17'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2030-02-05'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2026-12-25'), false);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate(''), false);
});
