import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CONTRIBUTION_GRID, DAY_LABELS, MONTHS } from "../../data/gridData";
import { TET_PRESETS, TET_PRESET_ORDER, type TetPresetId } from "../../data/presets";
import { TetCellIcon } from "../CommitCellIcon";
import { RadarCard } from "../RadarCard";
import { SpotlightLensCard } from "../SpotlightLensCard";
import { TopShowcaseHeader } from "../TopShowcaseHeader";
import {
  TetAtmosphereLayer,
  TetGoldenDragonFlyby,
} from "./TetAtmosphereAndDragon";
import {
  TetBalustrade,
  TetCornerBranches,
  TetCornerFiligrees,
  TetDioramaCharacters,
  TetDongSonSunburst,
  TetFirecrackerString,
  TetRooflineLanterns,
} from "./TetDiorama";

const HEADER_ITEMS = TET_PRESET_ORDER.map((id) => ({
  id,
  label: TET_PRESETS[id].shortName,
  dotColor: TET_PRESETS[id].accentHex,
}));

export const TetPresetScene: React.FC<{
  readonly presetId: TetPresetId;
}> = ({ presetId }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const preset = TET_PRESETS[presetId];
  const t = frame / fps;

  // Subtle floating 3D-feel breath — starts alive on Frame 0
  const camScale = interpolate(
    frame,
    [0, durationInFrames * 0.55, durationInFrames],
    [1.0, 1.024, 1.008],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: Easing.inOut(Easing.sin),
    },
  );
  const camY = interpolate(frame, [0, durationInFrames], [4, -6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  // Diagonal luminous sparkle sweep across jewel-tone cells
  const waveX = ((t * 30) % 68) - 8;
  const cellSize = 21;
  const cellGap = 5.4;

  return (
    <AbsoluteFill
      style={{
        background: preset.backdropBg,
        fontFamily:
          '"Plus Jakarta Sans", "Inter", system-ui, -apple-system, sans-serif',
        overflow: "hidden",
      }}
    >
      {/* Full-bleed luminous Tết nebula aurora */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: preset.auroraPrimary,
          opacity: 0.78 + 0.16 * Math.sin(t * 1.5),
          translate: `${(Math.sin(t * 0.7) * 30).toFixed(1)}px 0px`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: preset.auroraSecondary,
          opacity: 0.72 + 0.16 * Math.cos(t * 1.3),
          translate: `${(Math.cos(t * 0.6) * -28).toFixed(1)}px 0px`,
          pointerEvents: "none",
        }}
      />

      {/* Full-screen outer blossoms & floating Sky Lanterns / Lì Xì behind UI cards */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        <TetAtmosphereLayer
          width={1920}
          height={1080}
          blossomCount={56}
          upwardCount={24}
          petalColors={preset.petalColors}
          burstColors={preset.burstColors}
          seed={presetId === "mai-vang" ? 401 : presetId === "dao-xuan" ? 502 : 603}
        />
      </div>

      {/* Main Centered Cinema Frame */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 4,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          scale: `${camScale.toFixed(4)}`,
          translate: `0px ${camY.toFixed(2)}px`,
        }}
      >
        <TopShowcaseHeader
          season="tet"
          activeId={preset.id}
          accentHex={preset.accentHex}
          borderColor={preset.stageBorder}
          items={HEADER_ITEMS}
        />

        {/* HERO: Authentic CommitFX Tết Contribution Stage */}
        <div
          style={{
            position: "relative",
            width: 1520,
            height: 468,
            borderRadius: 24,
            background: preset.stageBg,
            border: `1.5px solid ${preset.stageBorder}`,
            boxShadow: preset.stageShadow,
            overflow: "hidden",
            marginBottom: 24,
          }}
        >
          {/* Stage Double Aurora + Rotating Đông Sơn Sunburst */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: preset.auroraPrimary,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: preset.auroraSecondary,
              pointerEvents: "none",
            }}
          />

          <TetDongSonSunburst color={preset.sunColor} opacity={preset.sunOpacity} />
          <TetCornerFiligrees stroke={preset.goldBorder} />
          <TetRooflineLanterns bulbs={preset.bulbs} />
          <TetCornerBranches preset={preset} />
          <TetFirecrackerString />
          <TetBalustrade />
          <TetDioramaCharacters preset={preset} />

          {/* Dense 4x Blossoms, Upward Sky Lanterns & Lì Xì, Fireworks, Firecracker Confetti, Tea Steam */}
          <TetAtmosphereLayer
            width={1520}
            height={468}
            blossomCount={78}
            upwardCount={34}
            petalColors={preset.petalColors}
            burstColors={preset.burstColors}
            seed={presetId === "mai-vang" ? 1101 : presetId === "dao-xuan" ? 1202 : 1303}
            includeFireworks
            includeConfetti
            includeTeaSteam
          />

          {/* Fierce Muscular 26-Segment Golden Imperial Dragon chasing Hỏa Châu! */}
          <TetGoldenDragonFlyby
            startFrame={Math.round(0.35 * fps)}
            width={1520}
            baseY={126}
            uid={preset.id}
          />

          {/* Lacquered Crimson & Gold Hoành Phi Plaque (Center Top) */}
          <div
            style={{
              position: "absolute",
              top: 14,
              left: "50%",
              translate: "-50% 0px",
              zIndex: 8,
              padding: "6px 26px",
              borderRadius: 99,
              background: preset.plaqueBg,
              border: `1.5px solid ${preset.goldBorder}`,
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(254, 240, 138, 0.35)",
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            <span style={{ color: "#fde047", fontSize: 12 }}>✦</span>
            <span
              style={{
                fontSize: 14,
                fontWeight: 900,
                letterSpacing: "0.2em",
                color: preset.plaqueText,
                textShadow: "0 1px 8px rgba(253, 224, 71, 0.5)",
              }}
            >
              {preset.plaque}
            </span>
            <span style={{ color: "#fde047", fontSize: 12 }}>✦</span>
          </div>

          {/* Graph Caption Strip */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "56px 64px 8px 80px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#fefce8",
                  letterSpacing: "-0.01em",
                }}
              >
                1,286 contributions in the last year
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: "#fef08a",
                  background: "rgba(185, 28, 28, 0.55)",
                  border: `1px solid ${preset.goldBorder}`,
                  padding: "3px 11px",
                  borderRadius: 99,
                }}
              >
                Lv.5 · Đại Thụ Đón Lộc
              </span>
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#fef08a",
                background: "rgba(30, 8, 12, 0.65)",
                border: `1px solid ${preset.goldBorder}`,
                padding: "5px 14px",
                borderRadius: 99,
              }}
            >
              🧧 {preset.name}
            </div>
          </div>

          {/* Month Labels Row */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              marginLeft: 114,
              width: 52 * (cellSize + cellGap),
              height: 19,
              marginBottom: 4,
            }}
          >
            {MONTHS.map((m) => (
              <span
                key={m.label}
                style={{
                  position: "absolute",
                  left: m.week * (cellSize + cellGap),
                  fontSize: 12.5,
                  fontWeight: 600,
                  color: "rgba(254, 243, 199, 0.74)",
                }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* 52x7 Radiant Jewel-Tone Contribution Grid */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              display: "flex",
              paddingLeft: 68,
            }}
          >
            <div
              style={{
                width: 46,
                display: "flex",
                flexDirection: "column",
                gap: cellGap,
              }}
            >
              {DAY_LABELS.map((lbl, idx) => (
                <div
                  key={idx}
                  style={{
                    height: cellSize,
                    display: "flex",
                    alignItems: "center",
                    fontSize: 12,
                    fontWeight: 600,
                    color: "rgba(254, 243, 199, 0.62)",
                  }}
                >
                  {lbl}
                </div>
              ))}
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(52, ${cellSize}px)`,
                gridTemplateRows: `repeat(7, ${cellSize}px)`,
                gap: cellGap,
                gridAutoFlow: "column",
              }}
            >
              {CONTRIBUTION_GRID.map((cell) => {
                const distToWave = Math.abs(cell.week - waveX);
                const waveBoost =
                  cell.level >= 3 && distToWave < 4.5
                    ? 1 + (1 - distToWave / 4.5) * 0.14
                    : 1;
                const cellBrightness =
                  cell.level >= 3 && distToWave < 4.5
                    ? 1 + (1 - distToWave / 4.5) * 0.3
                    : 1;

                return (
                  <div
                    key={`${cell.week}-${cell.day}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      borderRadius: 5,
                      background: cell.isTetSpecial
                        ? "#7f1d1d"
                        : preset.levels[cell.level],
                      boxShadow: cell.isTetSpecial
                        ? "0 0 18px rgba(254, 240, 138, 1)"
                        : preset.glows[cell.level],
                      border:
                        cell.level === 0
                          ? "1px solid rgba(254, 240, 138, 0.08)"
                          : cell.level >= 3
                            ? "1px solid rgba(254, 240, 138, 0.45)"
                            : "1px solid rgba(254, 240, 138, 0.16)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      scale: `${waveBoost.toFixed(3)}`,
                      filter:
                        cellBrightness > 1.01
                          ? `brightness(${cellBrightness.toFixed(2)})`
                          : undefined,
                    }}
                  >
                    {(cell.level === 3 || cell.level === 4 || cell.isTetSpecial) && (
                      <TetCellIcon
                        presetId={preset.id}
                        level={cell.level === 3 ? 3 : 4}
                        isHoliday={cell.isTetSpecial}
                        size={19}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM SPLIT ROW: Trống Đồng Ngọc Lũ Radar + Macro Lv.4 Spotlight Lens */}
        <div
          style={{
            width: 1520,
            display: "flex",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <RadarCard
            season="tet"
            radar={preset.radar}
            borderColor={preset.stageBorder}
            accentHex={preset.accentHex}
            presetTitle={preset.name}
            uid={`tet-${preset.id}`}
          />
          <SpotlightLensCard season="tet" preset={preset} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
