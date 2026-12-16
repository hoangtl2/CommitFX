(() => {
  const root = (window.CommitFX = window.CommitFX || {});
  const svgs = root.NoelSVGs;

  const PRESETS = {
    evergreen: {
      id: 'evergreen',
      name: 'Rừng thông & Quà 3D',
      shortName: 'Evergreen',
      description: 'Xanh thông liền mạch, đèn vàng ấm và hộp quà 3D nổi',
      dark: {
        stageBg: 'linear-gradient(180deg, #0b141a 0%, #0d1117 65%, #101b22 100%)',
        levels: ['#141c24', '#133a2c', '#1c6348', '#258f63', 'transparent'],
        glow3: 'rgba(253, 224, 71, 0.38)',
        glow4: 'rgba(45, 212, 191, 0.52)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #eef6f7 0%, #f8fafc 70%, #e6f2f0 100%)',
        levels: ['#e2e8f0', '#99d5bd', '#4da983', '#1f7a55', 'transparent'],
        glow3: 'rgba(217, 119, 6, 0.35)',
        glow4: 'rgba(20, 184, 166, 0.45)'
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
      description: 'Đêm Bắc Cực chuyển sắc băng lam đến pha lê tuyết 6 cánh',
      dark: {
        stageBg: 'linear-gradient(180deg, #091322 0%, #0d1117 65%, #0f1c2e 100%)',
        levels: ['#131b26', '#183754', '#225e8c', '#45a6de', '#7dd3fc'],
        glow3: 'rgba(56, 189, 248, 0.42)',
        glow4: 'rgba(186, 230, 253, 0.72)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #edf6ff 0%, #f8fbff 70%, #e2effc 100%)',
        levels: ['#e2e8f0', '#bae6fd', '#60a5fa', '#2563eb', '#0284c7'],
        glow3: 'rgba(37, 99, 235, 0.3)',
        glow4: 'rgba(2, 132, 199, 0.45)'
      },
      bulbs: ['#e0f2fe', '#7dd3fc', '#38bdf8', '#ffffff'],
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
      description: 'Ô cửa sổ mùa đông bật đèn từ tối đến sáng ấm kèm bệ tuyết',
      dark: {
        stageBg: 'linear-gradient(180deg, #13121c 0%, #0d1117 65%, #1c1614 100%)',
        levels: ['#151a24', '#3b2a1e', '#78441e', '#c26d24', 'transparent'],
        glow3: 'rgba(245, 158, 11, 0.44)',
        glow4: 'rgba(253, 224, 71, 0.68)'
      },
      light: {
        stageBg: 'linear-gradient(180deg, #fef6eb 0%, #fffaf2 70%, #f5ece0 100%)',
        levels: ['#e5e7eb', '#fed7aa', '#fb923c', '#d97706', 'transparent'],
        glow3: 'rgba(217, 119, 6, 0.32)',
        glow4: 'rgba(245, 158, 11, 0.48)'
      },
      bulbs: ['#fde68a', '#fbbf24', '#f97316', '#fef3c7'],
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
