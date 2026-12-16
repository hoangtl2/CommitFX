(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const themes = new Map();

  function register(themePack) {
    if (!themePack || !themePack.id) {
      throw new Error('CommitFX ThemePack requires an id');
    }
    themes.set(themePack.id, themePack);
  }

  function get(themeId) {
    return themes.get(themeId) || themes.get('noel') || null;
  }

  function list() {
    return Array.from(themes.values());
  }

  function getPreset(themeId, presetId) {
    const theme = get(themeId);
    if (!theme || !theme.presets) return null;
    return theme.presets[presetId] || theme.presets[theme.defaultPreset] || Object.values(theme.presets)[0];
  }

  root.ThemeRegistry = {
    register,
    get,
    list,
    getPreset
  };
})();
