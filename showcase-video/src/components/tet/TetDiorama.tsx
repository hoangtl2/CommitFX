import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { TetPreset } from "../../data/presets";

export const TetCornerFiligrees: React.FC<{ readonly stroke: string }> = ({
  stroke,
}) => (
  <>
    {(["tl", "tr", "bl", "br"] as const).map((pos) => (
      <div
        key={pos}
        style={{
          position: "absolute",
          width: 44,
          height: 44,
          top: pos === "tl" || pos === "tr" ? 10 : undefined,
          bottom: pos === "bl" || pos === "br" ? 10 : undefined,
          left: pos === "tl" || pos === "bl" ? 10 : undefined,
          right: pos === "tr" || pos === "br" ? 10 : undefined,
          scale:
            pos === "tr"
              ? "-1 1"
              : pos === "bl"
                ? "1 -1"
                : pos === "br"
                  ? "-1 -1"
                  : "1 1",
          pointerEvents: "none",
          zIndex: 6,
        }}
      >
        <svg width={44} height={44} viewBox="0 0 34 34" fill="none">
          <path d="M2,32 L2,2 L32,2" stroke={stroke} strokeWidth="1.6" strokeLinecap="square" />
          <path d="M2,14 L10,14 L10,8 L6,8 L6,10" stroke={stroke} strokeWidth="1.25" strokeLinecap="square" />
          <path d="M14,2 L14,10 L20,10 L20,6 L18,6" stroke={stroke} strokeWidth="1.25" strokeLinecap="square" />
          <circle cx="2" cy="2" r="2.2" fill={stroke} />
        </svg>
      </div>
    ))}
  </>
);

export const TetDongSonSunburst: React.FC<{
  readonly color: string;
  readonly opacity: number;
}> = ({ color, opacity }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const deg = ((frame / fps) * 6) % 360;

  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        pointerEvents: "none",
        opacity,
        zIndex: 1,
      }}
    >
      <svg
        width={520}
        height={520}
        viewBox="0 0 440 440"
        fill="none"
        style={{ rotate: `${deg.toFixed(2)}deg` }}
      >
        <circle cx="220" cy="220" r="42" stroke={color} strokeWidth="1.6" />
        <circle cx="220" cy="220" r="18" fill={color} opacity="0.35" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          const aL = ((i * 30 - 9) * Math.PI) / 180;
          const aR = ((i * 30 + 9) * Math.PI) / 180;
          const pts = `${(220 + Math.cos(aL) * 44).toFixed(1)},${(220 + Math.sin(aL) * 44).toFixed(1)} ${(220 + Math.cos(a) * 102).toFixed(1)},${(220 + Math.sin(a) * 102).toFixed(1)} ${(220 + Math.cos(aR) * 44).toFixed(1)},${(220 + Math.sin(aR) * 44).toFixed(1)}`;
          return <polygon key={i} points={pts} fill={color} opacity="0.45" />;
        })}
        <circle cx="220" cy="220" r="112" stroke={color} strokeWidth="1.4" strokeDasharray="4 4" />
        <circle cx="220" cy="220" r="142" stroke={color} strokeWidth="1.4" />
        {Array.from({ length: 48 }).map((_, i) => {
          const a = (i * 7.5 * Math.PI) / 180;
          return (
            <line
              key={i}
              x1={220 + Math.cos(a) * 144}
              y1={220 + Math.sin(a) * 144}
              x2={220 + Math.cos(a) * 158}
              y2={220 + Math.sin(a) * 158}
              stroke={color}
              strokeWidth="1.2"
            />
          );
        })}
        <circle cx="220" cy="220" r="162" stroke={color} strokeWidth="1.5" />
        {Array.from({ length: 16 }).map((_, i) => {
          const a = (i * 22.5 * Math.PI) / 180;
          const cx = 220 + Math.cos(a) * 184;
          const cy = 220 + Math.sin(a) * 184;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy} r="4.5" fill="none" stroke={color} strokeWidth="1.1" />
              <circle cx={cx} cy={cy} r="1.4" fill={color} />
            </g>
          );
        })}
        <circle cx="220" cy="220" r="204" stroke={color} strokeWidth="1.2" strokeDasharray="6 6" />
      </svg>
    </div>
  );
};

