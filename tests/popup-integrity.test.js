const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { REPO_ROOT } = require('./helpers/load-script');

function read(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
}

test('manifest.json references existing files and valid MV3 gecko settings', () => {
  const manifest = JSON.parse(read('manifest.json'));
  assert.equal(manifest.manifest_version, 3);
  assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
  assert.equal(manifest.browser_specific_settings.gecko.id, 'commitfx@hoangtl2.github.io');

  const files = [
    ...Object.values(manifest.icons || {}),
    manifest.action.default_popup,
    ...Object.values(manifest.action.default_icon || {}),
    ...manifest.content_scripts.flatMap((cs) => [...(cs.css || []), ...(cs.js || [])])
  ];

  for (const rel of files) {
    assert.ok(fs.existsSync(path.join(REPO_ROOT, rel)), `Missing manifest asset: ${rel}`);
  }
});

test('popup UI files stay strictly ASCII English and avoid unsafe HTML sinks', () => {
  for (const rel of ['src/popup/popup.html', 'src/popup/popup.css', 'src/popup/popup.js']) {
    const content = read(rel);
    const nonAscii = [...content].find((ch) => ch.charCodeAt(0) > 127);
    assert.equal(nonAscii, undefined, `${rel} should stay ASCII English (found ${nonAscii})`);
  }

  const popupJs = read('src/popup/popup.js');
  assert.equal(/\b(innerHTML|outerHTML|insertAdjacentHTML|document\.write)\b/.test(popupJs), false);

  const popupCss = read('src/popup/popup.css');
  assert.ok(popupCss.includes('prefers-reduced-motion: reduce'));
  assert.equal(popupCss.includes('#38bdf8'), false, 'popup.css should use theme focus tokens instead of hardcoded cyan');
});

test('every getElementById reference in popup.js exists in popup.html', () => {
  const popupHtml = read('src/popup/popup.html');
  const popupJs = read('src/popup/popup.js');

  const htmlIds = new Set([...popupHtml.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const jsIds = [...new Set([...popupJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]))];

  assert.ok(jsIds.length > 0);
  for (const id of jsIds) {
    assert.ok(htmlIds.has(id), `popup.js references missing id="${id}" in popup.html`);
  }
});

test('popup HTML includes all four theme buttons and theme pack scripts', () => {
  const popupHtml = read('src/popup/popup.html');
  for (const themeId of ['noel', 'tet', 'reef', 'tokyo-rain']) {
    assert.ok(popupHtml.includes(`data-theme="${themeId}"`), `Missing popup button for ${themeId}`);
    assert.ok(popupHtml.includes(`../themes/${themeId}/index.js`), `Missing popup script for ${themeId}`);
  }
});
