import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { RadarTokens } from "../data/presets";

const CornerFiligree: React.FC<{
  readonly stroke: string;
  readonly pos: "tl" | "tr" | "bl" | "br";
}> = ({ stroke, pos }) => {
  const posStyle: React.CSSProperties = {
    position: "absolute",
    width: 30,
    height: 30,
    pointerEvents: "none",
    top: pos === "tl" || pos === "tr" ? 8 : undefined,
    bottom: pos === "bl" || pos === "br" ? 8 : undefined,
    left: pos === "tl" || pos === "bl" ? 8 : undefined,
    right: pos === "tr" || pos === "br" ? 8 : undefined,
    scale:
      pos === "tr"
        ? "-1 1"
        : pos === "bl"
          ? "1 -1"
          : pos === "br"
            ? "-1 -1"
            : "1 1",
  };

  return (
    <div style={posStyle}>
      <svg width={30} height={30} viewBox="0 0 34 34" fill="none">
        <path d="M2,32 L2,2 L32,2" stroke={stroke} strokeWidth="1.5" strokeLinecap="square" />
        <path d="M2,14 L10,14 L10,8 L6,8 L6,10" stroke={stroke} strokeWidth="1.2" strokeLinecap="square" />
        <path d="M14,2 L14,10 L20,10 L20,6 L18,6" stroke={stroke} strokeWidth="1.2" strokeLinecap="square" />
        <circle cx="2" cy="2" r="2" fill={stroke} />
      </svg>
    </div>
  );
};

