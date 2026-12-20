(() => {
  const root = (window.CommitFX = window.CommitFX || {});

  root.ThemeRegistry.register({
    id: 'reef',
    name: 'Deep Reef Edition',
    shortName: 'Reef',
    defaultPreset: 'abyssal',
    presets: root.ReefPresets,
    svgs: root.ReefSVGs,
    meta: {
      edition: 'Pelagic Glass',
      densityLabel: 'Bubbles',
      radarStyle: 'sonar',
      sceneOptions: [
        { id: 'full', label: 'Full' },
        { id: 'reef', label: 'Reef' },
        { id: 'clam', label: 'Clam' },
        { id: 'minimal', label: 'Minimal' }
      ],
      labels: {
        aurora: 'Surface caustic rays',
        lights: 'Depth ruler & glass rim',
        diorama: 'Seabed, reef & clam',
        dusting: 'Hover plankton swirl',
        radar: 'Bathymetry sonar radar',
        burst: 'Click bubble bursts'
      },
      primaryAction: { id: 'wave', label: 'Wave', msg: 'COMMITFX_TRIGGER_REEF_WAVE' },
      secondaryAction: { id: 'manta', label: 'Manta', msg: 'COMMITFX_TRIGGER_MANTA' }
    }
  });
})();
