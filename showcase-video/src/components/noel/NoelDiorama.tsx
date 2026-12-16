import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";

export const NoelRoofline: React.FC<{ readonly bulbs: readonly string[] }> = ({
  bulbs,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  return (
    <svg
      viewBox="0 0 800 26"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: 36,
        pointerEvents: "none",
        zIndex: 5,
      }}
    >
      <path
        d="M0,0 L800,0 L800,5.5 Q750,11 700,4.5 Q640,12 580,4.5 Q520,11 460,4.5 Q400,12 340,4.5 Q280,11 220,4.5 Q160,12 100,4.5 Q50,11 0,4.5 Z"
        fill="rgba(241, 245, 249, 0.28)"
      />
      <path
        d="M0,7.5 Q40,16 80,7.5 T160,7.5 T240,7.5 T320,7.5 T400,7.5 T480,7.5 T560,7.5 T640,7.5 T720,7.5 T800,7.5"
        fill="none"
        stroke="#475569"
        strokeWidth="1.1"
      />
      {Array.from({ length: 20 }).map((_, i) => {
        const x = 20 + i * 40;
        const y = i % 2 === 0 ? 12.5 : 10.8;
        const color = bulbs[i % bulbs.length];
        const phase = i % 2 === 0 ? 0 : Math.PI;
        const glow = 0.55 + 0.45 * Math.sin(t * 4.4 + phase + i * 0.35);
        return (
          <g key={i}>
            <circle cx={x} cy={y} r={5.4} fill={color} opacity={glow * 0.32} />
            <circle cx={x} cy={y} r={2.8} fill={color} opacity={0.65 + glow * 0.35} />
            <circle cx={x - 0.6} cy={y - 0.6} r={0.9} fill="#ffffff" opacity={glow * 0.9} />
          </g>
        );
      })}
    </svg>
  );
};

export const NoelSnowbank: React.FC = () => (
  <svg
    viewBox="0 0 800 34"
    preserveAspectRatio="none"
    style={{
      position: "absolute",
      bottom: 0,
      left: 0,
      width: "100%",
      height: 50,
      pointerEvents: "none",
      zIndex: 4,
    }}
  >
    <path
      d="M0,21 Q110,12 230,19 Q370,27 520,16 Q660,10 800,19 L800,34 L0,34 Z"
      fill="rgba(186, 230, 253, 0.3)"
    />
    <path
      d="M0,24 Q140,17 280,23 Q440,29 600,19 Q710,14 800,22 L800,34 L0,34 Z"
      fill="rgba(241, 245, 249, 0.9)"
    />
    <path
      d="M0,24 Q140,17 280,23 Q440,29 600,19 Q710,14 800,22"
      fill="none"
      stroke="#ffffff"
      strokeWidth="1.4"
      opacity="0.9"
    />
  </svg>
);

