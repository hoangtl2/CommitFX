import React, { useMemo } from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { createSeededRandom } from "../../data/gridData";

type SnowParticle = {
  readonly x0: number;
  readonly y0: number;
  readonly speed: number;
  readonly r: number;
  readonly opacity: number;
  readonly phase: number;
  readonly kind: "dot" | "glow" | "crystal";
  readonly rotSpeed: number;
};

type StarDot = {
  readonly x: number;
  readonly y: number;
  readonly r: number;
  readonly phase: number;
  readonly speed: number;
};

export const NoelSnowLayer: React.FC<{
  readonly width: number;
  readonly height: number;
  readonly count: number;
  readonly seed: number;
  readonly includeStars?: boolean;
  readonly includeChimneySmoke?: boolean;
  readonly smokeOrigin?: { readonly x: number; readonly y: number };
}> = ({
  width,
  height,
  count,
  seed,
  includeStars = false,
  includeChimneySmoke = false,
  smokeOrigin,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;

  const { flakes, stars } = useMemo(() => {
    const rand = createSeededRandom(seed);
    const f: SnowParticle[] = [];
    for (let i = 0; i < count; i++) {
      const roll = rand();
      const kind: SnowParticle["kind"] =
        roll < 0.2 ? "crystal" : roll < 0.5 ? "glow" : "dot";
      f.push({
        x0: rand() * width,
        y0: rand() * height,
        speed: kind === "crystal" ? 42 + rand() * 34 : 26 + rand() * 38,
        r:
          kind === "crystal"
            ? 3.2 + rand() * 2.6
            : kind === "glow"
              ? 2.2 + rand() * 2.4
              : 1.2 + rand() * 1.8,
        opacity: 0.32 + rand() * 0.62,
        phase: rand() * Math.PI * 2,
        kind,
        rotSpeed: (rand() - 0.5) * 1.8,
      });
    }

    const s: StarDot[] = [];
    if (includeStars) {
      for (let i = 0; i < 24; i++) {
        s.push({
          x: 40 + rand() * (width - 80),
          y: 26 + rand() * (height * 0.42),
          r: 1.4 + rand() * 1.6,
          phase: rand() * Math.PI * 2,
          speed: 2.2 + rand() * 2.4,
        });
      }
    }
    return { flakes: f, stars: s };
  }, [width, height, count, seed, includeStars]);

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
      {/* Twinkling sky stars */}
      {stars.map((s, idx) => {
        const tw = 0.18 + 0.65 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
        return (
          <g key={`star-${idx}`} transform={`translate(${s.x} ${s.y})`} opacity={tw}>
            <line x1={-s.r * 2.4} y1={0} x2={s.r * 2.4} y2={0} stroke="#fef9c3" strokeWidth="0.9" />
            <line x1={0} y1={-s.r * 2.4} x2={0} y2={s.r * 2.4} stroke="#fef9c3" strokeWidth="0.9" />
            <circle cx={0} cy={0} r={s.r * 0.75} fill="#ffffff" />
          </g>
        );
      })}

      {/* Deterministic Cozy Cabin Chimney Smoke Puffs */}
      {includeChimneySmoke &&
        smokeOrigin &&
        Array.from({ length: 8 }).map((_, idx) => {
          const cycle = ((t * 0.52 + idx * 0.125) % 1 + 1) % 1;
          const sx = smokeOrigin.x + Math.sin(cycle * Math.PI * 2 + idx) * 8 + cycle * 18;
          const sy = smokeOrigin.y - cycle * 74;
          const sr = 4 + cycle * 11;
          const alpha = Math.sin(cycle * Math.PI) * 0.42;
          return (
            <circle
              key={`smoke-${idx}`}
              cx={sx}
              cy={sy}
              r={sr}
              fill="rgba(226, 232, 240, 0.9)"
              opacity={alpha}
            />
          );
        })}

      {/* 3-Layer Snowfall (Crystals, Glow Dots, Crisp Flakes) */}
      {flakes.map((f, idx) => {
        const y = ((f.y0 + t * f.speed) % (height + 20)) - 10;
        const x =
          (((f.x0 + t * 14 * (f.kind === "crystal" ? 1.25 : 0.85) + Math.sin(t * 1.9 + f.phase) * 18) %
            (width + 20)) +
            (width + 20)) %
            (width + 20) -
          10;

        const fadeBottom =
          y > height - 42 ? Math.max(0, 1 - (y - (height - 42)) / 42) : 1;
        const alpha = f.opacity * fadeBottom;

        if (f.kind === "crystal") {
          const deg = ((t * f.rotSpeed * 57.3) % 360).toFixed(1);
          return (
            <g
              key={idx}
              transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg})`}
              opacity={alpha}
            >
              <line x1={-f.r} y1={0} x2={f.r} y2={0} stroke="#e0f2fe" strokeWidth="1.05" strokeLinecap="round" />
              <line
                x1={-f.r * 0.5}
                y1={-f.r * 0.866}
                x2={f.r * 0.5}
                y2={f.r * 0.866}
                stroke="#e0f2fe"
                strokeWidth="1.05"
                strokeLinecap="round"
              />
              <line
                x1={f.r * 0.5}
                y1={-f.r * 0.866}
                x2={-f.r * 0.5}
                y2={f.r * 0.866}
                stroke="#e0f2fe"
                strokeWidth="1.05"
                strokeLinecap="round"
              />
            </g>
          );
        }

        if (f.kind === "glow") {
          return (
            <g key={idx}>
              <circle cx={x} cy={y} r={f.r * 2.1} fill="#e0f2fe" opacity={alpha * 0.24} />
              <circle cx={x} cy={y} r={f.r} fill="#ffffff" opacity={alpha} />
            </g>
          );
        }

        return <circle key={idx} cx={x} cy={y} r={f.r} fill="#f8fafc" opacity={alpha} />;
      })}
    </svg>
  );
};
