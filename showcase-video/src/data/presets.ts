export type RadarTokens = {
  readonly primary: string;
  readonly bright: string;
  readonly accent: string;
  readonly ring: string;
  readonly axis: string;
  readonly cardBg: string;
  readonly cardAurora: string;
};

export type NoelPresetId = "evergreen" | "nordic" | "village";
export type TetPresetId = "mai-vang" | "dao-xuan" | "hoi-an";

export type NoelPreset = {
  readonly id: NoelPresetId;
  readonly name: string;
  readonly shortName: string;
  readonly tagline: string;
  readonly badgeLabel: string;
  readonly backdropBg: string;
  readonly stageBg: string;
  readonly stageBorder: string;
  readonly stageShadow: string;
  readonly auroraPrimary: string;
  readonly auroraSecondary: string;
  readonly accentHex: string;
  readonly accentSoft: string;
  readonly levels: readonly [string, string, string, string, string];
  readonly glows: readonly [string, string, string, string, string];
  readonly bulbs: readonly string[];
  readonly burstColors: readonly string[];
  readonly radar: RadarTokens;
  readonly lv4Label: string;
};

export type TetPreset = {
  readonly id: TetPresetId;
  readonly name: string;
  readonly shortName: string;
  readonly tagline: string;
  readonly badgeLabel: string;
  readonly plaque: string;
  readonly treeKind: "mai" | "dao" | "quat";
  readonly isHoiAn: boolean;
  readonly blossomA: string;
  readonly blossomB: string;
  readonly backdropBg: string;
  readonly stageBg: string;
  readonly stageBorder: string;
  readonly stageShadow: string;
  readonly auroraPrimary: string;
  readonly auroraSecondary: string;
  readonly sunColor: string;
  readonly sunOpacity: number;
  readonly plaqueBg: string;
  readonly plaqueText: string;
  readonly goldBorder: string;
  readonly accentHex: string;
  readonly accentSoft: string;
  readonly levels: readonly [string, string, string, string, string];
  readonly glows: readonly [string, string, string, string, string];
  readonly bulbs: readonly string[];
  readonly burstColors: readonly string[];
  readonly petalColors: readonly string[];
  readonly radar: RadarTokens;
  readonly lv4Label: string;
};

