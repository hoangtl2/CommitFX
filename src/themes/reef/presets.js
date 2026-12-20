(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const svgs = root.ReefSVGs;

  const PRESETS = {
    abyssal: {
      id: 'abyssal',
      name: 'Abyssal Glow',
      shortName: 'Abyssal',
      description: 'Bioluminescent teal trench with moon jellyfish cells',
      dark: {
        stageBg: 'linear-gradient(180deg, #06212c 0%, #05161f 58%, #072228 100%)',
        stageBorder: 'rgba(45, 212, 191, 0.38)',
        stageShadow: '0 14px 36px rgba(4, 24, 32, 0.52), inset 0 1px 0 rgba(153, 246, 228, 0.16)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 24% 0%, rgba(45, 212, 191, 0.24) 0%, rgba(20, 184, 166, 0.1) 50%, transparent 78%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 52% at 78% 2%, rgba(94, 234, 212, 0.18) 0%, transparent 76%)',
        auroraCanvas: ['rgba(45, 212, 191, 0.24)', 'rgba(153, 246, 228, 0.18)'],
        bezelBorder: 'rgba(153, 246, 228, 0.16)',
        rayColor: 'linear-gradient(180deg, rgba(94, 234, 212, 0.2) 0%, rgba(45, 212, 191, 0.06) 56%, transparent 100%)',
        meniscusBg: 'linear-gradient(180deg, rgba(153, 246, 228, 0.28) 0%, transparent 100%)',
        rulerInk: 'rgba(125, 211, 208, 0.78)',
        levels: ['#0d242e', '#0e5864', '#0f8c8a', '#2dd4bf', 'rgba(45, 212, 191, 0.24)'],
        glow1: 'rgba(20, 184, 166, 0.32)',
        glow2: 'rgba(20, 184, 166, 0.56)',
        glow3: 'rgba(94, 234, 212, 0.76)',
        glow4: 'rgba(153, 246, 228, 0.94)',
        radar: {
          primary: '#2dd4bf',
          bright: '#ccfbf1',
          accent: '#fb7185',
          ring: 'rgba(94, 234, 212, 0.24)',
          axis: 'rgba(45, 212, 191, 0.62)',
          cardBg: 'linear-gradient(155deg, #051b24 0%, #071219 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(45, 212, 191, 0.2) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #dcfaf7 0%, #f0fdfa 64%, #d3f3ee 100%)',
        stageBorder: 'rgba(15, 118, 110, 0.32)',
        stageShadow: '0 8px 24px rgba(15, 118, 110, 0.12)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 24% 0%, rgba(20, 184, 166, 0.18) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 76% 4%, rgba(13, 148, 136, 0.12) 0%, transparent 74%)',
        auroraCanvas: ['rgba(20, 184, 166, 0.18)', 'rgba(13, 148, 136, 0.14)'],
        bezelBorder: 'rgba(15, 118, 110, 0.16)',
        rayColor: 'linear-gradient(180deg, rgba(255, 255, 255, 0.68) 0%, rgba(20, 184, 166, 0.08) 64%, transparent 100%)',
        meniscusBg: 'linear-gradient(180deg, rgba(20, 184, 166, 0.22) 0%, transparent 100%)',
        rulerInk: '#0f766e',
        levels: ['#dceae9', '#99f6e4', '#2dd4bf', '#0d9488', '#0f766e'],
        glow1: 'rgba(13, 148, 136, 0.16)',
        glow2: 'rgba(13, 148, 136, 0.26)',
        glow3: 'rgba(13, 148, 136, 0.38)',
        glow4: 'rgba(15, 118, 110, 0.48)',
        radar: {
          primary: '#0f766e',
          bright: '#115e59',
          accent: '#be123c',
          ring: 'rgba(15, 118, 110, 0.22)',
          axis: 'rgba(15, 118, 110, 0.56)',
          cardBg: 'linear-gradient(155deg, #ecfdf9 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(20, 184, 166, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#5eead4', '#2dd4bf', '#fde68a', '#99f6e4'],
      burstColors: ['#99f6e4', '#5eead4', '#2dd4bf', '#ffffff', '#fde68a'],
      petalColors: ['#99f6e4', '#5eead4', '#ccfbf1', '#fde68a'],
      lv3Svg: svgs.POLYP_ANEMONE,
      lv4Svg: svgs.MOON_JELLYFISH,
      lv3Bg: svgs.toDataUri(svgs.POLYP_ANEMONE),
      lv4Bg: svgs.toDataUri(svgs.MOON_JELLYFISH),
      xmasBg: svgs.toDataUri(svgs.SEA_PEARL)
    },

    coral: {
      id: 'coral',
      name: 'Sunlit Coral',
      shortName: 'Coral',
      description: 'Azure reef lagoon glowing with warm coral fan cells',
      dark: {
        stageBg: 'linear-gradient(180deg, #072c3a 0%, #091d2b 58%, #1e1c28 100%)',
        stageBorder: 'rgba(251, 113, 133, 0.36)',
        stageShadow: '0 14px 36px rgba(6, 24, 38, 0.52), inset 0 1px 0 rgba(125, 211, 252, 0.16)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 24% 0%, rgba(34, 211, 238, 0.22) 0%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 52% at 78% 4%, rgba(251, 113, 133, 0.2) 0%, transparent 78%)',
        auroraCanvas: ['rgba(34, 211, 238, 0.22)', 'rgba(251, 113, 133, 0.18)'],
        bezelBorder: 'rgba(125, 211, 252, 0.18)',
        rayColor: 'linear-gradient(180deg, rgba(186, 230, 253, 0.18) 0%, rgba(34, 211, 238, 0.06) 56%, transparent 100%)',
        meniscusBg: 'linear-gradient(180deg, rgba(125, 211, 252, 0.26) 0%, transparent 100%)',
        rulerInk: 'rgba(125, 211, 252, 0.8)',
        levels: ['#0f2636', '#0e6f8c', '#22b8cf', '#fb7185', 'rgba(251, 113, 133, 0.24)'],
        glow1: 'rgba(34, 211, 238, 0.28)',
        glow2: 'rgba(34, 211, 238, 0.52)',
        glow3: 'rgba(251, 113, 133, 0.72)',
        glow4: 'rgba(253, 164, 175, 0.92)',
        radar: {
          primary: '#22d3ee',
          bright: '#fda4af',
          accent: '#fde68a',
          ring: 'rgba(125, 211, 252, 0.24)',
          axis: 'rgba(34, 211, 238, 0.62)',
          cardBg: 'linear-gradient(155deg, #06212f 0%, #0b1622 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(251, 113, 133, 0.18) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e0f6ff 0%, #fffaf9 64%, #ffeef0 100%)',
        stageBorder: 'rgba(225, 29, 72, 0.26)',
        stageShadow: '0 8px 24px rgba(8, 145, 178, 0.1)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 24% 0%, rgba(6, 182, 212, 0.16) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 76% 4%, rgba(251, 113, 133, 0.14) 0%, transparent 74%)',
        auroraCanvas: ['rgba(6, 182, 212, 0.16)', 'rgba(251, 113, 133, 0.14)'],
        bezelBorder: 'rgba(8, 145, 178, 0.16)',
        rayColor: 'linear-gradient(180deg, rgba(255, 255, 255, 0.72) 0%, transparent 64%)',
        meniscusBg: 'linear-gradient(180deg, rgba(6, 182, 212, 0.18) 0%, transparent 100%)',
        rulerInk: '#0e7490',
        levels: ['#e2ebf0', '#a5f3fc', '#22d3ee', '#fb7185', '#e11d48'],
        glow1: 'rgba(6, 182, 212, 0.12)',
        glow2: 'rgba(6, 182, 212, 0.22)',
        glow3: 'rgba(225, 29, 72, 0.32)',
        glow4: 'rgba(225, 29, 72, 0.44)',
        radar: {
          primary: '#0e7490',
          bright: '#be123c',
          accent: '#b45309',
          ring: 'rgba(14, 116, 144, 0.2)',
          axis: 'rgba(14, 116, 144, 0.56)',
          cardBg: 'linear-gradient(155deg, #f0faff 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(251, 113, 133, 0.12) 0%, transparent 74%)'
        }
      },
      bulbs: ['#22d3ee', '#fb7185', '#fde68a', '#bae6fd'],
      burstColors: ['#bae6fd', '#fda4af', '#fde68a', '#ffffff', '#22d3ee'],
      petalColors: ['#bae6fd', '#fda4af', '#fde68a', '#e0f2fe'],
      lv3Svg: svgs.SEA_STAR,
      lv4Svg: svgs.CORAL_FAN,
      lv3Bg: svgs.toDataUri(svgs.SEA_STAR),
      lv4Bg: svgs.toDataUri(svgs.CORAL_FAN),
      xmasBg: svgs.toDataUri(svgs.SEA_PEARL)
    },

    kelp: {
      id: 'kelp',
      name: 'Kelp Twilight',
      shortName: 'Kelp',
      description: 'Emerald kelp forest with golden nautilus spiral cells',
      dark: {
        stageBg: 'linear-gradient(180deg, #09241e 0%, #071716 58%, #122116 100%)',
        stageBorder: 'rgba(52, 211, 153, 0.36)',
        stageShadow: '0 14px 36px rgba(4, 24, 18, 0.54), inset 0 1px 0 rgba(167, 243, 208, 0.14)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 24% 0%, rgba(16, 185, 129, 0.24) 0%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 52% at 78% 4%, rgba(253, 224, 71, 0.14) 0%, transparent 78%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.22)', 'rgba(253, 224, 71, 0.14)'],
        bezelBorder: 'rgba(110, 231, 183, 0.16)',
        rayColor: 'linear-gradient(180deg, rgba(167, 243, 208, 0.16) 0%, rgba(253, 224, 71, 0.05) 56%, transparent 100%)',
        meniscusBg: 'linear-gradient(180deg, rgba(110, 231, 183, 0.24) 0%, transparent 100%)',
        rulerInk: 'rgba(110, 231, 183, 0.8)',
        levels: ['#0f2520', '#16654e', '#10b981', '#84cc16', 'rgba(253, 224, 71, 0.2)'],
        glow1: 'rgba(16, 185, 129, 0.28)',
        glow2: 'rgba(16, 185, 129, 0.52)',
        glow3: 'rgba(163, 230, 53, 0.72)',
        glow4: 'rgba(253, 224, 71, 0.9)',
        radar: {
          primary: '#34d399',
          bright: '#fde047',
          accent: '#bef264',
          ring: 'rgba(110, 231, 183, 0.22)',
          axis: 'rgba(52, 211, 153, 0.62)',
          cardBg: 'linear-gradient(155deg, #071d18 0%, #08120e 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(16, 185, 129, 0.2) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e7f8ef 0%, #f8fdf9 64%, #e5f3d8 100%)',
        stageBorder: 'rgba(21, 128, 61, 0.28)',
        stageShadow: '0 8px 24px rgba(21, 128, 61, 0.1)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 24% 0%, rgba(16, 185, 129, 0.16) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 76% 4%, rgba(132, 204, 22, 0.12) 0%, transparent 74%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.16)', 'rgba(132, 204, 22, 0.12)'],
        bezelBorder: 'rgba(21, 128, 61, 0.14)',
        rayColor: 'linear-gradient(180deg, rgba(255, 255, 255, 0.7) 0%, transparent 64%)',
        meniscusBg: 'linear-gradient(180deg, rgba(16, 185, 129, 0.18) 0%, transparent 100%)',
        rulerInk: '#047857',
        levels: ['#e2ece6', '#a7f3d0', '#34d399', '#10b981', '#047857'],
        glow1: 'rgba(16, 185, 129, 0.12)',
        glow2: 'rgba(16, 185, 129, 0.22)',
        glow3: 'rgba(132, 204, 22, 0.34)',
        glow4: 'rgba(180, 83, 9, 0.42)',
        radar: {
          primary: '#047857',
          bright: '#92400e',
          accent: '#4d7c0f',
          ring: 'rgba(4, 120, 87, 0.22)',
          axis: 'rgba(4, 120, 87, 0.56)',
          cardBg: 'linear-gradient(155deg, #f0fdf4 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 72% 10%, rgba(16, 185, 129, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#6ee7b7', '#fde047', '#34d399', '#bef264'],
      burstColors: ['#6ee7b7', '#fde047', '#bef264', '#ffffff', '#34d399'],
      petalColors: ['#6ee7b7', '#a7f3d0', '#fde047', '#bef264'],
      lv3Svg: svgs.KELP_SPORE,
      lv4Svg: svgs.GOLDEN_NAUTILUS,
      lv3Bg: svgs.toDataUri(svgs.KELP_SPORE),
      lv4Bg: svgs.toDataUri(svgs.GOLDEN_NAUTILUS),
      xmasBg: svgs.toDataUri(svgs.SEA_PEARL)
    }
  };

  root.ReefPresets = PRESETS;
})();