export const NoelDioramaCharacters: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  // Deterministic character animations
  const armWave = Math.sin(t * 4.5) * 9;
  const starPulse = 0.72 + 0.28 * Math.sin(t * 4.2);
  const twA = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2));
  const twB = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 5.2 + Math.PI));
  const rudolphBlink = (t % 3.2) > 3.06 ? 0.12 : 1;
  const nosePulse = 0.65 + 0.35 * Math.sin(t * 5.5);

  return (
    <div
      style={{
        position: "absolute",
        bottom: 6,
        left: 44,
        right: 44,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "space-between",
        pointerEvents: "none",
        zIndex: 6,
      }}
    >
      {/* Left group: Snowman + Royal Tier-5 Pine */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
        {/* Storybook Snowman */}
        <svg width={76} height={86} viewBox="0 0 44 50" fill="none">
          <ellipse cx="22" cy="46.5" rx="13" ry="2.4" fill="rgba(148,163,184,0.46)" />
          <g transform={`rotate(${armWave.toFixed(1)} 12.5 31)`}>
            <path d="M12.5,31 L4.5,24.5 M7.5,27 L5,28.5" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="4.2" cy="24.2" r="2.1" fill="#dc2626" />
          </g>
          <g transform={`rotate(${(-armWave).toFixed(1)} 31.5 31)`}>
            <path d="M31.5,31 L39.5,24.5 M36.5,27 L39,28.5" stroke="#78350f" strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="39.8" cy="24.2" r="2.1" fill="#dc2626" />
          </g>
          <circle cx="22" cy="36.5" r="10.2" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="0.7" />
          <path d="M13.5,41.2 A10.2,10.2 0 0,0 31.8,38.5 A10.8,9.6 0 0,1 13.5,41.2 Z" fill="#dbeafe" opacity="0.85" />
          <circle cx="22" cy="33" r="1.25" fill="#1e293b" />
          <circle cx="22" cy="37.2" r="1.25" fill="#1e293b" />
          <circle cx="22" cy="41.4" r="1.2" fill="#1e293b" />
          <circle cx="22" cy="19.5" r="7.6" fill="#ffffff" stroke="#cbd5e1" strokeWidth="0.7" />
          <path d="M15.8,23.2 A7.6,7.6 0 0,0 29.2,21.5 A8,7 0 0,1 15.8,23.2 Z" fill="#e0f2fe" opacity="0.75" />
          <ellipse cx="17.2" cy="21" rx="1.7" ry="1.1" fill="#fb7185" opacity="0.52" />
          <ellipse cx="26.8" cy="21" rx="1.7" ry="1.1" fill="#fb7185" opacity="0.52" />
          <circle cx="19.2" cy="18" r="1.35" fill="#0f172a" />
          <circle cx="18.8" cy="17.5" r="0.45" fill="#ffffff" />
          <circle cx="24.8" cy="18" r="1.35" fill="#0f172a" />
          <circle cx="24.4" cy="17.5" r="0.45" fill="#ffffff" />
          <circle cx="19.5" cy="22.8" r="0.55" fill="#334155" />
          <circle cx="21.2" cy="23.4" r="0.55" fill="#334155" />
          <circle cx="22.9" cy="23.4" r="0.55" fill="#334155" />
          <circle cx="24.5" cy="22.8" r="0.55" fill="#334155" />
          <path d="M22,19.4 L29.2,20.8 C29.6,20.9 29.5,21.7 29,21.8 L22,21.6 Z" fill="#f97316" />
          <path d="M22,19.6 L28.4,20.7 L22,20.5 Z" fill="#fdba74" opacity="0.6" />
          <rect x="14.2" y="25.2" width="15.6" height="4" rx="2" fill="#dc2626" />
          <rect x="17.2" y="25.2" width="2" height="4" fill="#fef3c7" opacity="0.85" />
          <rect x="24.8" y="25.2" width="2" height="4" fill="#fef3c7" opacity="0.85" />
          <path d="M25.2,27.6 L29.4,27.6 L30.8,35.6 L26.4,35.6 Z" fill="#b91c1c" />
          <path d="M26.2,31.2 L30,31.2 L30.3,32.7 L26.4,32.7 Z" fill="#fef3c7" opacity="0.85" />
          <g transform="rotate(-7 22 12)">
            <rect x="14.5" y="3.2" width="15" height="9.2" rx="1.8" fill="#1e293b" />
            <rect x="14.5" y="9.8" width="15" height="2.6" fill="#dc2626" />
            <rect x="11" y="11.8" width="22" height="2.6" rx="1.3" fill="#0f172a" />
            <path d="M15.8,3.6 Q22,2.2 28.2,3.6" stroke="#f8fafc" strokeWidth="1.4" strokeLinecap="round" opacity="0.85" />
            <ellipse cx="26.5" cy="11.2" rx="2.4" ry="1.1" transform="rotate(-24 26.5 11.2)" fill="#22c55e" />
            <ellipse cx="29.4" cy="11.5" rx="2.2" ry="1.05" transform="rotate(20 29.4 11.5)" fill="#16a34a" />
            <circle cx="27.8" cy="11.4" r="1.05" fill="#ef4444" />
            <circle cx="29.2" cy="12.3" r="0.9" fill="#ef4444" />
          </g>
        </svg>

        {/* Tier-5 Royal Christmas Tree */}
        <svg width={104} height={112} viewBox="0 0 62 66" fill="none">
          <ellipse cx="31" cy="62.5" rx="20" ry="2.6" fill="rgba(148,163,184,0.45)" />
          <circle cx="31" cy="8.5" r={8.5 * starPulse + 1.5} fill="rgba(253,224,71,0.38)" />
          <circle cx="31" cy="8.5" r="5.2" fill="rgba(254,249,195,0.52)" />
          <polygon points="31,1 33.4,6 39,6.6 34.8,10.2 36.1,15.8 31,12.8 25.9,15.8 27.2,10.2 23,6.6 28.6,6" fill="#fde047" />
          <polygon points="31,11.5 20.5,24.5 41.5,24.5" fill="#14532d" />
          <polygon points="31,18.5 16.5,34.5 45.5,34.5" fill="#166534" />
          <polygon points="31,26.5 12,45 50,45" fill="#15803d" />
          <polygon points="31,35.5 7.5,55 54.5,55" fill="#16a34a" />
          <path d="M23,24.5 Q31,22.4 39,24.5" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" opacity="0.86" />
          <path d="M19,34.5 Q31,32 43,34.5" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" opacity="0.86" />
          <path d="M14.5,45 Q31,42.2 47.5,45" stroke="#e0f2fe" strokeWidth="1.5" strokeLinecap="round" opacity="0.86" />
          <path d="M21,27.5 Q31,32.5 41,27" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M16.5,38.5 Q31,44.5 45.5,38" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
          <path d="M12,49.5 Q31,55.5 50,49" stroke="#fde047" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.9" />
          <rect x="27.5" y="55" width="7" height="6.8" rx="1.2" fill="#78350f" />
          <rect x="7" y="53.5" width="11" height="8" rx="1.4" fill="#dc2626" />
          <rect x="6.2" y="51.8" width="12.6" height="2.5" rx="0.8" fill="#ef4444" />
          <rect x="11.6" y="51.8" width="1.8" height="9.7" fill="#fef08a" />
          <rect x="43" y="53" width="11.5" height="8.5" rx="1.4" fill="#0d9488" />
          <rect x="42.2" y="51.2" width="13.1" height="2.6" rx="0.8" fill="#2dd4bf" />
          <rect x="47.8" y="51.2" width="1.9" height="10.3" fill="#fef08a" />
          <rect x="33.5" y="55.2" width="8.5" height="6.3" rx="1.2" fill="#0284c7" />
          <rect x="32.9" y="53.8" width="9.7" height="2.1" rx="0.7" fill="#38bdf8" />
          <rect x="37" y="53.8" width="1.5" height="7.7" fill="#e0f2fe" />
          {[
            [27.5, 20.5, "#fde047", twA],
            [35, 25.5, "#fb7185", twB],
            [23.5, 30.5, "#38bdf8", twA],
            [37.5, 36, "#fde047", twB],
            [20.5, 40.5, "#fb7185", twA],
            [31, 41.5, "#38bdf8", twB],
            [42, 43, "#fde047", twA],
            [16.5, 49.5, "#38bdf8", twB],
            [28, 50.5, "#fb7185", twA],
            [44, 50.5, "#fde047", twB],
          ].map(([cx, cy, fill, op], idx) => (
            <circle key={idx} cx={cx as number} cy={cy as number} r={1.85} fill={fill as string} opacity={op as number} />
          ))}
        </svg>
      </div>

      {/* Right group: Cozy Cabin + Gift Pile + Rudolph */}
      <div style={{ display: "flex", alignItems: "flex-end", gap: 22 }}>
        {/* Cozy A-Frame Cabin */}
        <svg width={98} height={92} viewBox="0 0 70 66" fill="none">
          <ellipse cx="35" cy="60" rx="22" ry="4.5" fill="rgba(253,224,71,0.3)" />
          <ellipse cx="35" cy="60" rx="14" ry="2.4" fill="rgba(254,240,138,0.4)" />
          <rect x="45.5" y="19" width="6.5" height="14" rx="1" fill="#64748b" />
          <rect x="44.5" y="17.5" width="8.5" height="2.4" rx="0.8" fill="#94a3b8" />
          <rect x="45.2" y="17" width="7" height="1.2" rx="0.6" fill="#f8fafc" />
          <polygon points="35,12 12,58 58,58" fill="#451a03" />
          <polygon points="35,14 15,58 55,58" fill="#78350f" />
          <rect x="14" y="54" width="42" height="4.5" rx="1" fill="#475569" />
          <polygon points="35,21 25,38 45,38" fill="#f59e0b" />
          <polygon points="35,23 27.5,37 42.5,37" fill="#fef08a" />
          <line x1="35" y1="21" x2="35" y2="38" stroke="#451a03" strokeWidth="1.3" />
          <rect x="20.5" y="41" width="12" height="11" rx="1" fill="#f59e0b" />
          <rect x="21.5" y="42" width="4.5" height="4" fill="#fef9c3" />
          <rect x="27" y="42" width="4.5" height="4" fill="#fef08a" />
          <rect x="21.5" y="47" width="4.5" height="4" fill="#fde047" />
          <rect x="27" y="47" width="4.5" height="4" fill="#fef08a" />
          <rect x="37" y="41" width="10.5" height="14.5" rx="1.2" fill="#2e1103" stroke="#92400e" strokeWidth="0.9" />
          <circle cx="42.2" cy="46" r="2.2" stroke="#22c55e" strokeWidth="1.2" fill="none" />
          <circle cx="42.2" cy="44" r="0.7" fill="#ef4444" />
          <circle cx="45.2" cy="49.5" r="0.9" fill="#fde047" />
          <path
            d="M35,8.5 L8.5,56.5 C7.8,57.8 9.2,59 10.6,58.2 L14,56.5 L35,16.5 L56,56.5 L59.4,58.2 C60.8,59 62.2,57.8 61.5,56.5 Z"
            fill="#f8fafc"
          />
          <path d="M35,8.5 L10,55.5 L13.5,55.5 L35,14.5 L56.5,55.5 L60,55.5 Z" fill="#bae6fd" opacity="0.55" />
          <circle cx="23" cy="36" r="1.6" fill="#fde047" opacity={twA} />
          <circle cx="35" cy="15" r="1.8" fill="#fb7185" opacity={twB} />
          <circle cx="47" cy="36" r="1.6" fill="#38bdf8" opacity={twA} />
        </svg>

        {/* Gift Pile */}
        <svg width={58} height={42} viewBox="0 0 34 24" fill="none">
          <ellipse cx="17" cy="22" rx="13" ry="1.8" fill="rgba(148,163,184,0.4)" />
          <path d="M11 8.5 C9.2 6 7.4 7.6 9.6 8.8 Z" fill="#fef08a" />
          <path d="M11 8.5 C12.8 6 14.6 7.6 12.4 8.8 Z" fill="#fef08a" />
          <rect x="5" y="11" width="12" height="10" rx="1.4" fill="#dc2626" />
          <rect x="4" y="8.5" width="14" height="3" rx="0.9" fill="#ef4444" />
          <rect x="10.1" y="8.5" width="1.8" height="12.5" fill="#fde68a" />
          <path d="M23.5 12.5 C22.1 10.6 20.8 11.8 22.4 12.7 Z" fill="#e0f2fe" />
          <path d="M23.5 12.5 C24.9 10.6 26.2 11.8 24.6 12.7 Z" fill="#e0f2fe" />
          <rect x="18.5" y="14.5" width="10" height="6.8" rx="1.2" fill="#0284c7" />
          <rect x="17.8" y="12.5" width="11.4" height="2.4" rx="0.8" fill="#38bdf8" />
          <rect x="22.8" y="12.5" width="1.4" height="8.8" fill="#e0f2fe" />
        </svg>

        {/* Storybook Rudolph Reindeer */}
        <svg width={84} height={88} viewBox="0 0 54 56" fill="none">
          <ellipse cx="29" cy="52.6" rx="16.5" ry="2.6" fill="rgba(148,163,184,0.46)" />
          <path d="M18.5,15 C16.5,10 14,7.5 11.5,5.5 M14.2,8.4 L10,9.2 M16,10.5 L15.8,4.2" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24.5,15 C26.8,9.8 29.8,7.2 33,5.2 M28.8,8.5 L33.5,9.6 M27,10.5 L28,3.8" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24.5,15 C26.8,9.8 29.8,7.2 33,5.2 M28.8,8.5 L33.5,9.6 M27,10.5 L28,3.8" stroke="#fef08a" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M25.5,38 L24.5,49.5 C24.4,50.4 25.2,51 26.2,51 L27.6,51 C28.4,51 29,50.3 29,49.4 L29.2,38 Z" fill="#78350f" />
          <path d="M39.5,38 L40.5,49.5 C40.6,50.4 41.4,51 42.4,51 L43.8,51 C44.6,51 45.2,50.3 45,49.4 L43.4,38 Z" fill="#78350f" />
          <path d="M20.2,37 L19.4,50 C19.3,50.9 20.1,51.6 21.1,51.6 L22.7,51.6 C23.6,51.6 24.2,50.9 24.2,50 L24.6,37 Z" fill="#92400e" />
          <path d="M35.2,37 L36.2,50 C36.3,50.9 37.1,51.6 38.1,51.6 L39.7,51.6 C40.6,51.6 41.2,50.9 41.1,50 L39.8,37 Z" fill="#92400e" />
          <rect x="19.3" y="49.2" width="4.9" height="2.6" rx="1.1" fill="#1e293b" />
          <rect x="24.5" y="48.8" width="4.5" height="2.4" rx="1" fill="#1e293b" />
          <rect x="36.2" y="49.2" width="4.9" height="2.6" rx="1.1" fill="#1e293b" />
          <rect x="40.5" y="48.8" width="4.5" height="2.4" rx="1" fill="#1e293b" />
          <path d="M44.5,30 C48.5,27 51,28.8 49.5,32.5 C48.2,34.8 45.5,34.8 44,33.2 Z" fill="#92400e" />
          <path d="M47,29 C49.6,28 51,29.5 49.6,32.2 C48.6,33.8 46.8,33.6 46,32.5 Z" fill="#fef3c7" />
          <ellipse cx="32.5" cy="34.5" rx="13.5" ry="7.8" fill="#92400e" />
          <ellipse cx="33" cy="32.5" rx="11.2" ry="4.5" fill="#b45309" opacity="0.65" />
          <ellipse cx="32.2" cy="39.5" rx="8.8" ry="3.2" fill="#fde68a" opacity="0.72" />
          <path d="M18.5,21.5 C18.5,19 25.5,19 26.8,22.5 L29,34.5 C26.5,37.8 20.5,37.8 18.8,34 Z" fill="#92400e" />
          <path d="M19.2,29.5 C21,28 24.2,28.5 24.8,31.2 C25.2,33.5 23.2,36.2 21,36.2 C18.8,36.2 18,33 19.2,29.5 Z" fill="#fef3c7" opacity="0.9" />
          <path d="M17.5,26.2 Q23.2,29.5 28.5,25.8 L29.2,29.2 Q23.2,32.8 17,29.5 Z" fill="#dc2626" />
          <path d="M24.2,29.4 L28,28.4 L29.5,35.2 L25.6,35.6 Z" fill="#b91c1c" />
          <circle cx="21.5" cy="31.8" r="2.6" fill="#f59e0b" />
          <circle cx="21.5" cy="31.5" r="2.1" fill="#fde047" />
          <circle cx="20.7" cy="30.7" r="0.65" fill="#fef9c3" />
          <ellipse cx="26.8" cy="16.5" rx="4.2" ry="2.2" transform="rotate(-24 26.8 16.5)" fill="#78350f" />
          <ellipse cx="26.8" cy="16.6" rx="2.6" ry="1.1" transform="rotate(-24 26.8 16.6)" fill="#fca5a5" opacity="0.7" />
          <circle cx="20.5" cy="19.2" r="6.8" fill="#b45309" />
          <ellipse cx="13.8" cy="21.2" rx="5.5" ry="4.1" fill="#d97706" />
          <ellipse cx="13.2" cy="22.4" rx="4.2" ry="2.5" fill="#fef3c7" opacity="0.65" />
          <ellipse cx="19.6" cy="22.4" rx="1.8" ry="1.1" fill="#fb7185" opacity="0.45" />
          <g transform={`translate(18.6 17.8) scale(1 ${rudolphBlink}) translate(-18.6 -17.8)`}>
            <circle cx="18.6" cy="17.8" r="1.75" fill="#0f172a" />
            <circle cx="18" cy="17.2" r="0.6" fill="#ffffff" />
            <circle cx="19.2" cy="18.4" r="0.3" fill="#ffffff" />
          </g>
          <path d="M11.6,23.2 Q13.6,24.6 15.8,23.5" stroke="#78350f" strokeWidth="1" strokeLinecap="round" fill="none" />
          <circle cx="8.6" cy="20" r={5.8 * nosePulse + 1.2} fill="rgba(239,68,68,0.52)" />
          <circle cx="8.6" cy="20" r="3.1" fill="#ef4444" />
          <circle cx="7.7" cy="19" r="1" fill="#fecaca" />
        </svg>
      </div>
    </div>
  );
};

