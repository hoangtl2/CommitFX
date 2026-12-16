import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import type { NoelPreset, TetPreset } from "../data/presets";
import { NoelCellIcon, TetCellIcon } from "./CommitCellIcon";

export const SpotlightLensCard: React.FC<{
  readonly season: "noel" | "tet";
  readonly preset: NoelPreset | TetPreset;
}> = ({ season, preset }) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;

  const isTet = season === "tet";
  const bobY = Math.sin(t * 2.8) * 5;
  const glowPulse = 0.78 + 0.22 * Math.sin(t * 3.6);
  const progressPct = Math.min(100, (frame / Math.max(1, durationInFrames)) * 100);

  return (
    <div
      style={{
        position: "relative",
        flex: "1 1 0%",
        height: 292,
        borderRadius: 20,
        background: preset.radar.cardBg,
        border: `1.5px solid ${preset.stageBorder}`,
        overflow: "hidden",
        padding: "22px 26px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow:
          "0 20px 52px rgba(0,0,0,0.52), inset 0 1px 0 rgba(255,255,255,0.08)",
      }}
    >
      {/* Ambient spotlight glow behind macro tile */}
      <div
        style={{
          position: "absolute",
          right: -20,
          top: -30,
          width: 240,
          height: 240,
          borderRadius: "50%",
          background: `radial-gradient(circle, ${preset.accentHex}44 0%, transparent 70%)`,
          opacity: glowPulse,
          pointerEvents: "none",
        }}
      />

      {/* Top row: Preset badge + Name + Macro Lv.4 floating gem */}
      <div
        style={{
          position: "relative",
          zIndex: 2,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span
              style={{
                fontSize: 11.5,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: preset.accentHex,
                background: preset.accentSoft,
                border: `1px solid ${preset.stageBorder}`,
                padding: "4px 10px",
                borderRadius: 99,
              }}
            >
              {preset.badgeLabel}
            </span>
          </div>

          <div
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: "#ffffff",
              letterSpacing: "-0.02em",
              lineHeight: 1.15,
              marginTop: 2,
            }}
          >
            {preset.name}
          </div>

          <div
            style={{
              fontSize: 13.5,
              color: "rgba(226, 232, 240, 0.78)",
              fontWeight: 500,
              lineHeight: 1.4,
            }}
          >
            {preset.tagline}
          </div>
        </div>

        {/* Macro Lv.4 Tile Magnifier */}
        <div
          style={{
            position: "relative",
            width: 112,
            height: 112,
            borderRadius: 24,
            background: "rgba(15, 23, 42, 0.55)",
            border: `1.5px solid ${preset.stageBorder}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
            translate: `0px ${bobY.toFixed(2)}px`,
            boxShadow: `0 16px 36px rgba(0,0,0,0.45), ${preset.glows[4]}`,
          }}
        >
          <div
            style={{
              width: 82,
              height: 82,
              borderRadius: 16,
              background: preset.levels[4],
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: preset.glows[4],
            }}
          >
            {isTet ? (
              <TetCellIcon
                presetId={(preset as TetPreset).id}
                level={4}
                size={76}
              />
            ) : (
              <NoelCellIcon
                presetId={(preset as NoelPreset).id}
                level={4}
                size={76}
              />
            )}
          </div>
          <div
            style={{
              position: "absolute",
              bottom: -10,
              padding: "2px 9px",
              borderRadius: 99,
              background: "#0f172a",
              border: `1px solid ${preset.stageBorder}`,
              fontSize: 10.5,
              fontWeight: 800,
              letterSpacing: "0.08em",
              color: preset.accentHex,
              whiteSpace: "nowrap",
            }}
          >
            LV.4 CELL
          </div>
        </div>
      </div>

      {/* Bottom row: Lv.0 → Lv.4 glowing intensity palette + scene timer bar */}
      <div style={{ position: "relative", zIndex: 2, display: "flex", flexDirection: "column", gap: 12 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "11px 14px",
            borderRadius: 14,
            background: "rgba(0, 0, 0, 0.28)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                color: "rgba(226, 232, 240, 0.56)",
              }}
            >
              Signature Icon
            </span>
            <span style={{ fontSize: 13.5, fontWeight: 700, color: "#f8fafc" }}>
              {preset.lv4Label}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 11, color: "rgba(226,232,240,0.55)", fontWeight: 600 }}>
              Less
            </span>
            {([0, 1, 2, 3, 4] as const).map((lv) => (
              <div
                key={lv}
                style={{
                  width: 24,
                  height: 24,
                  borderRadius: 6,
                  background: preset.levels[lv],
                  boxShadow: preset.glows[lv],
                  border:
                    lv === 0
                      ? "1px solid rgba(255,255,255,0.08)"
                      : "1px solid rgba(255,255,255,0.16)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {(lv === 3 || lv === 4) &&
                  (isTet ? (
                    <TetCellIcon
                      presetId={(preset as TetPreset).id}
                      level={lv}
                      size={21}
                    />
                  ) : (
                    <NoelCellIcon
                      presetId={(preset as NoelPreset).id}
                      level={lv}
                      size={21}
                    />
                  ))}
              </div>
            ))}
            <span style={{ fontSize: 11, color: "rgba(226,232,240,0.55)", fontWeight: 600 }}>
              More
            </span>
          </div>
        </div>

        {/* Sleek active scene progress bar */}
        <div
          style={{
            height: 4,
            borderRadius: 99,
            background: "rgba(255,255,255,0.08)",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              width: `${progressPct.toFixed(2)}%`,
              height: "100%",
              borderRadius: 99,
              background: `linear-gradient(90deg, ${preset.radar.primary}, ${preset.accentHex})`,
              boxShadow: `0 0 12px ${preset.accentHex}`,
            }}
          />
        </div>
      </div>
    </div>
  );
};
