(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  root.ThemeRegistry.register({
    id: 'tokyo-rain',
    name: 'Midnight City Edition',
    shortName: 'City',
    defaultPreset: 'sodium',
    presets: root.CityPresets,
    svgs: root.CitySVGs,
    meta: {
      edition: 'Wet Asphalt',
      densityLabel: 'Rainfall',
      radarStyle: 'metro',
      sceneOptions: [
        { id: 'full', label: 'Full' },
        { id: 'tower', label: 'Tower' },
        { id: 'kiosk', label: 'Kiosk' },
        { id: 'minimal', label: 'Minimal' }
      ],
      labels: {
        aurora: 'Distant street bokeh',
        lights: 'Wet asphalt reflections',
        diorama: 'Breaker, kiosk & tower',
        dusting: 'Hover rain splash',
        radar: 'Metro hub radar',
        burst: 'Click puddle ripples'
      },
      primaryAction: { id: 'surge', label: 'Surge', msg: 'COMMITFX_TRIGGER_POWER_SURGE' },
      secondaryAction: { id: 'train', label: 'Train', msg: 'COMMITFX_TRIGGER_SHINKANSEN' }
    }
  });
})();
