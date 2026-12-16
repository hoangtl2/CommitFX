(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const svgs = root.NoelSVGs;

  const PRESETS = {
    evergreen: {
      id: 'evergreen',
      name: 'Rừng thông & Quà 3D',
      shortName: 'Evergreen',
      description: 'Xanh thông rực rỡ, đèn vàng ấm và hộp quà 3D nổi',
      dark: {
        stageBg: 'linear-gradient(180deg, #0c1b22 0%, #0d131a 58%, #102029 100%)',
        aurora: 'radial-gradient(ellipse 72% 48% at 50% 0%, rgba(45, 212, 191, 0.24) 0%, rgba(16, 185, 129, 0.1) 45%, transparent 78%)',
        levels: ['#151e29', '#1b6b4c', '#26a06c', '#35d18c', 'transparent'],
        glow1: 'rgba(45, 212, 191, 0.28)',
        glow2: 'rgba(52, 211, 153, 0.45)',
        glow3: 'rgba(253, 224, 71, 0.58)',
        glow4: 'rgba(45, 212, 191, 0.8)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e8f7f5 0%, #f8fafc 70%, #e4f3ef 100%)',
        aurora: 'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(20, 184, 166, 0.16) 0%, transparent 75%)',
        levels: ['#e2e8f0', '#6ee7b7', '#34d399', '#10b981', 'transparent'],
        glow1: 'rgba(16, 185, 129, 0.16)',
        glow2: 'rgba(16, 185, 129, 0.25)',
        glow3: 'rgba(217, 119, 6, 0.35)',
        glow4: 'rgba(20, 184, 166, 0.5)'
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
      description: 'Đêm Bắc Cực phát sáng băng lam đến pha lê tuyết 6 cánh',
      dark: {
        stageBg: 'linear-gradient(180deg, #0b182e 0%, #0d131f 58%, #102138 100%)',
        aurora: 'radial-gradient(ellipse 76% 50% at 50% 0%, rgba(56, 189, 248, 0.28) 0%, rgba(125, 211, 252, 0.11) 48%, transparent 80%)',
        levels: ['#151f2e', '#1f5a94', '#2c89d4', '#52c5ff', '#9be7ff'],
        glow1: 'rgba(56, 189, 248, 0.3)',
        glow2: 'rgba(56, 189, 248, 0.48)',
        glow3: 'rgba(82, 197, 255, 0.68)',
        glow4: 'rgba(186, 230, 253, 0.9)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #e8f4ff 0%, #f8fbff 70%, #dfeefc 100%)',
        aurora: 'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(56, 189, 248, 0.18) 0%, transparent 75%)',
        levels: ['#e2e8f0', '#93c5fd', '#3b82f6', '#0ea5e9', '#0284c7'],
        glow1: 'rgba(59, 130, 246, 0.16)',
        glow2: 'rgba(14, 165, 233, 0.26)',
        glow3: 'rgba(14, 165, 233, 0.38)',
        glow4: 'rgba(2, 132, 199, 0.52)'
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
      description: 'Ô cửa sổ mùa đông sáng ấm áp kèm ánh lò sưởi & bệ tuyết',
      dark: {
        stageBg: 'linear-gradient(180deg, #1a1524 0%, #10121b 58%, #211815 100%)',
        aurora: 'radial-gradient(ellipse 72% 48% at 50% 0%, rgba(251, 191, 36, 0.22) 0%, rgba(249, 115, 22, 0.1) 46%, transparent 78%)',
        levels: ['#171c29', '#73451d', '#bd6a1c', '#f59e0b', 'transparent'],
        glow1: 'rgba(245, 158, 11, 0.28)',
        glow2: 'rgba(245, 158, 11, 0.46)',
        glow3: 'rgba(251, 191, 36, 0.65)',
        glow4: 'rgba(254, 240, 138, 0.88)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #fef4e6 0%, #fffaf2 70%, #f6ebdc 100%)',
        aurora: 'radial-gradient(ellipse 70% 45% at 50% 0%, rgba(245, 158, 11, 0.16) 0%, transparent 75%)',
        levels: ['#e5e7eb', '#fdba74', '#fb923c', '#f59e0b', 'transparent'],
        glow1: 'rgba(245, 158, 11, 0.16)',
        glow2: 'rgba(245, 158, 11, 0.25)',
        glow3: 'rgba(217, 119, 6, 0.36)',
        glow4: 'rgba(245, 158, 11, 0.5)'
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
