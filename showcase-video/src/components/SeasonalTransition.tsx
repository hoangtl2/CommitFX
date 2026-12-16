import React from "react";
import type { TransitionPresentationComponentProps } from "@remotion/transitions";

export type SeasonalWipeProps = {
  readonly glowColor: string;
  readonly secondaryColor: string;
};

/**
 * High-energy diagonal luminous crystal / imperial gold wipe transition
 * that sweeps seamlessly across the 1920x1080 canvas between presets.
 */
export const SeasonalWipePresentation: React.FC<
  TransitionPresentationComponentProps<SeasonalWipeProps>
> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const p = presentationProgress;

  if (presentationDirection === "exiting") {
    const fadeOut = Math.max(0, 1 - p * 1.15);
    const scaleOut = 1 - p * 0.035;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          opacity: fadeOut,
          scale: `${scaleOut}`,
        }}
      >
        {children}
      </div>
    );
  }

  // Smooth cubic ease-out reveal from left-to-right with slanted glowing edge
  const eased = 1 - Math.pow(1 - p, 3);
  const leadPct = eased * 124 - 12; // -12% -> 112%
  const slant = 14;
  const clipPoly = `polygon(0% 0%, ${Math.min(100, Math.max(0, leadPct + slant))}% 0%, ${Math.min(100, Math.max(0, leadPct))}% 100%, 0% 100%)`;

  const scaleIn = 1.035 - eased * 0.035;
  const beamOpacity = Math.sin(p * Math.PI);

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: clipPoly,
          scale: `${scaleIn}`,
        }}
      >
        {children}
      </div>

      {/* Luminous sweep beam riding right along the wipe frontier */}
      <div
        style={{
          position: "absolute",
          top: -120,
          bottom: -120,
          left: `${leadPct}%`,
          width: 220,
          rotate: "12deg",
          translate: "-50% 0px",
          opacity: beamOpacity * 0.95,
          background: `linear-gradient(90deg, transparent 0%, ${passedProps.secondaryColor}88 32%, #ffffff 50%, ${passedProps.glowColor}aa 68%, transparent 100%)`,
          filter: "blur(18px)",
          pointerEvents: "none",
        }}
      />
    </div>
  );
};
