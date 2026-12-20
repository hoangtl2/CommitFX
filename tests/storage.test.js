const test = require('node:test');
const assert = require('node:assert/strict');
const { createSandbox, loadScript } = require('./helpers/load-script');

test('Storage returns defaults when no extension storage API exists', async () => {
  const ctx = createSandbox({ chrome: {} });
  const cfx = loadScript('src/shared/storage.js', ctx);

  const settings = await cfx.Storage.getSettings();
  assert.deepEqual(settings, cfx.DEFAULT_SETTINGS);
  assert.notEqual(settings, cfx.DEFAULT_SETTINGS);

  const saved = await cfx.Storage.saveSettings({ paused: true });
  assert.deepEqual(saved, { paused: true });
});

test('Storage supports callback-based chrome.storage.sync', async () => {
  let stored = null;
  const chromeMock = {
    storage: {
      sync: {
        get(defaults, cb) {
          cb({ theme: 'noel', preset: 'nordic' });
        },
        set(partial, cb) {
          stored = partial;
          cb();
        }
      }
    }
  };

  const ctx = createSandbox({ chrome: chromeMock });
  const cfx = loadScript('src/shared/storage.js', ctx);

  const settings = await cfx.Storage.getSettings();
  assert.equal(settings.theme, 'noel');
  assert.equal(settings.preset, 'nordic');
  assert.equal(settings.snowDensity, cfx.DEFAULT_SETTINGS.snowDensity);

  await cfx.Storage.saveSettings({ snowDensity: 'light' });
  assert.deepEqual(stored, { snowDensity: 'light' });
});

test('Storage supports promise-based browser.storage.sync and handles rejection', async () => {
  const browserMock = {
    storage: {
      sync: {
        get() {
          return Promise.resolve({ theme: 'tet', paused: true });
        },
        set() {
          return Promise.resolve();
        }
      }
    }
  };
  const ctx = createSandbox({ browser: browserMock });
  const cfx = loadScript('src/shared/storage.js', ctx);

  const settings = await cfx.Storage.getSettings();
  assert.equal(settings.theme, 'tet');
  assert.equal(settings.paused, true);

  const failingBrowser = {
    storage: {
      sync: {
        get() {
          return Promise.reject(new Error('quota error'));
        }
      }
    }
  };
  const failCtx = createSandbox({ browser: failingBrowser });
  const failCfx = loadScript('src/shared/storage.js', failCtx);
  const fallback = await failCfx.Storage.getSettings();
  assert.deepEqual(fallback, failCfx.DEFAULT_SETTINGS);
});

test('Storage falls back to storage.local when storage.sync is missing', async () => {
  const chromeMock = {
    storage: {
      local: {
        get(_defaults, cb) {
          cb({ preset: 'hoi-an' });
        },
        set(partial, cb) {
          cb(partial);
        }
      }
    }
  };
  const ctx = createSandbox({ chrome: chromeMock });
  const cfx = loadScript('src/shared/storage.js', ctx);

  const settings = await cfx.Storage.getSettings();
  assert.equal(settings.preset, 'hoi-an');
});

test('Storage.onSettingsChanged filters valid keys, areas, and unsubscribes', () => {
  let activeListener = null;
  const chromeMock = {
    storage: {
      onChanged: {
        addListener(fn) {
          activeListener = fn;
        },
        removeListener(fn) {
          if (activeListener === fn) activeListener = null;
        }
      }
    }
  };
  const ctx = createSandbox({ chrome: chromeMock });
  const cfx = loadScript('src/shared/storage.js', ctx);

  const received = [];
  const off = cfx.Storage.onSettingsChanged((diff) => received.push(diff));

  // Ignored area
  activeListener({ paused: { newValue: true } }, 'managed');
  // Unknown key only
  activeListener({ bogusKey: { newValue: 123 } }, 'sync');
  // Mixed valid + unknown keys
  activeListener({ paused: { newValue: true }, bogusKey: { newValue: 1 } }, 'local');

  assert.deepEqual(structuredClone(received), [{ paused: true }]);
  off();
  assert.equal(activeListener, null);
});
