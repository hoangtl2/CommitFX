import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../../data/gridData";

type BlossomSpec = {
  readonly x0: number;
  readonly y0: number;
  readonly speed: number;
  readonly r: number;
  readonly color: string;
  readonly kind: "flower" | "petal";
  readonly phase: number;
  readonly rotSpeed: number;
  readonly alpha: number;
};

type UpwardItem = {
  readonly x0: number;
  readonly y0: number;
  readonly speed: number;
  readonly size: number;
  readonly kind: "lantern" | "lixi";
  readonly phase: number;
  readonly tilt: number;
  readonly alpha: number;
};

type FireworkBurstSpec = {
  readonly x: number;
  readonly y: number;
  readonly startSec: number;
  readonly colorA: string;
  readonly colorB: string;
  readonly seed: number;
};

/**
 * Deterministic Tết Atmosphere Layer:
 * - Dense 4x Falling 5-Petal Blossoms & Tumbling Petals
 * - Upward-Drifting Sky Lanterns (Thiên Đăng) & Glowing Mini Lì Xì Envelopes
 * - Firecracker Red Confetti (Xác Pháo) erupting on the left
 * - Giao Thừa Fireworks blooming in the sky
 * - Warm rising tea steam
 */
export const TetAtmosphereLayer: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly blossomCount: number;
  readonly upwardCount: number;
  readonly petalColors: readonly string[];
  readonly burstColors: readonly string[];
  readonly seed: number;
  readonly includeFireworks?: boolean;
  readonly includeConfetti?: boolean;
  readonly includeTeaSteam?: boolean;
}> = ({
  width,
  height,
  blossomCount,
  upwardCount,
  petalColors,
  burstColors,
  seed,
  includeFireworks = false,
  includeConfetti = false,
  includeTeaSteam = false,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const { blossoms, upwardItems, fireworks, confetti } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const bl: BlossomSpec[] = [];
    for (let i = 0; i < blossomCount; i++) {
      bl.push({
        x0: rand() * width,
        y0: rand() * height,
        speed: 32 + rand() * 44,
        r: 4.2 + rand() * 4.4,
        color: petalColors[i % petalColors.length],
        kind: rand() < 0.48 ? "flower" : "petal",
        phase: rand() * Math.PI * 2,
        rotSpeed: (rand() - 0.5) * 140,
        alpha: 0.45 + rand() * 0.5,
      });
    }

    const up: UpwardItem[] = [];
    for (let i = 0; i < upwardCount; i++) {
      up.push({
        x0: 40 + rand() * (width - 80),
        y0: rand() * height,
        speed: 22 + rand() * 24,
        size: 7.5 + rand() * 5,
        kind: i % 2 === 0 ? "lantern" : "lixi",
        phase: rand() * Math.PI * 2,
        tilt: (rand() - 0.5) * 16,
        alpha: 0.58 + rand() * 0.36,
      });
    }

    const fws: FireworkBurstSpec[] = includeFireworks
      ? [
          {
            x: width * 0.24,
            y: height * 0.24,
            startSec: 0.55,
            colorA: burstColors[0],
            colorB: burstColors[1],
            seed: seed + 11,
          },
          {
            x: width * 0.76,
            y: height * 0.22,
            startSec: 1.45,
            colorA: burstColors[2],
            colorB: burstColors[0],
            seed: seed + 22,
          },
          {
            x: width * 0.52,
            y: height * 0.19,
            startSec: 2.65,
            colorA: burstColors[0],
            colorB: burstColors[4],
            seed: seed + 33,
          },
          {
            x: width * 0.84,
            y: height * 0.26,
            startSec: 3.5,
            colorA: burstColors[1],
            colorB: "#ffffff",
            seed: seed + 44,
          },
        ]
      : [];

    const conf: {
      readonly vx: number;
      readonly vy: number;
      readonly startSec: number;
      readonly rotSpeed: number;
      readonly color: string;
      readonly w: number;
      readonly h: number;
    }[] = [];
    if (includeConfetti) {
      const cRand = createSeededRandom(seed + 999);
      for (let i = 0; i < 42; i++) {
        const ang = -Math.PI * 0.65 + cRand() * Math.PI * 1.1;
        const spd = 45 + cRand() * 115;
        conf.push({
          vx: Math.cos(ang) * spd + 24,
          vy: Math.sin(ang) * spd - 35,
          startSec: 0.72 + Math.floor(i / 6) * 0.19,
          rotSpeed: (cRand() - 0.5) * 340,
          color: i % 5 === 0 ? "#fde047" : i % 2 === 0 ? "#ef4444" : "#dc2626",
          w: 4.5 + cRand() * 3.5,
          h: 2.5 + cRand() * 2,
        });
      }
    }

    return { blossoms: bl, upwardItems: up, fireworks: fws, confetti: conf };
  }, [
    width,
    height,
    blossomCount,
    upwardCount,
    petalColors,
    burstColors,
    seed,
    includeFireworks,
    includeConfetti,
  ]);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 7,
      }}
    >
      {/* Upward-Drifting Sky Lanterns (Thiên Đăng) & Floating Mini Lì Xì */}
      {upwardItems.map((item, idx) => {
        const rawY = item.y0 - t * item.speed;
        const y = ((rawY % (height + 40)) + (height + 40)) % (height + 40) - 20;
        const x = item.x0 + Math.sin(t * 1.5 + item.phase) * 18;
        const edgeFade =
          y < 42 ? Math.max(0, y / 42) : y > height - 38 ? Math.max(0, (height - y) / 38) : 1;
        const alpha = item.alpha * edgeFade;

        if (item.kind === "lantern") {
          const s = item.size;
          return (
            <g key={`up-${idx}`} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} opacity={alpha}>
              <circle cx={0} cy={0} r={s * 2.2} fill="#fb923c" opacity="0.22" />
              <polygon
                points={`${-s * 0.65},${-s * 0.75} ${s * 0.65},${-s * 0.75} ${s * 0.42},${s * 0.75} ${-s * 0.42},${s * 0.75}`}
                fill="#f97316"
              />
              <circle cx={0} cy={s * 0.25} r={s * 0.36} fill="#fef08a" />
            </g>
          );
        }

        const w = item.size * 1.15;
        const h = item.size * 1.48;
        const rot = item.tilt + Math.sin(t * 2.2 + item.phase) * 8;
        return (
          <g
            key={`up-${idx}`}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            opacity={alpha}
          >
            <circle cx={0} cy={0} r={item.size * 1.5} fill="#fde047" opacity="0.16" />
            <rect
              x={-w / 2}
              y={-h / 2}
              width={w}
              height={h}
              rx={1.5}
              fill="#ef4444"
              stroke="#fde047"
              strokeWidth="0.9"
            />
            <path
              d={`M ${-w / 2} ${-h * 0.24} Q 0 ${h * 0.04} ${w / 2} ${-h * 0.24}`}
              fill="none"
              stroke="#fde047"
              strokeWidth="0.85"
            />
            <circle cx={0} cy={-h * 0.03} r={item.size * 0.24} fill="#fef08a" />
          </g>
        );
      })}

      {/* Giao Thừa Fireworks */}
      {fireworks.map((fw, fIdx) => {
        const dt = t - fw.startSec;
        if (dt < 0 || dt > 1.45) return null;
        const progress = dt / 1.45;
        const fade = Math.max(0, 1 - Math.pow(progress, 1.5));
        const count = 24;
        return (
          <g key={`fw-${fIdx}`}>
            {/* Initial flash */}
            {dt < 0.22 && (
              <circle
                cx={fw.x}
                cy={fw.y}
                r={12 + dt * 110}
                fill="#fef08a"
                opacity={(1 - dt / 0.22) * 0.48}
              />
            )}
            {Array.from({ length: count }).map((_, i) => {
              const ang = (Math.PI * 2 * i) / count + (i % 2) * 0.08;
              const ring = i % 2 === 0 ? 1 : 0.62;
              const dist = Math.pow(progress, 0.58) * 108 * ring;
              const grav = progress * progress * 34;
              const px = fw.x + Math.cos(ang) * dist;
              const py = fw.y + Math.sin(ang) * dist + grav;
              const prevDist = Math.max(0, dist - 14 * ring);
              const prevX = fw.x + Math.cos(ang) * prevDist;
              const prevY = fw.y + Math.sin(ang) * prevDist + grav * 0.85;
              const col = i % 3 === 0 ? "#ffffff" : i % 2 === 0 ? fw.colorA : fw.colorB;
              return (
                <g key={i} opacity={fade}>
                  <line
                    x1={prevX}
                    y1={prevY}
                    x2={px}
                    y2={py}
                    stroke={col}
                    strokeWidth={i % 2 === 0 ? 2.1 : 1.5}
                    strokeLinecap="round"
                  />
                  <circle cx={px} cy={py} r={i % 2 === 0 ? 2.4 : 1.7} fill={col} />
                </g>
              );
            })}
          </g>
        );
      })}

      {/* Firecracker Red Confetti (Xác Pháo) on top-left */}
      {confetti.map((c, idx) => {
        const dt = t - c.startSec;
        if (dt < 0 || dt > 1.8) return null;
        const x = 48 + c.vx * dt;
        const y = 132 + c.vy * dt + 0.5 * 145 * dt * dt;
        const alpha = Math.max(0, 1 - dt / 1.8);
        const rot = (dt * c.rotSpeed).toFixed(1);
        return (
          <rect
            key={`conf-${idx}`}
            x={-c.w / 2}
            y={-c.h / 2}
            width={c.w}
            height={c.h}
            rx={0.8}
            fill={c.color}
            opacity={alpha}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot})`}
          />
        );
      })}

      {/* Warm Tea Steam rising from Trà Xuân teapot */}
      {includeTeaSteam &&
        Array.from({ length: 6 }).map((_, idx) => {
          const cyc = ((t * 0.55 + idx * 0.166) % 1 + 1) % 1;
          const sx = 1356 + Math.sin(cyc * Math.PI * 2 + idx) * 6;
          const sy = 408 - cyc * 48;
          return (
            <circle
              key={`steam-${idx}`}
              cx={sx}
              cy={sy}
              r={3 + cyc * 6}
              fill="#fef3c7"
              opacity={Math.sin(cyc * Math.PI) * 0.3}
            />
          );
        })}

      {/* Dense 4x Falling 5-Petal Blossoms & Tumbling Petals */}
      {blossoms.map((b, idx) => {
        const y = ((b.y0 + t * b.speed) % (height + 28)) - 14;
        const x =
          (((b.x0 + t * 22 + Math.sin(t * 2.1 + b.phase) * 26) % (width + 28)) +
            (width + 28)) %
            (width + 28) -
          14;
        const rot = (t * b.rotSpeed + idx * 33) % 360;
        const bottomFade = y > height - 38 ? Math.max(0, (height - y) / 38) : 1;
        const alpha = b.alpha * bottomFade;

        if (b.kind === "petal") {
          const sy = 0.48 + 0.52 * Math.abs(Math.cos(t * 3.4 + b.phase));
          return (
            <ellipse
              key={`bl-${idx}`}
              cx={0}
              cy={0}
              rx={b.r * 1.2}
              ry={b.r * 0.68 * sy}
              fill={b.color}
              opacity={alpha}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            />
          );
        }

        return (
          <g
            key={`bl-${idx}`}
            transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            opacity={alpha}
          >
            {[0, 1, 2, 3, 4].map((k) => {
              const a = (k * Math.PI * 2) / 5;
              return (
                <circle
                  key={k}
                  cx={Math.cos(a) * b.r * 0.55}
                  cy={Math.sin(a) * b.r * 0.55}
                  r={b.r * 0.46}
                  fill={b.color}
                />
              );
            })}
            <circle cx={0} cy={0} r={b.r * 0.28} fill="#dc2626" />
          </g>
        );
      })}
    </svg>
  );
};

/**
 * Fierce Muscular 26-Segment Golden Imperial Dragon (Rồng Vàng) chasing Hỏa Châu!
 * Rendered in pure deterministic vector SVG from CommitFX v0.6.0's exact muscular
 * dragon geometry (zero fish-bead seams, roaring fanged jaw, 4-talon claws,
 * twin antler horns, blazing crimson-gold mane & dorsal spikes).
 */
export const TetGoldenDragonFlyby: React.FC<{
  readonly startFrame: number;
  readonly width: number;
  readonly baseY: number;
  readonly uid: string;
}> = ({ startFrame, width, baseY, uid }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rel = frame - startFrame;
  const duration = 3.55 * fps;
  if (rel < 0 || rel > duration) return null;

  const progress = rel / duration;
  const headX = -140 + progress * (width + 580);
  const phase = (rel / fps) * 8.6;

  // Build smooth 26-point muscular undulating spine (scaled 1.38x for 1080p cinema glory!)
  const N = 26;
  const spacing = 11.4;
  const pts: {
    x: number;
    y: number;
    r: number;
    angle: number;
    nx: number;
    ny: number;
  }[] = [];

  for (let i = 0; i <= N; i++) {
    const px = headX - i * spacing;
    const py =
      baseY +
      Math.sin(phase - i * 0.34) * 30 +
      Math.sin(phase * 0.6 - i * 0.18) * 7;
    const frac = i / N;
    const radius =
      i === 0
        ? 14.2
        : Math.max(2.9, (1 - Math.pow(frac, 1.35)) * 16.6 + Math.sin(frac * Math.PI) * 3.0);
    pts.push({ x: px, y: py, r: radius, angle: 0, nx: 0, ny: 1 });
  }

  for (let i = 0; i <= N; i++) {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(N, i + 1)];
    const dx = prev.x - next.x;
    const dy = prev.y - next.y;
    const len = Math.hypot(dx, dy) || 1;
    pts[i].angle = Math.atan2(dy, dx);
    pts[i].nx = -dy / len;
    pts[i].ny = dx / len;
  }

  // Continuous tapered body polygon & belly polygon
  const upperPath = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(p.x - p.nx * p.r).toFixed(1)} ${(p.y - p.ny * p.r).toFixed(1)}`)
    .join(" ");
  const lowerPath = [...pts]
    .reverse()
    .map((p) => `L ${(p.x + p.nx * p.r).toFixed(1)} ${(p.y + p.ny * p.r).toFixed(1)}`)
    .join(" ");
  const bodyPolygon = `${upperPath} ${lowerPath} Z`;

  const bellyTop = pts
    .map((p, i) => `${i === 0 ? "M" : "L"} ${(p.x + p.nx * p.r * 0.52).toFixed(1)} ${(p.y + p.ny * p.r * 0.52).toFixed(1)}`)
    .join(" ");
  const bellyBot = [...pts]
    .reverse()
    .map((p) => `L ${(p.x + p.nx * p.r * 0.94).toFixed(1)} ${(p.y + p.ny * p.r * 0.94).toFixed(1)}`)
    .join(" ");
  const bellyPolygon = `${bellyTop} ${bellyBot} Z`;

  const pearlX = pts[0].x + 58;
  const pearlY = baseY + Math.sin(phase + 0.85) * 26;

  const head = pts[0];
  const tail = pts[N];
  const frontIdx = Math.floor(N * 0.22);
  const rearIdx = Math.floor(N * 0.6);

  const headDeg = (head.angle * 180) / Math.PI;
  const tailDeg = (tail.angle * 180) / Math.PI;
  const wave = Math.sin(phase * 1.6) * 2.6;
  const w1 = Math.sin(phase * 1.4) * 5;
  const w2 = Math.cos(phase * 1.4) * 5;
  const tWave = Math.sin(phase * 1.5) * 3.5;

  const bodyGradId = `dragon-body-${uid}`;
  const headGradId = `dragon-head-${uid}`;
  const pearlGradId = `dragon-pearl-${uid}`;
  const dragonGlowId = `dragon-glow-${uid}`;

  const renderClaw = (idx: number, reachForward: boolean) => {
    const p = pts[idx];
    const deg = (p.angle * 180) / Math.PI;
    const dir = reachForward ? 1 : -1;
    const talons = [
      [dir * 18, 10],
      [dir * 19.5, 14.2],
      [dir * 17.5, 18.2],
      [dir * 12, 19.2],
    ];
    return (
      <g
        transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${deg.toFixed(1)}) scale(1.36)`}
      >
        <path
          d={`M 0 3 L ${-dir * 9} 10 L ${-dir * 3} 12 L ${-dir * 7} 17 L ${dir * 2} 11 Z`}
          fill="#dc2626"
        />
        <path
          d={`M 0 2 L ${dir * 5} 11 L ${dir * 13} 14`}
          fill="none"
          stroke="#b45309"
          strokeWidth="5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d={`M 0 2 L ${dir * 5} 11 L ${dir * 13} 14`}
          fill="none"
          stroke="#fbbf24"
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {talons.map(([tx, ty], tIdx) => (
          <path
            key={tIdx}
            d={`M ${dir * 13} 14 Q ${dir * 16.5} ${(14 + ty) / 2} ${tx} ${ty}`}
            fill="none"
            stroke="#fef9c3"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        ))}
      </g>
    );
  };

  return (
    <svg
      width={width}
      height={468}
      viewBox={`0 0 ${width} 468`}
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 9,
      }}
    >
      <defs>
        <filter id={dragonGlowId} x="-30%" y="-30%" width="160%" height="160%">
          <feDropShadow dx="0" dy="0" stdDeviation="6" floodColor="#f59e0b" floodOpacity="0.65" />
        </filter>
        <linearGradient id={bodyGradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#d97706" />
          <stop offset="32%" stopColor="#f59e0b" />
          <stop offset="72%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#fef08a" />
        </linearGradient>
        <linearGradient id={headGradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef08a" />
          <stop offset="50%" stopColor="#fbbf24" />
          <stop offset="100%" stopColor="#d97706" />
        </linearGradient>
        <radialGradient id={pearlGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
          <stop offset="28%" stopColor="#fef08a" stopOpacity="0.92" />
          <stop offset="62%" stopColor="#ef4444" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* 1. Blazing Flaming Pearl (Hỏa Châu) */}
      <g>
        <circle cx={pearlX} cy={pearlY} r={30} fill={`url(#${pearlGradId})`} />
        <circle
          cx={pearlX}
          cy={pearlY}
          r={12}
          fill="none"
          stroke="#fde047"
          strokeWidth="1.9"
          strokeDasharray="24 14"
          transform={`rotate(${((phase * 85) % 360).toFixed(1)} ${pearlX} ${pearlY})`}
        />
        <circle cx={pearlX} cy={pearlY} r={6.4} fill="#ffffff" />
      </g>

      {/* 2. Flared Crimson-Gold Phoenix-Flame Tail Plume */}
      <g transform={`translate(${tail.x.toFixed(1)} ${tail.y.toFixed(1)}) rotate(${tailDeg.toFixed(1)}) scale(1.38)`}>
        <path
          d={`M 2 0 Q -12 ${-13 + tWave} -24 ${-8 + tWave} Q -14 -2 -26 ${2 - tWave * 0.5} Q -13 5 -20 ${11 + tWave * 0.6} Z`}
          fill="#dc2626"
        />
        <path
          d={`M 2 0 Q -9 ${-7 + tWave} -17 ${-4 + tWave} Q -10 0 -18 ${2 - tWave * 0.4} Q -9 3 -14 ${7 + tWave * 0.5} Z`}
          fill="#fde047"
        />
      </g>

      {/* 3. Blazing Crimson-Gold Dorsal Flame Ridge */}
      {pts.slice(1, N).map((p, idx) => {
        const i = idx + 1;
        const spineH = (1 - i / N) * 11.5 + 4.4;
        const bx = p.x - p.nx * (p.r * 0.85);
        const by = p.y - p.ny * (p.r * 0.85);
        const tipX = bx - p.nx * spineH - Math.cos(p.angle) * 8;
        const tipY = by - p.ny * spineH - Math.sin(p.angle) * 8;
        const nextP = pts[i + 1];
        const b2x = nextP.x - nextP.nx * (nextP.r * 0.8);
        const b2y = nextP.y - nextP.ny * (nextP.r * 0.8);
        return (
          <polygon
            key={`sp-${i}`}
            points={`${bx.toFixed(1)},${by.toFixed(1)} ${tipX.toFixed(1)},${tipY.toFixed(1)} ${b2x.toFixed(1)},${b2y.toFixed(1)}`}
            fill="#dc2626"
            stroke="#fde047"
            strokeWidth="0.9"
          />
        );
      })}

      {/* 4. Rear Muscular 4-Talon Claw */}
      {renderClaw(rearIdx, false)}

      {/* 5. Continuous Sculpted Muscular Tapered Golden Body Ribbon */}
      <g filter={`url(#${dragonGlowId})`}>
        <path d={bodyPolygon} fill={`url(#${bodyGradId})`} stroke="#92400e" strokeWidth="1.5" />
        <path d={bellyPolygon} fill="#fef3c7" />
        {pts.slice(1, N - 1).map((p, idx) => {
          const ribX1 = p.x - p.nx * (p.r * 0.6);
          const ribY1 = p.y - p.ny * (p.r * 0.6);
          const ribX2 = p.x + p.nx * (p.r * 0.88);
          const ribY2 = p.y + p.ny * (p.r * 0.88);
          return (
            <line
              key={`rib-${idx}`}
              x1={ribX1}
              y1={ribY1}
              x2={ribX2}
              y2={ribY2}
              stroke="rgba(146, 64, 14, 0.5)"
              strokeWidth="1.2"
            />
          );
        })}
      </g>

      {/* 6. Front Muscular 4-Talon Claw Reaching Toward Pearl */}
      {renderClaw(frontIdx, true)}

      {/* 7. Sculpted Fierce Roaring Dragon Head */}
      <g
        transform={`translate(${head.x.toFixed(1)} ${head.y.toFixed(1)}) rotate(${headDeg.toFixed(1)}) scale(1.42)`}
      >
        {/* Blazing crimson & gold flame mane */}
        <path
          d={`M -4 -8 Q -18 ${-18 + wave} -28 ${-12 + wave} Q -17 -9 -25 ${-4 - wave * 0.6} Q -16 -2 -26 ${4 + wave * 0.7} Q -16 6 -22 ${12 - wave * 0.5} L -4 7 Z`}
          fill="#dc2626"
        />
        <path
          d={`M -3 -6 Q -14 ${-14 + wave} -22 ${-9 + wave} Q -13 -5 -19 ${1 - wave * 0.5} Q -12 5 -17 ${9 - wave * 0.4} L -3 5 Z`}
          fill="#f59e0b"
        />
        {/* Twin branched antler horns */}
        <path
          d="M -2 -6 Q -12 -17 -25 -21 M -11 -13 L -14 -22 M -18 -18 L -22 -25"
          fill="none"
          stroke="#b45309"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M -2 -6 Q -12 -17 -25 -21 M -11 -13 L -14 -22 M -18 -18 L -22 -25"
          fill="none"
          stroke="#fef3c7"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        {/* Glowing fiery throat */}
        <path d="M 4 -1 L 22 2 L 18 10 L 2 7 Z" fill="#991b1b" />
        <path d="M 6 1 L 17 4 L 6 6 Z" fill="#f97316" />
        {/* Hinged lower jaw + sharp lower fangs */}
        <path
          d="M -2 4 L 19 9.5 Q 22 11.5 16 12.8 L -3 9 Z"
          fill="#f59e0b"
          stroke="#92400e"
          strokeWidth="1"
        />
        <path d="M 15 8.8 L 17 5.2 L 18.6 9.3 Z M 10 7.6 L 11.4 5.1 L 12.8 8.1 Z" fill="#ffffff" />
        {/* Sculpted armored upper cranium & snout */}
        <path
          d="M -6 -6 Q 1 -12 9 -8.5 L 22 -5.5 Q 26.5 -4 25 -0.5 L 21 1.8 L 4 1.2 L -6 4 Z"
          fill={`url(#${headGradId})`}
          stroke="#92400e"
          strokeWidth="1.1"
        />
        {/* Upper razor fangs */}
        <path d="M 17.5 1.4 L 19.5 5.5 L 21 1.5 Z M 12.2 1.2 L 13.6 4.1 L 15 1.2 Z" fill="#ffffff" />
        {/* Flared nostril */}
        <ellipse cx="21.5" cy="-3.2" rx="1.8" ry="1.1" transform="rotate(-14 21.5 -3.2)" fill="#7f1d1d" />
        {/* Fierce brow ridge & glowing dragon eye */}
        <path d="M 1 -8.5 L 11 -7.2 L 9 -4.5 L 1.5 -5.5 Z" fill="#dc2626" />
        <ellipse cx="6.5" cy="-4.5" rx="3.3" ry="2.2" transform="rotate(-9 6.5 -4.5)" fill="#fef9c3" />
        <ellipse cx="7.1" cy="-4.5" rx="0.85" ry="1.85" fill="#991b1b" />
        {/* Flowing S-curved golden whiskers */}
        <path
          d={`M 21 -2 C 31 ${-9 + w1} 20 ${-18 - w1} 6 ${-21 + w2} M 20 0.5 C 30 ${6 + w2} 18 ${16 - w2} 4 ${18 + w1}`}
          fill="none"
          stroke="#fef08a"
          strokeWidth="1.45"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
};
