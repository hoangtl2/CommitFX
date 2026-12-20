(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  const api = typeof browser !== 'undefined' && browser.storage ? browser : chrome;

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    theme: 'tet', // 'tet' | 'noel' | 'reef' | 'tokyo-rain'
    preset: 'mai-vang', // Noel: 'evergreen'|'nordic'|'village' · Tet: 'mai-vang'|'dao-xuan'|'hoi-an' · Reef: 'abyssal'|'coral'|'kelp' · City: 'sodium'|'crossing'|'izakaya'
    snowDensity: 'heavy', // 'off' | 'light' | 'heavy'
    showLights: true,
    showAurora: true,
    showDiorama: true,
    dioramaScene: 'full', // Theme-specific scene IDs (fallback: 'full')
    showSnowDusting: true,
    showRadarFX: true,
    showClickBurst: true,
    paused: false
  });

  function getArea() {
    if (!api || !api.storage) return null;
    return api.storage.sync || api.storage.local;
  }

  function getSettings() {
    return new Promise((resolve) => {
      const area = getArea();
      if (!area) {
        resolve({ ...DEFAULT_SETTINGS });
        return;
      }
      try {
        const result = area.get(DEFAULT_SETTINGS, (items) => {
          resolve({ ...DEFAULT_SETTINGS, ...(items || {}) });
        });
        if (result && typeof result.then === 'function') {
          result.then((items) => resolve({ ...DEFAULT_SETTINGS, ...(items || {}) }))
            .catch(() => resolve({ ...DEFAULT_SETTINGS }));
        }
      } catch (_err) {
        resolve({ ...DEFAULT_SETTINGS });
      }
    });
  }

  function saveSettings(partial) {
    return new Promise((resolve) => {
      const area = getArea();
      if (!area) {
        resolve(partial);
        return;
      }
      try {
        const result = area.set(partial, () => resolve(partial));
        if (result && typeof result.then === 'function') {
          result.then(() => resolve(partial)).catch(() => resolve(partial));
        }
      } catch (_err) {
        resolve(partial);
      }
    });
  }

  function onSettingsChanged(callback) {
    if (!api || !api.storage || !api.storage.onChanged) return () => {};
    const listener = (changes, areaName) => {
      if (areaName !== 'sync' && areaName !== 'local') return;
      const updated = {};
      for (const [key, diff] of Object.entries(changes)) {
        if (key in DEFAULT_SETTINGS) {
          updated[key] = diff.newValue;
        }
      }
      if (Object.keys(updated).length > 0) {
        callback(updated);
      }
    };
    api.storage.onChanged.addListener(listener);
    return () => api.storage.onChanged.removeListener(listener);
  }

  root.API = api;
  root.DEFAULT_SETTINGS = DEFAULT_SETTINGS;
  root.Storage = {
    getSettings,
    saveSettings,
    onSettingsChanged
  };
})();