export const TetRooflineLanterns: React.FC<{
  readonly bulbs: readonly string[];
}> = ({ bulbs }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const positions = [42, 118, 194, 270, 346, 422, 498, 574, 650, 726, 772];

  return (
    <svg
      viewBox="0 0 800 28"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: 44,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <path
        d="M0,4 Q100,14 200,5 T400,6 T600,5 T800,4"
        fill="none"
        stroke="rgba(253, 224, 71, 0.52)"
        strokeWidth="1.4"
      />
      <path
        d="M0,2 Q100,10 200,3 T400,4 T600,3 T800,2"
        fill="none"
        stroke="rgba(220,38,38,0.45)"
        strokeWidth="0.95"
      />
      {positions.map((x, idx) => {
        const isLantern = idx % 2 === 0;
        const color = bulbs[idx % bulbs.length];
        if (isLantern) {
          const sway = Math.sin(t * 2.4 + idx * 0.9) * 5.5;
          return (
            <g key={x} transform={`rotate(${sway.toFixed(1)} ${x} 5)`}>
              <line x1={x} y1={5} x2={x} y2={8.5} stroke="#fde047" strokeWidth="0.95" />
              <rect x={x - 3.3} y={8} width={6.6} height={1.8} rx={0.6} fill="#fde047" />
              <ellipse cx={x} cy={14.2} rx={6.4} ry={5.3} fill={color} opacity="0.96" />
              <ellipse cx={x} cy={14.2} rx={3.5} ry={4.8} fill="#f97316" opacity="0.58" />
              <ellipse cx={x} cy={14.2} rx={1.5} ry={4.1} fill="#fef9c3" opacity="0.9" />
              <rect x={x - 2.7} y={18.8} width={5.4} height={1.6} rx={0.5} fill="#fbbf24" />
              <line x1={x} y1={20.2} x2={x} y2={24.5} stroke="#ef4444" strokeWidth="1.25" strokeLinecap="round" />
              <circle cx={x} cy={21.5} r={1.05} fill="#fde047" />
            </g>
          );
        }
        const glow = 0.55 + 0.45 * Math.sin(t * 4.2 + idx * 1.1);
        return (
          <g key={x}>
            <circle cx={x} cy={10.5} r={4.5} fill={color} opacity={glow * 0.34} />
            <circle cx={x} cy={10.5} r={2.2} fill="#fef08a" opacity={0.65 + glow * 0.35} />
          </g>
        );
      })}
    </svg>
  );
};

