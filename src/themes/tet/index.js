(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  root.ThemeRegistry.register({
    id: 'tet',
    name: 'Tết Edition',
    shortName: 'Tết',
    defaultPreset: 'mai-vang',
    presets: root.TetPresets,
    svgs: root.TetSVGs
  });
})();
