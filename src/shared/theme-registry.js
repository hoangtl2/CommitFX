(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const themes = new Map();

  function register(themePack) {
    if (!themePack || !themePack.id) {
      throw new Error('CommitFX ThemePack requires an id');
    }
    themes.set(themePack.id, themePack);
  }

  function has(themeId) {
    return themes.has(themeId);
  }

  function get(themeId) {
    return themes.get(themeId) || themes.get('noel') || null;
  }

  function list() {
    return Array.from(themes.values());
  }

  function getMeta(themeId) {
    const theme = get(themeId);
    if (!theme) return null;
    return theme.meta || {
      edition: theme.name || theme.id,
      densityLabel: 'Particles',
      radarStyle: theme.id === 'tet' ? 'dongson' : 'compass',
      sceneOptions: [{ id: 'full', label: 'Full' }]
    };
  }

  function getPreset(themeId, presetId) {
    const theme = get(themeId);
    if (!theme || !theme.presets) return null;
    return theme.presets[presetId] || theme.presets[theme.defaultPreset] || Object.values(theme.presets)[0];
  }

  root.ThemeRegistry = {
    register,
    has,
    get,
    list,
    getMeta,
    getPreset
  };
})();