export const RadarCard: React.FC<{
  readonly season: "noel" | "tet";
  readonly radar: RadarTokens;
  readonly borderColor: string;
  readonly accentHex: string;
  readonly presetTitle: string;
  readonly uid: string;
}> = ({ season, radar, borderColor, accentHex, presetTitle, uid }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const isTet = season === "tet";

  // Smooth continuous sweep (1 rotation every 3.6s)
  const sweepDeg = (t * 100) % 360;
  // Counter-rotating Chim Lạc sacred bird ring
  const lacDeg = (-t * 18) % 360;
  // Expanding sonar ping (cycle every 2.4s)
  const pingCycle = (t % 2.4) / 2.4;
  const pingScale = 0.14 + pingCycle * 0.88;
  const pingOpacity = Math.max(0, (1 - pingCycle) * 0.55);

  const cx = 135;
  const cy = 122;
  const R = 86;

  // Data vertices (Commits: 78% left, PRs: 14% bottom, Reviews: 8% top, Issues: 4% right)
  const ptLeft = { x: cx - R * 0.82, y: cy };
  const ptBottom = { x: cx, y: cy + R * 0.42 };
  const ptTop = { x: cx, y: cy - R * 0.34 };
  const ptRight = { x: cx + R * 0.24, y: cy };
  const polyPoints = `${ptLeft.x},${ptLeft.y} ${ptTop.x},${ptTop.y} ${ptRight.x},${ptRight.y} ${ptBottom.x},${ptBottom.y}`;

  const sweepAngleRad = ((isTet ? 76 : 68) * Math.PI) / 180;
  const endX = cx - Math.sin(sweepAngleRad) * R;
  const endY = cy - Math.cos(sweepAngleRad) * R;
  const wedgePath = `M ${cx} ${cy} L ${endX.toFixed(1)} ${endY.toFixed(1)} A ${R} ${R} 0 0 1 ${cx} ${cy - R} Z`;

  const diag = R * 0.7071;

  const sweepGradId = `sweep-${uid}`;
  const polyGradId = `poly-${uid}`;
  const hubGradId = `hub-${uid}`;
  const glowId = `glow-${uid}`;

  return (
    <div
      style={{
        position: "relative",
        flex: "1.35 1 0%",
        height: 292,
        borderRadius: 20,
        background: radar.cardBg,
        border: `1.5px solid ${borderColor}`,
        overflow: "hidden",
        display: "flex",
        alignItems: "center",
        padding: "20px 28px",
        boxShadow:
          "0 20px 52px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* Aurora glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: radar.cardAurora,
          pointerEvents: "none",
        }}
      />

      {isTet && (
        <>
          <CornerFiligree stroke={borderColor} pos="tl" />
          <CornerFiligree stroke={borderColor} pos="tr" />
          <CornerFiligree stroke={borderColor} pos="bl" />
          <CornerFiligree stroke={borderColor} pos="br" />
        </>
      )}

      {/* Left info panel — 100% privacy safe (zero real repo names, @hoanggg only) */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: "0 0 44%",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          paddingRight: 20,
          borderRight: "1px solid rgba(255,255,255,0.09)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div
            style={{
              width: 10,
              height: 10,
              borderRadius: 99,
              background: accentHex,
              boxShadow: `0 0 12px ${accentHex}`,
            }}
          />
          <span
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: radar.bright,
            }}
          >
            {isTet ? "Trống Đồng Radar FX" : "Arctic Compass Radar"}
          </span>
        </div>

        <div
          style={{
            fontSize: 24,
            fontWeight: 800,
            color: "#f8fafc",
            letterSpacing: "-0.02em",
            lineHeight: 1.15,
          }}
        >
          Activity Overview
        </div>

        <div
          style={{
            fontSize: 14,
            color: "rgba(226, 232, 240, 0.72)",
            lineHeight: 1.45,
          }}
        >
          Synced live with{" "}
          <span style={{ color: accentHex, fontWeight: 700 }}>{presetTitle}</span>{" "}
          for <span style={{ color: "#f8fafc", fontWeight: 600 }}>@hoanggg</span>
        </div>

        {/* Clean visual metric pills */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 4 }}>
          {[
            { label: "Commits", pct: "78%", w: "78%" },
            { label: "Pull requests", pct: "14%", w: "34%" },
            { label: "Code review", pct: "8%", w: "22%" },
          ].map((row) => (
            <div key={row.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12.5,
                  color: "rgba(241, 245, 249, 0.85)",
                  fontWeight: 600,
                }}
              >
                <span>{row.label}</span>
                <span style={{ color: radar.bright }}>{row.pct}</span>
              </div>
              <div
                style={{
                  height: 5,
                  borderRadius: 99,
                  background: "rgba(255,255,255,0.08)",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: row.w,
                    height: "100%",
                    borderRadius: 99,
                    background: `linear-gradient(90deg, ${radar.primary}, ${radar.bright})`,
                    boxShadow: `0 0 10px ${radar.primary}`,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right animated SVG Radar */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          flex: 1,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg width={320} height={248} viewBox="0 0 270 244" overflow="visible">
          <defs>
            <filter id={glowId} x="-45%" y="-45%" width="190%" height="190%">
              <feGaussianBlur stdDeviation="2.6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id={sweepGradId} x1="0%" y1="0%" x2="100%" y2="100%">
              {isTet ? (
                <>
                  <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.62" />
                  <stop offset="36%" stopColor={radar.bright} stopOpacity="0.38" />
                  <stop offset="72%" stopColor={radar.accent} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={radar.primary} stopOpacity="0" />
                </>
              ) : (
                <>
                  <stop offset="0%" stopColor={radar.bright} stopOpacity="0.46" />
                  <stop offset="48%" stopColor={radar.primary} stopOpacity="0.2" />
                  <stop offset="100%" stopColor={radar.primary} stopOpacity="0" />
                </>
              )}
            </linearGradient>
            <radialGradient id={polyGradId} cx="50%" cy="50%" r="68%">
              <stop offset="0%" stopColor={radar.bright} stopOpacity="0.52" />
              <stop offset="100%" stopColor={radar.primary} stopOpacity="0.24" />
            </radialGradient>
            <radialGradient id={hubGradId} cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor={radar.primary} stopOpacity="0.24" />
              <stop offset="100%" stopColor={radar.primary} stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Ambient center glow disc */}
          <circle cx={cx} cy={cy} r={R * 0.94} fill={`url(#${hubGradId})`} />

          {/* Concentric polar rings */}
          <circle cx={cx} cy={cy} r={R * 0.34} fill="none" stroke={radar.ring} strokeWidth="1" strokeDasharray="2 3.5" />
          <circle cx={cx} cy={cy} r={R * 0.67} fill="none" stroke={radar.ring} strokeWidth="1" strokeDasharray="3 4" />
          <circle cx={cx} cy={cy} r={R} fill="none" stroke={radar.ring} strokeWidth="1.2" />

          {/* Diagonal crosshairs */}
          <line
            x1={cx - diag}
            y1={cy - diag}
            x2={cx + diag}
            y2={cy + diag}
            stroke={radar.ring}
            strokeWidth="0.9"
            strokeDasharray="2 5"
            opacity="0.65"
          />
          <line
            x1={cx + diag}
            y1={cy - diag}
            x2={cx - diag}
            y2={cy + diag}
            stroke={radar.ring}
            strokeWidth="0.9"
            strokeDasharray="2 5"
            opacity="0.65"
          />

          {/* Main cardinal axes */}
          <line x1={cx - R} y1={cy} x2={cx + R} y2={cy} stroke={radar.axis} strokeWidth="1.5" />
          <line x1={cx} y1={cy - R} x2={cx} y2={cy + R} stroke={radar.axis} strokeWidth="1.5" />

          {isTet ? (
            <>
              {/* Ngọc Lũ 36-tooth sawtooth rim + tangent circles */}
              <circle cx={cx} cy={cy} r={R - 5.5} fill="none" stroke={radar.ring} strokeWidth="1" />
              {Array.from({ length: 36 }).map((_, i) => {
                const a1 = (i * 10 * Math.PI) / 180;
                const aMid = ((i * 10 + 5) * Math.PI) / 180;
                const a2 = ((i * 10 + 10) * Math.PI) / 180;
                const pts = `${(cx + Math.cos(a1) * (R - 5.5)).toFixed(1)},${(cy + Math.sin(a1) * (R - 5.5)).toFixed(1)} ${(cx + Math.cos(aMid) * (R + 2)).toFixed(1)},${(cy + Math.sin(aMid) * (R + 2)).toFixed(1)} ${(cx + Math.cos(a2) * (R - 5.5)).toFixed(1)},${(cy + Math.sin(a2) * (R - 5.5)).toFixed(1)}`;
                return (
                  <polyline
                    key={i}
                    points={pts}
                    fill="none"
                    stroke={radar.ring}
                    strokeWidth="1"
                  />
                );
              })}

              {/* 12 Đông Sơn tangent circle motifs */}
              {Array.from({ length: 12 }).map((_, i) => {
                if (i % 3 === 0) return null;
                const a = (i * 30 * Math.PI) / 180;
                const ox = cx + Math.cos(a) * (R - 11);
                const oy = cy + Math.sin(a) * (R - 11);
                return (
                  <g key={i}>
                    <circle cx={ox} cy={oy} r={2.6} fill="none" stroke={radar.ring} strokeWidth="0.9" />
                    <circle cx={ox} cy={oy} r={0.9} fill={radar.bright} opacity="0.8" />
                  </g>
                );
              })}

              <circle cx={cx} cy={cy} r={R + 2.4} fill="none" stroke={radar.axis} strokeWidth="1.25" opacity="0.82" />

              {/* Counter-rotating ring of 8 Chim Lạc sacred birds */}
              <g transform={`rotate(${lacDeg.toFixed(2)} ${cx} ${cy})`}>
                {Array.from({ length: 8 }).map((_, i) => {
                  const deg = i * 45 + 22.5;
                  const rad = (deg * Math.PI) / 180;
                  const bx = cx + Math.cos(rad) * (R * 0.67);
                  const by = cy + Math.sin(rad) * (R * 0.67);
                  return (
                    <g
                      key={i}
                      transform={`translate(${bx.toFixed(1)} ${by.toFixed(1)}) rotate(${(deg + 90).toFixed(1)})`}
                    >
                      <path
                        d="M -6.5,0 L -2,-1.3 L 1,-4.5 L 2.3,-1.2 L 7,0 L 2.3,1.2 L 0.5,3.5 L -1.6,1.2 Z"
                        fill={radar.bright}
                        opacity="0.58"
                      />
                    </g>
                  );
                })}
              </g>
            </>
          ) : (
            <>
              {/* Arctic Compass 15-degree tick marks */}
              {Array.from({ length: 24 }).map((_, i) => {
                const deg = i * 15;
                if (deg % 90 === 0) return null;
                const rad = (deg * Math.PI) / 180;
                const isMajor = deg % 45 === 0;
                const innerR = R - (isMajor ? 6 : 3);
                return (
                  <line
                    key={deg}
                    x1={cx + Math.cos(rad) * innerR}
                    y1={cy + Math.sin(rad) * innerR}
                    x2={cx + Math.cos(rad) * R}
                    y2={cy + Math.sin(rad) * R}
                    stroke={isMajor ? radar.axis : radar.ring}
                    strokeWidth={isMajor ? 1.3 : 0.9}
                    strokeLinecap="round"
                  />
                );
              })}
            </>
          )}

          {/* Expanding Sonar Ping */}
          <circle
            cx={cx}
            cy={cy}
            r={R * 0.96 * pingScale}
            fill="none"
            stroke={radar.bright}
            strokeWidth="1.4"
            opacity={pingOpacity}
          />

          {/* Sweeping Comet Beam */}
          <g transform={`rotate(${sweepDeg.toFixed(2)} ${cx} ${cy})`}>
            <path d={wedgePath} fill={`url(#${sweepGradId})`} />
            <line
              x1={cx}
              y1={cy}
              x2={cx}
              y2={cy - R}
              stroke={isTet ? "#fef08a" : radar.bright}
              strokeWidth={isTet ? 2 : 1.6}
              strokeLinecap="round"
              filter={`url(#${glowId})`}
            />
            <circle
              cx={cx}
              cy={cy - R}
              r={isTet ? 3.2 : 2.5}
              fill="#ffffff"
              filter={`url(#${glowId})`}
            />
            {isTet &&
              [
                [0.14, 0.86, 1.6],
                [0.28, 0.72, 1.3],
                [0.42, 0.56, 1.4],
                [0.58, 0.84, 1.1],
              ].map(([angFrac, rFrac, sr], idx) => {
                const wa = sweepAngleRad * angFrac;
                const wx = cx - Math.sin(wa) * (R * rFrac);
                const wy = cy - Math.cos(wa) * (R * rFrac);
                return (
                  <circle
                    key={idx}
                    cx={wx}
                    cy={wy}
                    r={sr}
                    fill="#fef08a"
                    opacity={0.85 - idx * 0.14}
                  />
                );
              })}
          </g>

          {/* Activity data polygon */}
          <polygon
            points={polyPoints}
            fill={`url(#${polyGradId})`}
            stroke={radar.bright}
            strokeWidth="1.6"
            filter={`url(#${glowId})`}
          />

          {/* Center hub: 12-Ray Đông Sơn Sun Star (Tet) or Arctic Star (Noel) */}
          {isTet ? (
            <g filter={`url(#${glowId})`}>
              {Array.from({ length: 12 }).map((_, i) => {
                const a = (i * 30 * Math.PI) / 180;
                const aL = ((i * 30 - 11) * Math.PI) / 180;
                const aR = ((i * 30 + 11) * Math.PI) / 180;
                const pts = `${(cx + Math.cos(aL) * 4.5).toFixed(1)},${(cy + Math.sin(aL) * 4.5).toFixed(1)} ${(cx + Math.cos(a) * 14.5).toFixed(1)},${(cy + Math.sin(a) * 14.5).toFixed(1)} ${(cx + Math.cos(aR) * 4.5).toFixed(1)},${(cy + Math.sin(aR) * 4.5).toFixed(1)}`;
                return (
                  <polygon
                    key={i}
                    points={pts}
                    fill={i % 2 === 0 ? "#fef08a" : "#f59e0b"}
                    opacity="0.92"
                  />
                );
              })}
              <circle cx={cx} cy={cy} r={5.4} fill="#dc2626" stroke="#fef08a" strokeWidth="1.2" />
              <circle cx={cx} cy={cy} r={2.2} fill="#ffffff" />
            </g>
          ) : (
            <g filter={`url(#${glowId})`}>
              <circle cx={cx} cy={cy} r={5} fill={radar.primary} opacity="0.4" />
              <circle cx={cx} cy={cy} r={2.8} fill="#ffffff" />
            </g>
          )}

          {/* Glowing Vertex Nodes */}
          {[ptLeft, ptTop, ptRight, ptBottom].map((pt, idx) => {
            const pulse = 1 + 0.16 * Math.sin(t * 4.5 + idx * 1.4);
            return (
              <g key={idx} filter={`url(#${glowId})`}>
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={7.5 * pulse}
                  fill={isTet ? radar.accent : radar.primary}
                  opacity="0.34"
                />
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={4.2}
                  fill={isTet ? "#fde047" : radar.bright}
                  stroke="#ffffff"
                  strokeWidth="1"
                />
                <circle cx={pt.x} cy={pt.y} r={1.6} fill="#ffffff" />
              </g>
            );
          })}

          {/* Crisp Axis Labels */}
          <text x={cx} y={cy - R - 13} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="600">
            Code review
          </text>
          <text x={cx} y={cy + R + 21} textAnchor="middle" fill="#e2e8f0" fontSize="11.5" fontWeight="600">
            Pull requests
          </text>
          <text x={cx - R - 14} y={cy - 3} textAnchor="end" fill={radar.bright} fontSize="13" fontWeight="800">
            78%
          </text>
          <text x={cx - R - 14} y={cy + 13} textAnchor="end" fill="#cbd5e1" fontSize="11" fontWeight="600">
            Commits
          </text>
          <text x={cx + R + 14} y={cy + 4} textAnchor="start" fill="#cbd5e1" fontSize="11.5" fontWeight="600">
            Issues
          </text>
        </svg>
      </div>
    </div>
  );
};
