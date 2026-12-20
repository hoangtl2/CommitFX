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
  loadScript('src/themes/reef/svgs.js', ctx);
  loadScript('src/themes/reef/presets.js', ctx);
  loadScript('src/themes/reef/index.js', ctx);
  loadScript('src/themes/tokyo-rain/svgs.js', ctx);
  loadScript('src/themes/tokyo-rain/presets.js', ctx);
  loadScript('src/themes/tokyo-rain/index.js', ctx);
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

test('All four theme packs expose valid 5-level dark/light palettes', () => {
  const cfx = loadFullRegistry();
  const ids = cfx.ThemeRegistry.list().map((t) => t.id).sort();
  assert.deepEqual(ids, ['noel', 'reef', 'tet', 'tokyo-rain']);
  assert.equal(cfx.ThemeRegistry.has('reef'), true);
  assert.equal(cfx.ThemeRegistry.has('tokyo-rain'), true);
  assert.equal(cfx.ThemeRegistry.has('missing'), false);
  assert.equal(cfx.ThemeRegistry.getMeta('reef').radarStyle, 'sonar');
  assert.equal(cfx.ThemeRegistry.getMeta('tokyo-rain').radarStyle, 'metro');

  for (const theme of cfx.ThemeRegistry.list()) {
    const presets = Object.values(theme.presets);
    assert.ok(presets.length >= 3, `${theme.id} should define at least 3 presets`);
    assert.ok(theme.presets[theme.defaultPreset], `${theme.id} defaultPreset must exist`);

    for (const preset of presets) {
      for (const mode of ['dark', 'light']) {
        assert.equal(preset[mode].levels.length, 5, `${preset.id}.${mode} needs 5 levels`);
        assert.ok(preset[mode].stageBg, `${preset.id}.${mode} needs stageBg`);
        assert.ok(preset[mode].radar && preset[mode].radar.primary, `${preset.id}.${mode} needs radar tokens`);
      }
      assert.ok(preset.lv3Bg.startsWith("url('data:image/svg+xml,"), `${preset.id} lv3Bg must be data URI`);
      assert.ok(preset.lv4Bg.startsWith("url('data:image/svg+xml,"), `${preset.id} lv4Bg must be data URI`);
      assert.ok(preset.xmasBg.startsWith("url('data:image/svg+xml,"), `${preset.id} xmasBg must be data URI`);
    }
  }
});

test('Tree and hero tiers map boundary contribution counts consistently across all packs', () => {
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
    assert.equal(cfx.ReefSVGs.getTreeTier(count).tier, expectedTier, `Reef tier for ${count}`);
    assert.equal(cfx.CitySVGs.getTreeTier(count).tier, expectedTier, `City tier for ${count}`);
  }
});

test('Special date helpers detect expected highlight dates for Tet, Reef, and City', () => {
  const cfx = loadFullRegistry();
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2025-01-29'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2026-02-17'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2030-02-05'), true);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate('2026-12-25'), false);
  assert.equal(cfx.TetSVGs.isLunarNewYearDate(''), false);

  assert.equal(cfx.ReefSVGs.isReefSpecialDate('2026-06-08'), true);
  assert.equal(cfx.ReefSVGs.isReefSpecialDate('2026-12-21'), true);
  assert.equal(cfx.ReefSVGs.isReefSpecialDate('2026-01-15'), false);

  assert.equal(cfx.CitySVGs.isCitySpecialDate('2026-12-31'), true);
  assert.equal(cfx.CitySVGs.isCitySpecialDate('2026-01-01'), true);
  assert.equal(cfx.CitySVGs.isCitySpecialDate('2026-06-15'), false);
});

test('Deep Reef and Midnight City avoid banned violet/lavender palette hexes', () => {
  const cfx = loadFullRegistry();
  const violetRe = /#(7c3aed|8b5cf6|a855f7|9333ea|6366f1|c084fc|d8b4fe)\b/i;
  for (const id of ['reef', 'tokyo-rain']) {
    const serialized = JSON.stringify(cfx.ThemeRegistry.get(id).presets);
    assert.equal(violetRe.test(serialized), false, `${id} should not use violet/lavender hex values`);
  }
});