export const TetCornerBranches: React.FC<{ readonly preset: TetPreset }> = ({
  preset,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const sway = Math.sin(t * 2.2) * 5;

  const flowers: readonly [number, number, number][] = [
    [22, 12, 5.4],
    [46, 18, 4.8],
    [62, 11, 4.2],
    [86, 14, 5.0],
    [108, 22, 4.5],
    [134, 15, 4.6],
    [160, 21, 3.8],
    [188, 13, 3.6],
    [38, 30, 4.3],
    [76, 28, 3.8],
    [120, 30, 3.6],
    [212, 11, 3.0],
  ];

  const renderBranch = (side: "left" | "right") => (
    <div
      key={side}
      style={{
        position: "absolute",
        top: 6,
        left: side === "left" ? 6 : undefined,
        right: side === "right" ? 6 : undefined,
        scale: side === "right" ? "-1 1" : "1 1",
        pointerEvents: "none",
        zIndex: 6,
      }}
    >
      <svg width={320} height={74} viewBox="0 0 245 56" fill="none">
        <path
          d="M-4,4 C36,24 84,12 136,20 C168,24 196,12 224,10"
          stroke="#5c2810"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path d="M36,16 C48,30 62,36 74,34" stroke="#5c2810" strokeWidth="2" strokeLinecap="round" />
        <path d="M112,18 C126,28 142,32 158,28" stroke="#5c2810" strokeWidth="1.7" strokeLinecap="round" />
        <ellipse cx="48" cy="14" rx="4.2" ry="1.8" transform="rotate(-24 48 14)" fill="#22c55e" opacity="0.88" />
        <ellipse cx="136" cy="16" rx="4" ry="1.7" transform="rotate(20 136 16)" fill="#22c55e" opacity="0.88" />

        {preset.isHoiAn ? (
          <g transform={`rotate(${sway.toFixed(1)} 74 20)`}>
            <line x1="74" y1="20" x2="74" y2="28" stroke="#fde047" strokeWidth="1" />
            <ellipse cx="74" cy="36" rx="7.5" ry="6.5" fill="#dc2626" />
            <ellipse cx="74" cy="36" rx="3.4" ry="5.8" fill="#fbbf24" opacity="0.88" />
            <line x1="74" y1="42.5" x2="74" y2="51" stroke="#fde047" strokeWidth="1.3" />
          </g>
        ) : (
          <g transform={`rotate(${sway.toFixed(1)} 68 21)`}>
            <line x1="68" y1="21" x2="68" y2="29" stroke="#fde047" strokeWidth="1" />
            <rect x="63.5" y="29" width="9" height="12.5" rx="1.5" fill="#dc2626" stroke="#fde047" strokeWidth="0.9" />
            <circle cx="68" cy="34.5" r="2" fill="#fde047" />
            <line x1="68" y1="41.5" x2="68" y2="48" stroke="#ef4444" strokeWidth="1.2" />
          </g>
        )}

        {flowers.map(([cx, cy, r], i) => {
          const col = i % 2 === 0 ? preset.blossomA : preset.blossomB;
          return (
            <g key={i}>
              <circle cx={cx} cy={cy - r * 0.55} r={r * 0.52} fill={col} />
              <circle cx={cx + r * 0.52} cy={cy - r * 0.12} r={r * 0.52} fill={col} />
              <circle cx={cx + r * 0.34} cy={cy + r * 0.48} r={r * 0.52} fill={col} />
              <circle cx={cx - r * 0.34} cy={cy + r * 0.48} r={r * 0.52} fill={col} />
              <circle cx={cx - r * 0.52} cy={cy - r * 0.12} r={r * 0.52} fill={col} />
              <circle cx={cx} cy={cy} r={r * 0.3} fill="#dc2626" />
            </g>
          );
        })}
      </svg>
    </div>
  );

  return (
    <>
      {renderBranch("left")}
      {renderBranch("right")}
    </>
  );
};

export const TetFirecrackerString: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Ignites pair-by-pair from 0.7s -> 2.1s, then refreshes cleanly
  const poppedCount =
    t < 0.7 ? 0 : t < 2.2 ? Math.min(7, Math.floor((t - 0.7) / 0.2) + 1) : 0;
  const sparkActive = t >= 0.65 && t <= 2.25;
  const sparkY = 78 - Math.min(7, poppedCount) * 7.5;
  const sparkPulse = 0.7 + 0.3 * Math.sin(t * 28);

  return (
    <div
      style={{
        position: "absolute",
        top: 58,
        left: 14,
        pointerEvents: "none",
        zIndex: 7,
        filter: sparkActive ? "drop-shadow(0 0 10px rgba(251, 146, 60, 0.75))" : undefined,
      }}
    >
      <svg width={44} height={100} viewBox="0 0 36 84" fill="none">
        <polygon points="18,2 28,10 18,18 8,10" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
        <circle cx="18" cy="10" r="2.6" fill="#fde047" />
        <line x1="18" y1="18" x2="18" y2="73" stroke="#fde047" strokeWidth="1.4" strokeDasharray="2 1.5" />
        {Array.from({ length: 7 }).map((_, i) => {
          const y = 18 + i * 7.5;
          const idxFromBottom = 6 - i;
          const popped = idxFromBottom < poppedCount;
          if (popped) return null;
          return (
            <g key={i}>
              <rect
                x="6"
                y={y}
                width="10"
                height="4.2"
                rx="1.2"
                transform={`rotate(-24 11 ${y + 2})`}
                fill="#dc2626"
                stroke="#fde047"
                strokeWidth="0.65"
              />
              <rect
                x="20"
                y={y}
                width="10"
                height="4.2"
                rx="1.2"
                transform={`rotate(24 25 ${y + 2})`}
                fill="#ef4444"
                stroke="#fde047"
                strokeWidth="0.65"
              />
            </g>
          );
        })}
        <path d="M18,73 Q22,77 17,80" stroke="#fef08a" strokeWidth="1.4" strokeLinecap="round" />
        {sparkActive && (
          <g>
            <circle cx={18} cy={sparkY} r={6.5 * sparkPulse} fill="#f97316" opacity="0.55" />
            <circle cx={18} cy={sparkY} r={3.2 * sparkPulse} fill="#fef08a" />
            <circle cx={18} cy={sparkY} r={1.6} fill="#ffffff" />
          </g>
        )}
      </svg>
    </div>
  );
};

export const TetBalustrade: React.FC = () => (
  <svg
    viewBox="0 0 800 26"
    preserveAspectRatio="none"
    style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      width: "100%",
      height: 36,
      pointerEvents: "none",
      zIndex: 4,
    }}
  >
    <rect x="0" y="9" width="800" height="17" fill="#4a0b10" opacity="0.92" />
    <line x1="0" y1="9" x2="800" y2="9" stroke="#fbbf24" strokeWidth="1.8" />
    <line x1="0" y1="14" x2="800" y2="14" stroke="#fbbf24" strokeWidth="0.75" opacity="0.6" />
    {Array.from({ length: 21 }).map((_, idx) => {
      const x = 22 + idx * 38;
      return (
        <g key={x}>
          <rect x={x} y="8" width="2.2" height="16" fill="#fbbf24" opacity="0.6" />
          <circle cx={x + 1.1} cy="7.5" r="2.2" fill="#fde047" opacity="0.88" />
        </g>
      );
    })}
  </svg>
);

