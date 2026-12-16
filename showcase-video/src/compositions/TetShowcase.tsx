import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { SeasonalWipePresentation } from "../components/SeasonalTransition";
import { TetPresetScene } from "../components/tet/TetPresetScene";

// 3 presets x 290 frames - 2 transitions x 30 frames = 810 frames (13.5s @ 60fps)
export const TET_DURATION_FRAMES = 810;

export const TetShowcase: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Sơn Son Hoàng Kim" durationInFrames={290}>
        <TetPresetScene presetId="mai-vang" />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={{
          component: SeasonalWipePresentation,
          props: { glowColor: "#fb7185", secondaryColor: "#fde047" },
        }}
        timing={linearTiming({ durationInFrames: 30 })}
      />

      <TransitionSeries.Sequence name="Vườn Đào Nắng Xuân" durationInFrames={290}>
        <TetPresetScene presetId="dao-xuan" />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={{
          component: SeasonalWipePresentation,
          props: { glowColor: "#fbbf24", secondaryColor: "#10b981" },
        }}
        timing={linearTiming({ durationInFrames: 30 })}
      />

      <TransitionSeries.Sequence name="Đêm Hội Phố Cổ" durationInFrames={290}>
        <TetPresetScene presetId="hoi-an" />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
