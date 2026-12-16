(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const svgs = root.NoelSVGs;

  const PRESETS = {
    evergreen: {
      id: 'evergreen',
      name: 'Rừng thông & Quà 3D',
      shortName: 'Evergreen',
      description: 'Xanh thông rực rỡ, cực quang lục bảo và hộp quà 3D nổi',
      dark: {
        stageBg: 'linear-gradient(180deg, #0b1c22 0%, #0d141c 56%, #10232b 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 28% 0%, rgba(16, 185, 129, 0.34) 0%, rgba(45, 212, 191, 0.16) 46%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 62% 52% at 74% 4%, rgba(52, 211, 153, 0.28) 0%, rgba(253, 224, 71, 0.1) 48%, transparent 78%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.32)', 'rgba(45, 212, 191, 0.24)'],
        levels: ['#16212c', '#1e7d58', '#2bb87c', '#43e09b', 'transparent'],
        glow1: 'rgba(45, 212, 191, 0.34)',
        glow2: 'rgba(52, 211, 153, 0.56)',
        glow3: 'rgba(253, 224, 71, 0.66)',
        glow4: 'rgba(45, 212, 191, 0.9)',
        radar: {
          primary: '#35d18c',
          bright: '#99f6e4',
          accent: '#fde047',
          ring: 'rgba(110, 231, 183, 0.2)',
          axis: 'rgba(53, 209, 140, 0.6)',
          cardBg: 'linear-gradient(180deg, #0b181f 0%, #0d131a 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(16, 185, 129, 0.22) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e5f7f4 0%, #f8fafc 70%, #e1f2ee 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 30% 0%, rgba(16, 185, 129, 0.2) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(45, 212, 191, 0.16) 0%, transparent 74%)',
        auroraCanvas: ['rgba(16, 185, 129, 0.18)', 'rgba(45, 212, 191, 0.15)'],
        levels: ['#e2e8f0', '#6ee7b7', '#34d399', '#10b981', 'transparent'],
        glow1: 'rgba(16, 185, 129, 0.18)',
        glow2: 'rgba(16, 185, 129, 0.28)',
        glow3: 'rgba(217, 119, 6, 0.38)',
        glow4: 'rgba(20, 184, 166, 0.52)',
        radar: {
          primary: '#10b981',
          bright: '#059669',
          accent: '#d97706',
          ring: 'rgba(16, 185, 129, 0.2)',
          axis: 'rgba(16, 185, 129, 0.55)',
          cardBg: 'linear-gradient(180deg, #effaf7 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(16, 185, 129, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#fde047', '#34d399', '#fb7185', '#38bdf8'],
      burstColors: ['#fde047', '#2dd4bf', '#34d399', '#ffffff', '#fb7185'],
      lv3Svg: svgs.ORNAMENT_DOT,
      lv4Svg: svgs.GIFT_EVERGREEN,
      lv3Bg: svgs.toDataUri(svgs.ORNAMENT_DOT),
      lv4Bg: svgs.toDataUri(svgs.GIFT_EVERGREEN),
      xmasBg: svgs.toDataUri(svgs.XMAS_STAR)
    },

    nordic: {
      id: 'nordic',
      name: 'Băng giá Bắc Âu',
      shortName: 'Nordic',
      description: 'Cực quang băng lam rực sáng cùng pha lê tuyết 6 cánh',
      dark: {
        stageBg: 'linear-gradient(180deg, #0a1a33 0%, #0d1422 56%, #11243d 100%)',
        auroraPrimary: 'radial-gradient(ellipse 70% 58% at 26% 0%, rgba(56, 189, 248, 0.36) 0%, rgba(103, 232, 249, 0.16) 48%, transparent 78%)',
        auroraSecondary: 'radial-gradient(ellipse 64% 52% at 75% 4%, rgba(125, 211, 252, 0.28) 0%, rgba(56, 189, 248, 0.12) 48%, transparent 78%)',
        auroraCanvas: ['rgba(56, 189, 248, 0.34)', 'rgba(103, 232, 249, 0.24)'],
        levels: ['#162133', '#2368ab', '#349be8', '#62d0ff', '#b2f0ff'],
        glow1: 'rgba(56, 189, 248, 0.36)',
        glow2: 'rgba(56, 189, 248, 0.58)',
        glow3: 'rgba(98, 208, 255, 0.78)',
        glow4: 'rgba(186, 230, 253, 0.96)',
        radar: {
          primary: '#52c5ff',
          bright: '#bae6fd',
          accent: '#fde047',
          ring: 'rgba(125, 211, 252, 0.22)',
          axis: 'rgba(82, 197, 255, 0.62)',
          cardBg: 'linear-gradient(180deg, #0a172b 0%, #0d131f 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(56, 189, 248, 0.24) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e5f3ff 0%, #f8fbff 70%, #dcecfb 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 28% 0%, rgba(56, 189, 248, 0.22) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(14, 165, 233, 0.16) 0%, transparent 74%)',
        auroraCanvas: ['rgba(56, 189, 248, 0.2)', 'rgba(14, 165, 233, 0.14)'],
        levels: ['#e2e8f0', '#93c5fd', '#3b82f6', '#0ea5e9', '#0284c7'],
        glow1: 'rgba(59, 130, 246, 0.18)',
        glow2: 'rgba(14, 165, 233, 0.28)',
        glow3: 'rgba(14, 165, 233, 0.4)',
        glow4: 'rgba(2, 132, 199, 0.54)',
        radar: {
          primary: '#0ea5e9',
          bright: '#0284c7',
          accent: '#f59e0b',
          ring: 'rgba(14, 165, 233, 0.2)',
          axis: 'rgba(14, 165, 233, 0.55)',
          cardBg: 'linear-gradient(180deg, #eef6ff 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(56, 189, 248, 0.15) 0%, transparent 74%)'
        }
      },
      bulbs: ['#ffffff', '#7dd3fc', '#38bdf8', '#e0f2fe'],
      burstColors: ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff', '#bae6fd'],
      lv3Svg: svgs.SNOWFLAKE_SUBTLE,
      lv4Svg: svgs.ICE_CRYSTAL,
      lv3Bg: svgs.toDataUri(svgs.SNOWFLAKE_SUBTLE),
      lv4Bg: svgs.toDataUri(svgs.ICE_CRYSTAL),
      xmasBg: svgs.toDataUri(svgs.XMAS_STAR)
    },

    village: {
      id: 'village',
      name: 'Cửa sổ Làng tuyết',
      shortName: 'Village',
      description: 'Cực quang vàng cam ấm áp cùng ô cửa sổ sáng rực mùa đông',
      dark: {
        stageBg: 'linear-gradient(180deg, #1d1626 0%, #11131d 56%, #241915 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 58% at 28% 0%, rgba(251, 191, 36, 0.3) 0%, rgba(249, 115, 22, 0.14) 48%, transparent 76%)',
        auroraSecondary: 'radial-gradient(ellipse 62% 52% at 74% 4%, rgba(249, 115, 22, 0.26) 0%, rgba(254, 240, 138, 0.12) 48%, transparent 78%)',
        auroraCanvas: ['rgba(251, 191, 36, 0.28)', 'rgba(249, 115, 22, 0.22)'],
        levels: ['#181e2c', '#874f1e', '#d6791c', '#fbbf24', 'transparent'],
        glow1: 'rgba(245, 158, 11, 0.34)',
        glow2: 'rgba(245, 158, 11, 0.56)',
        glow3: 'rgba(251, 191, 36, 0.76)',
        glow4: 'rgba(254, 240, 138, 0.94)',
        radar: {
          primary: '#fbbf24',
          bright: '#fef08a',
          accent: '#fb923c',
          ring: 'rgba(253, 224, 71, 0.2)',
          axis: 'rgba(251, 191, 36, 0.6)',
          cardBg: 'linear-gradient(180deg, #1b1524 0%, #11131d 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(251, 191, 36, 0.2) 0%, transparent 74%)'
        }
      },
      light: {
        stageBg: 'linear-gradient(180deg, #fef2e2 0%, #fffaf2 70%, #f6e9d8 100%)',
        auroraPrimary: 'radial-gradient(ellipse 68% 52% at 28% 0%, rgba(245, 158, 11, 0.2) 0%, transparent 74%)',
        auroraSecondary: 'radial-gradient(ellipse 60% 48% at 74% 4%, rgba(249, 115, 22, 0.14) 0%, transparent 74%)',
        auroraCanvas: ['rgba(245, 158, 11, 0.18)', 'rgba(249, 115, 22, 0.14)'],
        levels: ['#e5e7eb', '#fdba74', '#fb923c', '#f59e0b', 'transparent'],
        glow1: 'rgba(245, 158, 11, 0.18)',
        glow2: 'rgba(245, 158, 11, 0.28)',
        glow3: 'rgba(217, 119, 6, 0.4)',
        glow4: 'rgba(245, 158, 11, 0.54)',
        radar: {
          primary: '#f59e0b',
          bright: '#d97706',
          accent: '#ea580c',
          ring: 'rgba(245, 158, 11, 0.22)',
          axis: 'rgba(245, 158, 11, 0.55)',
          cardBg: 'linear-gradient(180deg, #fef6ea 0%, #ffffff 100%)',
          cardAurora: 'radial-gradient(ellipse 70% 85% at 74% 0%, rgba(245, 158, 11, 0.14) 0%, transparent 74%)'
        }
      },
      bulbs: ['#fef08a', '#fbbf24', '#fb923c', '#ffffff'],
      burstColors: ['#fde68a', '#fbbf24', '#f97316', '#ffffff', '#fef08a'],
      lv3Svg: svgs.WINDOW_WARM,
      lv4Svg: svgs.WINDOW_LIT,
      lv3Bg: svgs.toDataUri(svgs.WINDOW_WARM),
      lv4Bg: svgs.toDataUri(svgs.WINDOW_LIT),
      xmasBg: svgs.toDataUri(svgs.XMAS_STAR)
    }
  };

  root.NoelPresets = PRESETS;
})();