const BL_SPOTS: readonly [number, number, number, number][] = [
  [46, 26, 4.5, 0], [32, 31, 4.3, 0], [60, 28, 4.4, 0], [42, 18, 4.4, 0], [56, 18, 4.5, 0],
  [24, 26, 4.1, 0], [68, 22, 4.3, 0], [49, 34, 3.8, 0], [36, 25, 4.0, 0], [64, 32, 3.9, 0],
  [18, 30, 3.8, 0], [74, 27, 3.9, 0], [30, 18, 4.0, 0], [60, 13, 4.1, 0], [48, 11, 4.2, 0],
  [15, 22, 3.7, 0], [79, 20, 4.0, 0], [26, 35, 3.5, 0], [54, 35, 3.5, 0], [39, 13, 3.8, 0],
  [68, 15, 3.9, 0], [22, 18, 3.6, 0], [83, 24, 3.6, 0], [34, 37, 3.3, 0], [70, 33, 3.3, 0],
  [52, 8, 3.8, 0], [33, 10, 3.5, 0], [11, 27, 3.3, 0], [85, 17, 3.4, 0], [62, 22, 3.8, 0],
  [43, 30, 3.7, 0], [28, 23, 3.7, 0], [75, 14, 3.5, 0], [19, 13, 3.2, 0],
  [9, 21, 2.0, 1], [15, 10, 1.9, 1], [44, 6, 2.0, 1], [66, 8, 2.0, 1],
  [88, 21, 2.0, 1], [81, 11, 1.9, 1], [78, 32, 1.9, 1], [21, 38, 1.9, 1],
];