export const NoelSleighFlyby: React.FC<{ readonly startFrame: number }> = ({
  startFrame,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - startFrame;
  const duration = 3.2 * fps;
  if (rel < 0 || rel > duration) return null;

  const progress = rel / duration;
  const x = -140 + progress * 1760;
  const y = 52 + Math.sin(progress * Math.PI * 2.5) * 18;
  const tilt = Math.cos(progress * Math.PI * 2.5) * 6;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        translate: `${x.toFixed(1)}px ${y.toFixed(1)}px`,
        rotate: `${tilt.toFixed(1)}deg`,
        pointerEvents: "none",
        zIndex: 8,
        filter: "drop-shadow(0 0 12px rgba(253, 224, 71, 0.7))",
      }}
    >
      <svg width={132} height={44} viewBox="0 0 66 22" fill="none">
        {/* Sparkling stardust trail */}
        <circle cx="2" cy="13" r="1.4" fill="#fde047" opacity="0.55" />
        <circle cx="7" cy="10" r="1.2" fill="#fef08a" opacity="0.8" />
        <circle cx="12" cy="14" r="1" fill="#ffffff" opacity="0.9" />
        <path d="M16 14 L28 14 C30 14 31 12 31 10 L28 10 L27 12 L18 12 Z" fill="#dc2626" />
        <path d="M15 16 L30 16 C32 16 33 14.5 33 13" stroke="#fbbf24" strokeWidth="1.3" strokeLinecap="round" />
        <circle cx="22" cy="8.5" r="2.3" fill="#dc2626" />
        <circle cx="19.5" cy="7.5" r="1.1" fill="#f8fafc" />
        <line x1="30" y1="11" x2="43" y2="10" stroke="#fbbf24" strokeWidth="0.85" opacity="0.9" />
        <rect x="43" y="9" width="9" height="4.4" rx="1.5" fill="#b45309" />
        <rect x="49.5" y="6.2" width="4.4" height="3.8" rx="1" fill="#b45309" />
        <circle cx="54.6" cy="8" r="1.4" fill="#ef4444" />
        <path d="M50.5 6.2 L49.3 3.3 M52 6.2 L53.2 3.3" stroke="#fde68a" strokeWidth="1.05" strokeLinecap="round" />
      </svg>
    </div>
  );
};
