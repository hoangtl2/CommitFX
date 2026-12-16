(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const svgs = root.TetSVGs;

  const PRESETS = {
    'mai-vang': {
      id: 'mai-vang',
      name: 'Hoa Mai Phương Nam',
      shortName: 'Mai Vàng',
      description: 'Lacquer crimson night, apricot gold & 3D red envelopes',
      treeKind: 'mai',
      dark: {
        stageBg: 'linear-gradient(180deg, #1b0c07 0%, #120908 55%, #221208 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 24% 0%, rgba(234, 88, 12, 0.36) 0%, rgba(245, 158, 11, 0.16) 46%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 62% 52% at 76% 4%, rgba(220, 38, 38, 0.3) 0%, rgba(253, 224, 71, 0.14) 48%, transparent 78%)',
        auroraCanvas: ['rgba(234, 88, 12, 0.34)', 'rgba(220, 38, 38, 0.24)'],
        levels: ['#241510', '#853112', '#d95314', '#f59e0b', 'transparent'],
        glow1: 'rgba(234, 88, 12, 0.34)',
        glow2: 'rgba(245, 158, 11, 0.56)',
        glow3: 'rgba(253, 224, 71, 0.72)',
        glow4: 'rgba(239, 68, 68, 0.92)',
        radar: {
          primary: '#f59e0b',
          bright: '#fde047',
          accent: '#ef4444',
          ring: 'rgba(251, 191, 36, 0.22)',
          axis: 'rgba(245, 158, 11, 0.62)',
          cardBg: 'linear-gradient(180deg, #190d09 0%, #110908 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(245, 158, 11, 0.24) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #fff6e8 0%, #fffdf9 68%, #fef3c7 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 26% 0%, rgba(245, 158, 11, 0.22) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(220, 38, 38, 0.14) 0%, transparent 74%)',
        auroraCanvas: ['rgba(245, 158, 11, 0.2)', 'rgba(220, 38, 38, 0.14)'],
        levels: ['#f2e7dc', '#fed7aa', '#fb923c', '#f59e0b', 'transparent'],
        glow1: 'rgba(234, 88, 12, 0.16)',
        glow2: 'rgba(245, 158, 11, 0.28)',
        glow3: 'rgba(217, 119, 6, 0.42)',
        glow4: 'rgba(220, 38, 38, 0.52)',
        radar: {
          primary: '#d97706',
          bright: '#b45309',
          accent: '#dc2626',
          ring: 'rgba(217, 119, 6, 0.22)',
          axis: 'rgba(217, 119, 6, 0.56)',
          cardBg: 'linear-gradient(180deg, #fff8eb 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(245, 158, 11, 0.16) 0%, transparent 74%)'
        }
      },
      bulbs: ['#ef4444', '#f59e0b', '#dc2626', '#fbbf24'],
      burstColors: ['#fde047', '#fbbf24', '#ef4444', '#fff7ed', '#fb923c'],
      petalColors: ['#fde047', '#facc15', '#fbbf24', '#fef08a'],
      lv3Svg: svgs.MAI_BUD,
      lv4Svg: svgs.LIXI_3D,
      lv3Bg: svgs.toDataUri(svgs.MAI_BUD),
      lv4Bg: svgs.toDataUri(svgs.LIXI_3D),
      xmasBg: svgs.toDataUri(svgs.TET_GOLD_COIN)
    },

    'dao-xuan': {
      id: 'dao-xuan',
      name: 'Hoa Đào Nhật Tân',
      shortName: 'Hoa Đào',
      description: 'Rosewood spring night with blooming 5-petal peach blossoms',
      treeKind: 'dao',
      dark: {
        stageBg: 'linear-gradient(180deg, #1d0a11 0%, #130b10 56%, #220e15 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 26% 0%, rgba(244, 63, 94, 0.36) 0%, rgba(251, 113, 133, 0.16) 46%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 62% 52% at 74% 4%, rgba(251, 191, 36, 0.24) 0%, rgba(253, 164, 175, 0.14) 48%, transparent 78%)',
        auroraCanvas: ['rgba(244, 63, 94, 0.32)', 'rgba(251, 191, 36, 0.22)'],
        levels: ['#26131a', '#881337', '#be123c', '#fb7185', 'transparent'],
        glow1: 'rgba(244, 63, 94, 0.34)',
        glow2: 'rgba(251, 113, 133, 0.56)',
        glow3: 'rgba(253, 164, 175, 0.74)',
        glow4: 'rgba(251, 113, 133, 0.94)',
        radar: {
          primary: '#fb7185',
          bright: '#fecdd3',
          accent: '#fde047',
          ring: 'rgba(251, 113, 133, 0.22)',
          axis: 'rgba(244, 63, 94, 0.62)',
          cardBg: 'linear-gradient(180deg, #1a0b11 0%, #120a0f 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(244, 63, 94, 0.24) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #fff0f3 0%, #fffbfc 68%, #ffe4e6 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 26% 0%, rgba(244, 63, 94, 0.18) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(245, 158, 11, 0.14) 0%, transparent 74%)',
        auroraCanvas: ['rgba(244, 63, 94, 0.16)', 'rgba(245, 158, 11, 0.12)'],
        levels: ['#f3e6ea', '#fecdd3', '#fda4af', '#f43f5e', 'transparent'],
        glow1: 'rgba(244, 63, 94, 0.16)',
        glow2: 'rgba(244, 63, 94, 0.28)',
        glow3: 'rgba(225, 29, 72, 0.4)',
        glow4: 'rgba(244, 63, 94, 0.55)',
        radar: {
          primary: '#e11d48',
          bright: '#be123c',
          accent: '#d97706',
          ring: 'rgba(225, 29, 72, 0.2)',
          axis: 'rgba(225, 29, 72, 0.55)',
          cardBg: 'linear-gradient(180deg, #fff2f4 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(244, 63, 94, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#fb7185', '#fde047', '#e11d48', '#fda4af'],
      burstColors: ['#fda4af', '#fb7185', '#fde047', '#fff1f2', '#f43f5e'],
      petalColors: ['#fda4af', '#fecdd3', '#fb7185', '#ffe4e6'],
      lv3Svg: svgs.DAO_BUD,
      lv4Svg: svgs.DAO_BLOSSOM,
      lv3Bg: svgs.toDataUri(svgs.DAO_BUD),
      lv4Bg: svgs.toDataUri(svgs.DAO_BLOSSOM),
      xmasBg: svgs.toDataUri(svgs.TET_GOLD_COIN)
    },

    'hoi-an': {
      id: 'hoi-an',
      name: 'Phố Cổ Hội An',
      shortName: 'Hội An',
      description: 'Emerald river night glowing with warm silk lanterns',
      treeKind: 'quat',
      dark: {
        stageBg: 'linear-gradient(180deg, #071917 0%, #0d1414 54%, #1c100d 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 24% 0%, rgba(16, 185, 129, 0.3) 0%, rgba(20, 184, 166, 0.14) 48%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 64% 54% at 74% 4%, rgba(239, 68, 68, 0.3) 0%, rgba(251, 191, 36, 0.16) 48%, transparent 78%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.28)', 'rgba(239, 68, 68, 0.24)'],
        levels: ['#132220', '#065f46', '#10b981', '#d97706', 'transparent'],
        glow1: 'rgba(16, 185, 129, 0.34)',
        glow2: 'rgba(52, 211, 153, 0.56)',
        glow3: 'rgba(251, 191, 36, 0.72)',
        glow4: 'rgba(249, 115, 22, 0.94)',
        radar: {
          primary: '#10b981',
          bright: '#fde047',
          accent: '#ef4444',
          ring: 'rgba(251, 191, 36, 0.22)',
          axis: 'rgba(16, 185, 129, 0.62)',
          cardBg: 'linear-gradient(180deg, #081817 0%, #140f0e 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(245, 158, 11, 0.22) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #ecfdf5 0%, #fffdf8 68%, #fef3c7 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 24% 0%, rgba(16, 185, 129, 0.18) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(239, 68, 68, 0.14) 0%, transparent 74%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.16)', 'rgba(239, 68, 68, 0.14)'],
        levels: ['#e5efec', '#a7f3d0', '#34d399', '#f59e0b', 'transparent'],
        glow1: 'rgba(16, 185, 129, 0.16)',
        glow2: 'rgba(16, 185, 129, 0.28)',
        glow3: 'rgba(217, 119, 6, 0.42)',
        glow4: 'rgba(220, 38, 38, 0.54)',
        radar: {
          primary: '#059669',
          bright: '#d97706',
          accent: '#dc2626',
          ring: 'rgba(5, 150, 105, 0.2)',
          axis: 'rgba(5, 150, 105, 0.55)',
          cardBg: 'linear-gradient(180deg, #effcf6 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(245, 158, 11, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#ef4444', '#fbbf24', '#10b981', '#fb923c'],
      burstColors: ['#fde047', '#ef4444', '#34d399', '#fb923c', '#ffffff'],
      petalColors: ['#fde047', '#fb923c', '#34d399', '#fef08a'],
      lv3Svg: svgs.SILK_RIB,
      lv4Svg: svgs.LANTERN_CELL,
      lv3Bg: svgs.toDataUri(svgs.SILK_RIB),
      lv4Bg: svgs.toDataUri(svgs.LANTERN_CELL),
      xmasBg: svgs.toDataUri(svgs.TET_GOLD_COIN)
    }
  };

  root.TetPresets = PRESETS;
})();
