(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  root.ThemeRegistry.register({
    id: 'noel',
    name: 'Noel Edition',
    defaultPreset: 'evergreen',
    presets: root.NoelPresets,
    svgs: root.NoelSVGs
  });
})();