export const NOEL_PRESETS: Record<NoelPresetId, NoelPreset> = {
  evergreen: {
    id: "evergreen",
    name: "Evergreen & 3D Gift",
    shortName: "Evergreen",
    tagline: "Emerald Aurora · 3D Gift Boxes · Royal Pine",
    badgeLabel: "PRESET 01 / 03",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 50% 25%, #0e2c33 0%, #071118 58%, #04080d 100%)",
    stageBg: "linear-gradient(180deg, #0b1c22 0%, #0d141c 56%, #10232b 100%)",
    stageBorder: "rgba(52, 211, 153, 0.36)",
    stageShadow:
      "0 28px 80px rgba(4, 15, 22, 0.72), 0 0 60px rgba(16, 185, 129, 0.18), inset 0 1px 0 rgba(153, 246, 228, 0.16)",
    auroraPrimary:
      "radial-gradient(ellipse 68% 58% at 28% 0%, rgba(16, 185, 129, 0.42) 0%, rgba(45, 212, 191, 0.2) 46%, transparent 76%)",
    auroraSecondary:
      "radial-gradient(ellipse 62% 52% at 74% 4%, rgba(52, 211, 153, 0.34) 0%, rgba(253, 224, 71, 0.14) 48%, transparent 78%)",
    accentHex: "#34d399",
    accentSoft: "rgba(52, 211, 153, 0.2)",
    levels: ["#16212c", "#1e7d58", "#2bb87c", "#43e09b", "#0f3f3c"],
    glows: [
      "none",
      "0 0 8px rgba(45, 212, 191, 0.34)",
      "0 0 10px rgba(52, 211, 153, 0.56)",
      "0 0 14px rgba(253, 224, 71, 0.68)",
      "0 0 16px rgba(45, 212, 191, 0.92)",
    ],
    bulbs: ["#fde047", "#34d399", "#fb7185", "#38bdf8"],
    burstColors: ["#fde047", "#2dd4bf", "#34d399", "#ffffff", "#fb7185"],
    radar: {
      primary: "#35d18c",
      bright: "#99f6e4",
      accent: "#fde047",
      ring: "rgba(110, 231, 183, 0.24)",
      axis: "rgba(53, 209, 140, 0.65)",
      cardBg: "linear-gradient(180deg, #0b181f 0%, #0b1118 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 74% 0%, rgba(16, 185, 129, 0.28) 0%, transparent 74%)",
    },
    lv4Label: "3D Emerald Gift Box",
  },

  nordic: {
    id: "nordic",
    name: "Nordic Frost",
    shortName: "Nordic Frost",
    tagline: "Glacier Aurora · 6-Point Ice Crystals · Arctic Radar",
    badgeLabel: "PRESET 02 / 03",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 50% 25%, #0c2548 0%, #06101f 58%, #030711 100%)",
    stageBg: "linear-gradient(180deg, #0a1a33 0%, #0d1422 56%, #11243d 100%)",
    stageBorder: "rgba(56, 189, 248, 0.4)",
    stageShadow:
      "0 28px 80px rgba(3, 12, 28, 0.76), 0 0 64px rgba(56, 189, 248, 0.2), inset 0 1px 0 rgba(186, 230, 253, 0.2)",
    auroraPrimary:
      "radial-gradient(ellipse 70% 58% at 26% 0%, rgba(56, 189, 248, 0.44) 0%, rgba(103, 232, 249, 0.2) 48%, transparent 78%)",
    auroraSecondary:
      "radial-gradient(ellipse 64% 52% at 75% 4%, rgba(125, 211, 252, 0.34) 0%, rgba(56, 189, 248, 0.16) 48%, transparent 78%)",
    accentHex: "#38bdf8",
    accentSoft: "rgba(56, 189, 248, 0.2)",
    levels: ["#162133", "#2368ab", "#349be8", "#62d0ff", "#b2f0ff"],
    glows: [
      "none",
      "0 0 8px rgba(56, 189, 248, 0.36)",
      "0 0 11px rgba(56, 189, 248, 0.58)",
      "0 0 14px rgba(98, 208, 255, 0.8)",
      "0 0 18px rgba(186, 230, 253, 0.96)",
    ],
    bulbs: ["#ffffff", "#7dd3fc", "#38bdf8", "#e0f2fe"],
    burstColors: ["#e0f2fe", "#7dd3fc", "#38bdf8", "#ffffff", "#bae6fd"],
    radar: {
      primary: "#52c5ff",
      bright: "#bae6fd",
      accent: "#fde047",
      ring: "rgba(125, 211, 252, 0.26)",
      axis: "rgba(82, 197, 255, 0.68)",
      cardBg: "linear-gradient(180deg, #0a172b 0%, #0b111d 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 74% 0%, rgba(56, 189, 248, 0.3) 0%, transparent 74%)",
    },
    lv4Label: "6-Point Ice Crystal",
  },

  village: {
    id: "village",
    name: "Snow Village Windows",
    shortName: "Snow Village",
    tagline: "Warm Hearth Aurora · Lit Cottage Windows · Chimney Smoke",
    badgeLabel: "PRESET 03 / 03",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 50% 25%, #2d1b2e 0%, #110d17 58%, #07060a 100%)",
    stageBg: "linear-gradient(180deg, #1d1626 0%, #11131d 56%, #241915 100%)",
    stageBorder: "rgba(251, 191, 36, 0.4)",
    stageShadow:
      "0 28px 80px rgba(18, 10, 8, 0.76), 0 0 64px rgba(251, 191, 36, 0.18), inset 0 1px 0 rgba(254, 240, 138, 0.18)",
    auroraPrimary:
      "radial-gradient(ellipse 68% 58% at 28% 0%, rgba(251, 191, 36, 0.38) 0%, rgba(249, 115, 22, 0.18) 48%, transparent 76%)",
    auroraSecondary:
      "radial-gradient(ellipse 62% 52% at 74% 4%, rgba(249, 115, 22, 0.32) 0%, rgba(254, 240, 138, 0.16) 48%, transparent 78%)",
    accentHex: "#fbbf24",
    accentSoft: "rgba(251, 191, 36, 0.2)",
    levels: ["#181e2c", "#874f1e", "#d6791c", "#fbbf24", "#451a03"],
    glows: [
      "none",
      "0 0 8px rgba(245, 158, 11, 0.34)",
      "0 0 11px rgba(245, 158, 11, 0.56)",
      "0 0 14px rgba(251, 191, 36, 0.78)",
      "0 0 18px rgba(254, 240, 138, 0.96)",
    ],
    bulbs: ["#fef08a", "#fbbf24", "#fb923c", "#ffffff"],
    burstColors: ["#fde68a", "#fbbf24", "#f97316", "#ffffff", "#fef08a"],
    radar: {
      primary: "#fbbf24",
      bright: "#fef08a",
      accent: "#fb923c",
      ring: "rgba(253, 224, 71, 0.24)",
      axis: "rgba(251, 191, 36, 0.65)",
      cardBg: "linear-gradient(180deg, #1b1524 0%, #10101a 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 74% 0%, rgba(251, 191, 36, 0.26) 0%, transparent 74%)",
    },
    lv4Label: "Glowing Cottage Window",
  },
};