export const TetDioramaCharacters: React.FC<{ readonly preset: TetPreset }> = ({
  preset,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const isDao = preset.treeKind === "dao";
  const isQuat = preset.treeKind === "quat";
  const potTop = isDao ? "#2dd4bf" : "#ef4444";
  const potMid = isDao ? "#0f766e" : "#dc2626";
  const potDark = isDao ? "#042f2e" : "#7f1d1d";
  const bLight = isDao ? "#ffffff" : isQuat ? "#fdba74" : "#fef9c3";
  const bMid = isDao ? "#fecdd3" : isQuat ? "#fb923c" : "#fde047";
  const bDeep = isDao ? "#fb7185" : isQuat ? "#ea580c" : "#f59e0b";
  const centerCol = isDao ? "#be123c" : isQuat ? "#fef08a" : "#dc2626";
  const cloudCol = isDao ? "#fda4af" : isQuat ? "#15803d" : "#facc15";

  const swayA = Math.sin(t * 2.4) * 5;
  const swayB = Math.sin(t * 2.4 + 1.5) * 5;
  const lionBlink = (t % 2.9) > 2.78 ? 0.14 : 1;
  const lionBob = Math.sin(t * 4.4) * 2.5;
  const haloPulse = 0.56 + 0.2 * Math.sin(t * 3.2);
  const auraId = `tet-aura-${preset.id}`;
  const potId = `tet-pot-${preset.id}`;
  const lionRedId = `lion-red-${preset.id}`;
  const lionGoldId = `lion-gold-${preset.id}`;

  return (
    <div
      style={{
        position: "absolute",
        bottom: 6,
        left: 38,
        right: 38,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        pointerEvents: "none",
        zIndex: 6,
      }}
    >
      {/* Left group: Majestic Đầu Lân & Trống Hội Đỏ + Tier-5 Bát Tràng 42-Blossom Bonsai Tree */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 20 }}>
        {/* Đầu Lân & Trống Hội Đỏ */}
        <div style={{ translate: `0px ${lionBob.toFixed(1)}px` }}>
          <svg width={154} height={88} viewBox="0 0 98 56" fill="none">
            <defs>
              <linearGradient id={lionRedId} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#ef4444" />
                <stop offset="55%" stopColor="#dc2626" />
                <stop offset="100%" stopColor="#991b1b" />
              </linearGradient>
              <linearGradient id={lionGoldId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="50%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>
            <ellipse cx="29" cy="52.6" rx="17.5" ry="2.5" fill="rgba(0,0,0,0.42)" />
            <ellipse cx="76" cy="52.6" rx="15" ry="2.4" fill="rgba(0,0,0,0.4)" />
            <g>
              <g transform={`rotate(${swayA.toFixed(1)} 11 35)`}>
                <path d="M11,35 Q4,41 6.5,50 L12,48 Q11,41 15,37 Z" fill="#b91c1c" stroke="#fde047" strokeWidth="0.7" />
                <circle cx="9.2" cy="49.5" r="1.6" fill={`url(#${lionGoldId})`} />
              </g>
              <g transform={`rotate(${(-swayA).toFixed(1)} 47 35)`}>
                <path d="M47,35 Q53,41 50.5,49 L45.5,47.5 Q46.5,41 43,37 Z" fill="#b91c1c" stroke="#fde047" strokeWidth="0.7" />
              </g>
              <path d="M18,16 Q21,8 29,6 Q37,8 40,16" fill="#f59e0b" stroke="#fef08a" strokeWidth="0.9" />
              <ellipse cx="11.5" cy="21" rx="5.3" ry="6.6" transform="rotate(-26 11.5 21)" fill={`url(#${lionRedId})`} stroke={`url(#${lionGoldId})`} strokeWidth="1.3" />
              <ellipse cx="12" cy="21.5" rx="2.6" ry="3.7" transform="rotate(-26 12 21.5)" fill="#fde68a" />
              <ellipse cx="46.5" cy="21" rx="5.3" ry="6.6" transform="rotate(26 46.5 21)" fill={`url(#${lionRedId})`} stroke={`url(#${lionGoldId})`} strokeWidth="1.3" />
              <ellipse cx="46" cy="21.5" rx="2.6" ry="3.7" transform="rotate(26 46 21.5)" fill="#fde68a" />
              <path d="M29,3.5 L33.5,14 L24.5,14 Z" fill={`url(#${lionGoldId})`} stroke="#fef9c3" strokeWidth="0.8" />
              <circle cx="29" cy="4.2" r="2.7" fill="#ef4444" stroke="#fde047" strokeWidth="0.9" />
              <rect x="12" y="13.5" width="34" height="28.5" rx="13.5" fill={`url(#${lionRedId})`} stroke={`url(#${lionGoldId})`} strokeWidth="1.4" />
              <path d="M18,19 Q21.5,15.5 25,18.5 M40,19 Q36.5,15.5 33,18.5" stroke="#fde047" strokeWidth="1.1" strokeLinecap="round" />
              <circle cx="29" cy="18.6" r="4.1" fill={`url(#${lionGoldId})`} stroke="#fef9c3" strokeWidth="0.7" />
              <circle cx="29" cy="18.6" r="2.4" fill="#fef9c3" />
              <circle cx="15.2" cy="30.5" r="1.1" fill="#fde047" opacity="0.85" />
              <circle cx="42.8" cy="30.5" r="1.1" fill="#fde047" opacity="0.85" />
              <path d="M13.5,24 Q18.5,18.5 24.5,22.2" stroke="#fff7ed" strokeWidth="3.7" strokeLinecap="round" />
              <path d="M44.5,24 Q39.5,18.5 33.5,22.2" stroke="#fff7ed" strokeWidth="3.7" strokeLinecap="round" />
              <g transform={`translate(20.6 27.2) scale(1 ${lionBlink}) translate(-20.6 -27.2)`}>
                <circle cx="20.6" cy="27.2" r="4.0" fill="#047857" stroke="#fde047" strokeWidth="0.7" />
                <circle cx="20.6" cy="27.2" r="3.2" fill="#ffffff" />
                <circle cx="21.1" cy="27.2" r="1.95" fill="#172554" />
                <circle cx="20.1" cy="26.2" r="0.85" fill="#ffffff" />
              </g>
              <g transform={`translate(37.4 27.2) scale(1 ${lionBlink}) translate(-37.4 -27.2)`}>
                <circle cx="37.4" cy="27.2" r="4.0" fill="#047857" stroke="#fde047" strokeWidth="0.7" />
                <circle cx="37.4" cy="27.2" r="3.2" fill="#ffffff" />
                <circle cx="36.9" cy="27.2" r="1.95" fill="#172554" />
                <circle cx="35.9" cy="26.2" r="0.85" fill="#ffffff" />
              </g>
              <ellipse cx="29" cy="31.8" rx="5.1" ry="3.1" fill={`url(#${lionGoldId})`} stroke="#b45309" strokeWidth="0.6" />
              <ellipse cx="29" cy="30.9" rx="2.5" ry="1.1" fill="#fef9c3" opacity="0.8" />
              <path d="M17.5,36.8 Q29,44.5 40.5,36.8" fill="#7f1d1d" stroke="#fde047" strokeWidth="1.3" />
              <path d="M21,37.4 L22.5,39.4 L24,37.8 M37,37.4 L35.5,39.4 L34,37.8" fill="#ffffff" />
              <path d="M23.5,39.2 Q29,42.5 34.5,39.2" fill="#fb7185" />
              <circle cx="14.8" cy="38.2" r="3.1" fill="#fef3c7" />
              <circle cx="18.2" cy="42.2" r="3.5" fill="#fff7ed" />
              <circle cx="23.4" cy="44.4" r="3.8" fill="#ffffff" />
              <circle cx="29" cy="45.2" r="4.1" fill="#ffffff" />
              <circle cx="34.6" cy="44.4" r="3.8" fill="#ffffff" />
              <circle cx="39.8" cy="42.2" r="3.5" fill="#fff7ed" />
              <circle cx="43.2" cy="38.2" r="3.1" fill="#fef3c7" />
              <circle cx="29" cy="46.2" r="2.3" fill={`url(#${lionGoldId})`} stroke="#92400e" strokeWidth="0.6" />
            </g>
            {/* Gilded Red Festival Drum */}
            <g>
              <path d="M64,51.5 L86,34 M88,51.5 L66,34" stroke="#78350f" strokeWidth="3.3" strokeLinecap="round" />
              <path d="M76,43 L71.5,48.5 M76,43 L80.5,48.5" stroke="#dc2626" strokeWidth="2" strokeLinecap="round" />
              <circle cx="76" cy="43" r="2.2" fill="#fde047" />
              <ellipse cx="77" cy="33" rx="14.2" ry="12.2" fill={`url(#${lionRedId})`} stroke={`url(#${lionGoldId})`} strokeWidth="1.3" />
              <circle cx="87.2" cy="27.5" r="1.2" fill="#fde047" />
              <circle cx="88.8" cy="33" r="1.2" fill="#fde047" />
              <circle cx="87.2" cy="38.5" r="1.2" fill="#fde047" />
              <ellipse cx="74.5" cy="33" rx="10.4" ry="10.4" fill="#fef3c7" stroke="#d97706" strokeWidth="1.3" />
              <circle cx="74.5" cy="33" r="6.8" fill="none" stroke="#dc2626" strokeWidth="0.8" strokeDasharray="2 2" />
              <circle cx="74.5" cy="33" r="3.5" fill="#dc2626" opacity="0.88" />
              <circle cx="74.5" cy="33" r="1.6" fill="#fde047" />
              <line x1="84" y1="15.5" x2="71.5" y2="27.5" stroke="#fde68a" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="71" cy="28" r="2.3" fill="#ef4444" stroke="#fde047" strokeWidth="0.6" />
              <line x1="65" y1="16.5" x2="77.5" y2="28" stroke="#fef3c7" strokeWidth="2.1" strokeLinecap="round" />
              <circle cx="78" cy="28.5" r="2.2" fill="#ef4444" stroke="#fde047" strokeWidth="0.6" />
            </g>
          </svg>
        </div>

        {/* Tier-5 Bát Tràng Ceramic Pot & 42-Blossom Cổ Thụ Bonsai Tree */}
        <svg width={150} height={118} viewBox="0 0 96 76" fill="none">
          <defs>
            <radialGradient id={auraId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={bMid} stopOpacity="0.62" />
              <stop offset="100%" stopColor={bMid} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={potId} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor={potDark} />
              <stop offset="28%" stopColor={potTop} />
              <stop offset="65%" stopColor={potMid} />
              <stop offset="100%" stopColor={potDark} />
            </linearGradient>
          </defs>
          <ellipse cx="48" cy="25" rx="44" ry="24" fill={`url(#${auraId})`} opacity={haloPulse} />
          <ellipse cx="46" cy="73.2" rx="23" ry="2.8" fill="rgba(0,0,0,0.42)" />
          {[
            [48, 28, 24, 14],
            [26, 32, 16, 11],
            [68, 26, 18, 12],
            [44, 17, 19, 11],
            [62, 16, 15, 10],
            [18, 26, 13, 9],
            [78, 22, 13, 9],
            [32, 19, 14, 9],
          ].map(([cx, cy, rx, ry], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx={rx}
              ry={ry}
              fill={cloudCol}
              opacity={isQuat ? 0.86 - i * 0.04 : 0.32 + (i % 2) * 0.08}
            />
          ))}
          <path d="M46,56 C40,46 49,38 59,29 C67,22 76,19 86,18" stroke="#451a03" strokeWidth="5.2" strokeLinecap="round" />
          <path d="M45.5,55 C40.5,46 49,38.5 59,29.5" stroke="#92400e" strokeWidth="1.6" strokeLinecap="round" opacity="0.72" />
          <path d="M45,47 C35,38 24,33 13,27" stroke="#5c2810" strokeWidth="3.6" strokeLinecap="round" />
          <path d="M51,37 C47,26 45,17 49,10" stroke="#5c2810" strokeWidth="3.0" strokeLinecap="round" />
          <path d="M33,37 C28,28 25,21 21,15" stroke="#5c2810" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M62,27 C66,19 71,15 77,12" stroke="#5c2810" strokeWidth="2.3" strokeLinecap="round" />
          {[
            [20, 34, -35], [34, 22, -22], [58, 32, 28], [72, 22, 34],
            [46, 13, -12], [14, 26, -42], [80, 20, 22], [64, 14, 18],
            [27, 15, -28], [52, 24, 14], [75, 30, 32],
          ].map(([lx, ly, rot], idx) => (
            <ellipse
              key={idx}
              cx={lx}
              cy={ly}
              rx="4.4"
              ry="1.8"
              transform={`rotate(${rot} ${lx} ${ly})`}
              fill="#22c55e"
              opacity="0.92"
            />
          ))}
          {BL_SPOTS.map(([bx, by, r, isBud], i) => {
            const col = i % 3 === 0 ? bLight : i % 3 === 1 ? bMid : bDeep;
            if (isBud) {
              return <circle key={i} cx={bx} cy={by} r={r} fill={bMid} stroke="#ffffff" strokeWidth="0.35" />;
            }
            if (isQuat) {
              if (i % 5 === 0) {
                return (
                  <g key={i}>
                    <circle cx={bx} cy={by} r="2.2" fill="#ffffff" />
                    <circle cx={bx} cy={by} r="0.85" fill="#fde047" />
                  </g>
                );
              }
              return (
                <g key={i}>
                  <circle cx={bx} cy={by} r={r * 0.92} fill={col} stroke="#c2410c" strokeWidth="0.45" />
                  <circle cx={bx - r * 0.28} cy={by - r * 0.28} r={r * 0.32} fill="#fef9c3" opacity="0.9" />
                </g>
              );
            }
            const pr = r * 0.56;
            const off = r * 0.56;
            return (
              <g key={i}>
                <circle cx={bx} cy={by - off} r={pr} fill={col} />
                <circle cx={bx + off * 0.95} cy={by - off * 0.25} r={pr} fill={col} />
                <circle cx={bx + off * 0.6} cy={by + off * 0.82} r={pr} fill={col} />
                <circle cx={bx - off * 0.6} cy={by + off * 0.82} r={pr} fill={col} />
                <circle cx={bx - off * 0.95} cy={by - off * 0.25} r={pr} fill={col} />
                <circle cx={bx} cy={by} r={r * 0.34} fill={centerCol} />
                <circle cx={bx} cy={by} r={r * 0.16} fill="#fef08a" />
              </g>
            );
          })}
          {/* Swaying red-gold hanging Lì Xì on bonsai branches */}
          {[
            [24, 36, swayA],
            [68, 33, swayB],
            [46, 32, swayA],
            [79, 26, swayB],
          ].map(([x, y, ang], idx) => (
            <g key={idx} transform={`rotate(${ang.toFixed(1)} ${x} ${y})`}>
              <line x1={x} y1={y} x2={x} y2={y + 5} stroke="#fde047" strokeWidth="0.8" />
              <rect x={x - 2.5} y={y + 5} width={5} height={7} rx={0.9} fill="#dc2626" stroke="#fef08a" strokeWidth="0.7" />
              <circle cx={x} cy={y + 8.2} r={1.2} fill="#fde047" />
            </g>
          ))}
          <ellipse cx="46" cy="54.5" rx="17.5" ry="3.4" fill="#15803d" />
          <circle cx="35" cy="54.2" r="1.4" fill={bMid} />
          <circle cx="56" cy="54.6" r="1.3" fill={bLight} />
          <path d="M27,68.5 L65,68.5 L63.5,73 L59,73 L58,70.5 L34,70.5 L33,73 L28.5,73 Z" fill="#451a03" stroke="#b45309" strokeWidth="0.6" />
          <path d="M26,55.8 C25,62 28.5,67.5 32.5,68.8 L59.5,68.8 C63.5,67.5 67,62 66,55.8 Z" fill={`url(#${potId})`} stroke="#fde047" strokeWidth="1" />
          <path d="M31.5,58.5 C31,62 32.2,65 34,66.8" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" opacity="0.32" />
          <rect x="23.5" y="53.2" width="45" height="3.6" rx="1.6" fill={potTop} stroke="#fef08a" strokeWidth="1" />
          <line x1="27.5" y1="59.2" x2="64.5" y2="59.2" stroke="#fde047" strokeWidth="0.9" opacity="0.85" />
          <path d="M32,63.2 Q35,60.8 38,63.2 M54,63.2 Q57,60.8 60,63.2" stroke="#fde047" strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
          <polygon points="46,57.8 51.2,63 46,68.2 40.8,63" fill="#991b1b" stroke="#fef08a" strokeWidth="1" />
          <polygon points="46,59.8 49.2,63 46,66.2 42.8,63" fill="none" stroke="#fde047" strokeWidth="0.6" />
          <circle cx="46" cy="63" r="1.5" fill="#fef08a" />
        </svg>
      </div>

      {/* Right group: Trà Xuân & Bánh Chưng + Hũ Lì Xì & Thỏi Vàng */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
        <svg width={96} height={78} viewBox="0 0 58 48" fill="none">
          <ellipse cx="29" cy="44.8" rx="22" ry="2.6" fill="rgba(0,0,0,0.34)" />
          <rect x="7" y="40.5" width="44" height="3.8" rx="1.8" fill="#78350f" />
          <rect x="9" y="40.5" width="40" height="1.2" rx="0.6" fill="#d97706" opacity="0.6" />
          <rect x="11" y="23" width="18" height="17.5" rx="2.4" fill="#15803d" stroke="#14532d" strokeWidth="0.8" />
          <rect x="12.5" y="24.5" width="15" height="14.5" rx="1.6" fill="#16a34a" />
          <rect x="19" y="23" width="2" height="17.5" fill="#fef3c7" />
          <rect x="11" y="30.8" width="18" height="2" fill="#fef3c7" />
          <circle cx="20" cy="31.8" r="1.4" fill="#fde68a" />
          <ellipse cx="40" cy="35" rx="11" ry="8" fill="#fbbf24" opacity="0.22" />
          <path d="M45.5,29 C50.5,28.5 51,35.5 45.5,37" fill="none" stroke="#b91c1c" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M34,33 C30.5,31.5 29.8,28.5 31.2,26.8" fill="none" stroke="#dc2626" strokeWidth="2.4" strokeLinecap="round" />
          <ellipse cx="39.5" cy="34.5" rx="7.2" ry="6.2" fill="#dc2626" />
          <ellipse cx="38" cy="33" rx="3.4" ry="2.2" fill="#f87171" opacity="0.45" />
          <path d="M33.2,35 Q39.5,37.8 45.8,35" fill="none" stroke="#fde047" strokeWidth="1" />
          <ellipse cx="39.5" cy="28.6" rx="4.4" ry="1.6" fill="#ef4444" stroke="#fde047" strokeWidth="0.7" />
          <circle cx="39.5" cy="26.8" r="1.5" fill="#fde047" />
          <circle cx="29.5" cy="37" r="4.5" fill="#fde047" opacity={0.28 + 0.16 * Math.sin(t * 5)} />
          <path d="M29.5,34.5 Q31,37 29.5,38.8 Q28,37 29.5,34.5 Z" fill="#fef08a" />
        </svg>

        <svg width={76} height={58} viewBox="0 0 42 32" fill="none">
          <ellipse cx="21" cy="29" rx="16.5" ry="2.3" fill="rgba(0,0,0,0.34)" />
          <g transform="rotate(-14 14 20)">
            <rect x="7" y="10" width="11.5" height="16.5" rx="1.8" fill="#b91c1c" stroke="#fbbf24" strokeWidth="0.7" />
            <circle cx="12.8" cy="16.5" r="2.1" fill="#fde047" />
          </g>
          <g transform="rotate(5 20 18)">
            <rect x="13" y="8" width="12.5" height="18.5" rx="2" fill="#dc2626" stroke="#fde047" strokeWidth="0.8" />
            <path d="M13.5,11.5 Q19.2,16.2 25,11.5" fill="none" stroke="#fde047" strokeWidth="1" />
            <circle cx="19.2" cy="15.4" r="2.6" fill="#fbbf24" />
            <rect x="18.4" y="14.6" width="1.6" height="1.6" fill="#b91c1c" />
          </g>
          <path d="M25.5,22.5 C26.5,27.5 36.5,27.5 37.5,22.5 L34.5,21.5 L28.5,21.5 Z" fill="#f59e0b" />
          <ellipse cx="31.5" cy="21.5" rx="3.4" ry="2.2" fill="#fde047" />
          <ellipse cx="31" cy="20.8" rx="1.6" ry="0.8" fill="#fef9c3" />
        </svg>
      </div>
    </div>
  );
};
