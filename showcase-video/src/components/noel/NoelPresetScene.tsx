import React from "react";
import { AbsoluteFill, Easing, interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { CONTRIBUTION_GRID, DAY_LABELS, MONTHS } from "../../data/gridData";
import { NOEL_PRESETS, NOEL_PRESET_ORDER, type NoelPresetId } from "../../data/presets";
import { NoelCellIcon } from "../CommitCellIcon";
import { RadarCard } from "../RadarCard";
import { SpotlightLensCard } from "../SpotlightLensCard";
import { TopShowcaseHeader } from "../TopShowcaseHeader";
import { NoelSnowLayer } from "./NoelAtmosphereCanvas";
import {
  NoelDioramaCharacters,
  NoelRoofline,
  NoelSnowbank,
  NoelSleighFlyby,
} from "./NoelDiorama";

const HEADER_ITEMS = NOEL_PRESET_ORDER.map((id) => ({
  id,
  label: NOEL_PRESETS[id].shortName,
  dotColor: NOEL_PRESETS[id].accentHex,
}));

export const NoelPresetScene: React.FC<{
  readonly presetId: NoelPresetId;
}> = ({ presetId }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const preset = NOEL_PRESETS[presetId];
  const t = frame / fps;

  // Gentle cinematic camera breath (starts already crisp on Frame 0, zero empty intro)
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
  const camY = interpolate(
    frame,
    [0, durationInFrames],
    [4, -6],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  // Diagonal luminous shimmer wave sweeping across Lv3/Lv4 cells
  const waveX = ((t * 28) % 68) - 8;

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
      {/* Full-bleed breathing ambient aurora blobs */}
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: preset.auroraPrimary,
          opacity: 0.72 + 0.16 * Math.sin(t * 1.4),
          translate: `${(Math.sin(t * 0.7) * 32).toFixed(1)}px 0px`,
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: -80,
          background: preset.auroraSecondary,
          opacity: 0.65 + 0.16 * Math.cos(t * 1.2),
          translate: `${(Math.cos(t * 0.6) * -28).toFixed(1)}px 0px`,
          pointerEvents: "none",
        }}
      />

      {/* Ambient full-screen snow drift behind stage */}
      <div style={{ position: "absolute", inset: 0, zIndex: 1, pointerEvents: "none" }}>
        <NoelSnowLayer
          width={1920}
          height={1080}
          count={68}
          seed={presetId === "evergreen" ? 101 : presetId === "nordic" ? 202 : 303}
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
          season="noel"
          activeId={preset.id}
          accentHex={preset.accentHex}
          borderColor={preset.stageBorder}
          items={HEADER_ITEMS}
        />

        {/* HERO: Authentic CommitFX GitHub Contribution Stage */}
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
          {/* Stage Double Aurora */}
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: preset.auroraPrimary,
              opacity: 0.9,
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: preset.auroraSecondary,
              opacity: 0.85,
              pointerEvents: "none",
            }}
          />

          {/* Roofline Lights + Snowbank + Diorama + Santa Sleigh + Live Snowfall */}
          <NoelRoofline bulbs={preset.bulbs} />
          <NoelSnowbank />
          <NoelDioramaCharacters />
          <NoelSleighFlyby startFrame={Math.round(0.45 * fps)} />
          <NoelSnowLayer
            width={1520}
            height={468}
            count={92}
            seed={presetId === "evergreen" ? 701 : presetId === "nordic" ? 802 : 903}
            includeStars
            includeChimneySmoke
            smokeOrigin={{ x: 1244, y: 394 }}
          />

          {/* Top-inside Graph Caption Strip */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "46px 52px 10px 52px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 700,
                  color: "#f8fafc",
                  letterSpacing: "-0.01em",
                }}
              >
                1,286 contributions in the last year
              </span>
              <span
                style={{
                  fontSize: 12.5,
                  fontWeight: 700,
                  color: preset.accentHex,
                  background: preset.accentSoft,
                  border: `1px solid ${preset.stageBorder}`,
                  padding: "3px 10px",
                  borderRadius: 99,
                }}
              >
                Tier 5 · Royal Pine
              </span>
            </div>

            <div
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "rgba(226, 232, 240, 0.72)",
                background: "rgba(15, 23, 42, 0.55)",
                border: "1px solid rgba(255,255,255,0.12)",
                padding: "5px 14px",
                borderRadius: 99,
              }}
            >
              🎄 {preset.name}
            </div>
          </div>

          {/* Month Labels Row */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              marginLeft: 96,
              width: 52 * (cellSize + cellGap),
              height: 20,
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
                  color: "rgba(226, 232, 240, 0.68)",
                }}
              >
                {m.label}
              </span>
            ))}
          </div>

          {/* 52x7 Contribution Grid */}
          <div
            style={{
              position: "relative",
              zIndex: 4,
              display: "flex",
              paddingLeft: 50,
            }}
          >
            {/* Day Labels */}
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
                    color: "rgba(226, 232, 240, 0.58)",
                  }}
                >
                  {lbl}
                </div>
              ))}
            </div>

            {/* Grid Cells */}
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
                    ? 1 + (1 - distToWave / 4.5) * 0.28
                    : 1;

                return (
                  <div
                    key={`${cell.week}-${cell.day}`}
                    style={{
                      width: cellSize,
                      height: cellSize,
                      borderRadius: 5,
                      background: cell.isNoelSpecial
                        ? "#1e293b"
                        : preset.levels[cell.level],
                      boxShadow: cell.isNoelSpecial
                        ? "0 0 16px rgba(253, 224, 71, 0.95)"
                        : preset.glows[cell.level],
                      border:
                        cell.level === 0
                          ? "1px solid rgba(255, 255, 255, 0.04)"
                          : cell.level >= 3
                            ? "1px solid rgba(255, 255, 255, 0.22)"
                            : "1px solid rgba(255, 255, 255, 0.08)",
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
                    {(cell.level === 3 || cell.level === 4 || cell.isNoelSpecial) && (
                      <NoelCellIcon
                        presetId={preset.id}
                        level={cell.level === 3 ? 3 : 4}
                        isHoliday={cell.isNoelSpecial}
                        size={19}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* BOTTOM SPLIT ROW: Activity Overview Arctic Radar + Macro Lv.4 Spotlight Lens */}
        <div
          style={{
            width: 1520,
            display: "flex",
            gap: 24,
            alignItems: "stretch",
          }}
        >
          <RadarCard
            season="noel"
            radar={preset.radar}
            borderColor={preset.stageBorder}
            accentHex={preset.accentHex}
            presetTitle={preset.name}
            uid={`noel-${preset.id}`}
          />
          <SpotlightLensCard season="noel" preset={preset} />
        </div>
      </div>
    </AbsoluteFill>
  );
};