export const NOEL_PRESET_ORDER: readonly NoelPresetId[] = [
  "evergreen",
  "nordic",
  "village",
];

export const TET_PRESETS: Record<TetPresetId, TetPreset> = {
  "mai-vang": {
    id: "mai-vang",
    name: "Sơn Son Hoàng Kim",
    shortName: "Sơn Son",
    tagline: "3D Bao Lì Xì · Hoàng Long Hỏa Châu · Mai Vàng Bát Tràng",
    badgeLabel: "PRESET 01 / 03",
    plaque: "VẠN SỰ NHƯ Ý",
    treeKind: "mai",
    isHoiAn: false,
    blossomA: "#fde047",
    blossomB: "#fbbf24",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 50% 25%, #4a0a10 0%, #1b0408 58%, #0b0204 100%)",
    stageBg: "linear-gradient(155deg, #4f0b12 0%, #27050a 48%, #420e09 100%)",
    stageBorder: "rgba(253, 224, 71, 0.5)",
    stageShadow:
      "0 28px 80px rgba(40, 4, 8, 0.78), 0 0 70px rgba(234, 88, 12, 0.24), inset 0 1px 0 rgba(254, 240, 138, 0.24)",
    auroraPrimary:
      "radial-gradient(ellipse 65% 60% at 50% 45%, rgba(234, 88, 12, 0.38) 0%, rgba(220, 38, 38, 0.24) 45%, transparent 76%)",
    auroraSecondary:
      "radial-gradient(ellipse 62% 52% at 76% 6%, rgba(245, 158, 11, 0.3) 0%, rgba(253, 224, 71, 0.16) 48%, transparent 78%)",
    sunColor: "#fde047",
    sunOpacity: 0.16,
    plaqueBg: "linear-gradient(180deg, #991b1b 0%, #5c0b10 100%)",
    plaqueText: "#fef08a",
    goldBorder: "rgba(253, 224, 71, 0.65)",
    accentHex: "#fde047",
    accentSoft: "rgba(253, 224, 71, 0.18)",
    levels: ["#340c10", "#c2410c", "#f97316", "#facc15", "#5c0b10"],
    glows: [
      "none",
      "0 0 8px rgba(249, 115, 22, 0.56)",
      "0 0 11px rgba(251, 146, 60, 0.78)",
      "0 0 14px rgba(253, 224, 71, 0.94)",
      "0 0 18px rgba(254, 240, 138, 1)",
    ],
    bulbs: ["#ef4444", "#f59e0b", "#dc2626", "#fbbf24"],
    burstColors: ["#fde047", "#ef4444", "#fb923c", "#ffffff", "#facc15"],
    petalColors: ["#fde047", "#facc15", "#fbbf24", "#fef08a"],
    radar: {
      primary: "#f59e0b",
      bright: "#fde047",
      accent: "#ef4444",
      ring: "rgba(253, 224, 71, 0.3)",
      axis: "rgba(251, 191, 36, 0.75)",
      cardBg: "linear-gradient(155deg, #3c090e 0%, #1a0407 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 72% 10%, rgba(245, 158, 11, 0.32) 0%, transparent 74%)",
    },
    lv4Label: "3D Bao Lì Xì Hoàng Kim",
  },

  "dao-xuan": {
    id: "dao-xuan",
    name: "Vườn Đào Nắng Xuân",
    shortName: "Vườn Đào",
    tagline: "Hoa Đào 5 Cánh · Thiên Đăng & Lì Xì Bay · Trống Hội Lân",
    badgeLabel: "PRESET 02 / 03",
    plaque: "KHAI XUÂN ĐẠI CÁT",
    treeKind: "dao",
    isHoiAn: false,
    blossomA: "#ffe4e6",
    blossomB: "#fb7185",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 50% 25%, #490b22 0%, #1a050e 58%, #0a0206 100%)",
    stageBg: "linear-gradient(155deg, #480b20 0%, #240712 48%, #3c0c18 100%)",
    stageBorder: "rgba(253, 164, 175, 0.48)",
    stageShadow:
      "0 28px 80px rgba(42, 4, 18, 0.78), 0 0 70px rgba(244, 63, 94, 0.24), inset 0 1px 0 rgba(255, 228, 230, 0.22)",
    auroraPrimary:
      "radial-gradient(ellipse 65% 60% at 50% 45%, rgba(244, 63, 94, 0.38) 0%, rgba(251, 191, 36, 0.18) 50%, transparent 76%)",
    auroraSecondary:
      "radial-gradient(ellipse 62% 52% at 74% 4%, rgba(251, 191, 36, 0.28) 0%, rgba(253, 164, 175, 0.2) 48%, transparent 78%)",
    sunColor: "#fda4af",
    sunOpacity: 0.16,
    plaqueBg: "linear-gradient(180deg, #be123c 0%, #700b26 100%)",
    plaqueText: "#fef08a",
    goldBorder: "rgba(253, 224, 71, 0.6)",
    accentHex: "#fb7185",
    accentSoft: "rgba(251, 113, 133, 0.2)",
    levels: ["#350e1b", "#be123c", "#f43f5e", "#fb7185", "#4c0a21"],
    glows: [
      "none",
      "0 0 8px rgba(244, 63, 94, 0.56)",
      "0 0 11px rgba(251, 113, 133, 0.78)",
      "0 0 14px rgba(254, 205, 211, 0.94)",
      "0 0 18px rgba(255, 228, 230, 1)",
    ],
    bulbs: ["#fb7185", "#fde047", "#e11d48", "#fda4af"],
    burstColors: ["#fda4af", "#fde047", "#fb7185", "#ffffff", "#f43f5e"],
    petalColors: ["#ffe4e6", "#fecdd3", "#fda4af", "#fb7185"],
    radar: {
      primary: "#fb7185",
      bright: "#fde047",
      accent: "#f43f5e",
      ring: "rgba(253, 164, 175, 0.3)",
      axis: "rgba(251, 113, 133, 0.75)",
      cardBg: "linear-gradient(155deg, #3a091a 0%, #18050d 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 72% 10%, rgba(244, 63, 94, 0.32) 0%, transparent 74%)",
    },
    lv4Label: "Hoa Đào 5 Cánh Rực Rỡ",
  },

  "hoi-an": {
    id: "hoi-an",
    name: "Đêm Hội Phố Cổ",
    shortName: "Phố Cổ",
    tagline: "Đèn Lồng Hội An · Chậu Quất Trĩu Quả · Radar Trống Đồng",
    badgeLabel: "PRESET 03 / 03",
    plaque: "AN KHANG THỊNH VƯỢNG",
    treeKind: "quat",
    isHoiAn: true,
    blossomA: "#fde047",
    blossomB: "#fb923c",
    backdropBg:
      "radial-gradient(ellipse 85% 70% at 35% 25%, #08332c 0%, #1a0c0a 58%, #070909 100%)",
    stageBg: "linear-gradient(145deg, #07332c 0%, #101e1c 44%, #45150c 100%)",
    stageBorder: "rgba(251, 191, 36, 0.48)",
    stageShadow:
      "0 28px 80px rgba(4, 22, 18, 0.78), 0 0 70px rgba(245, 158, 11, 0.22), inset 0 1px 0 rgba(254, 240, 138, 0.2)",
    auroraPrimary:
      "radial-gradient(ellipse 65% 60% at 50% 45%, rgba(16, 185, 129, 0.32) 0%, rgba(239, 68, 68, 0.26) 52%, transparent 78%)",
    auroraSecondary:
      "radial-gradient(ellipse 64% 54% at 74% 4%, rgba(239, 68, 68, 0.34) 0%, rgba(251, 191, 36, 0.2) 48%, transparent 78%)",
    sunColor: "#fde047",
    sunOpacity: 0.15,
    plaqueBg: "linear-gradient(180deg, #b91c1c 0%, #6b1111 100%)",
    plaqueText: "#fde047",
    goldBorder: "rgba(253, 224, 71, 0.62)",
    accentHex: "#fbbf24",
    accentSoft: "rgba(251, 191, 36, 0.2)",
    levels: ["#112b27", "#059669", "#10b981", "#fbbf24", "#45150c"],
    glows: [
      "none",
      "0 0 8px rgba(16, 185, 129, 0.56)",
      "0 0 11px rgba(52, 211, 153, 0.78)",
      "0 0 14px rgba(253, 224, 71, 0.94)",
      "0 0 18px rgba(254, 215, 170, 1)",
    ],
    bulbs: ["#ef4444", "#fbbf24", "#10b981", "#fb923c"],
    burstColors: ["#fde047", "#ef4444", "#34d399", "#fb923c", "#ffffff"],
    petalColors: ["#fde047", "#fb923c", "#34d399", "#fef08a"],
    radar: {
      primary: "#10b981",
      bright: "#fde047",
      accent: "#ef4444",
      ring: "rgba(253, 224, 71, 0.28)",
      axis: "rgba(16, 185, 129, 0.75)",
      cardBg: "linear-gradient(145deg, #072924 0%, #260d09 100%)",
      cardAurora:
        "radial-gradient(ellipse 70% 85% at 72% 10%, rgba(245, 158, 11, 0.3) 0%, transparent 74%)",
    },
    lv4Label: "Đèn Lồng Lụa Hội An",
  },
};

export const TET_PRESET_ORDER: readonly TetPresetId[] = [
  "mai-vang",
  "dao-xuan",
  "hoi-an",
];
