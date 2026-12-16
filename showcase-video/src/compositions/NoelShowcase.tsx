import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { SeasonalWipePresentation } from "../components/SeasonalTransition";
import { NoelPresetScene } from "../components/noel/NoelPresetScene";

// 3 presets x 290 frames - 2 transitions x 30 frames = 810 frames (13.5s @ 60fps)
export const NOEL_DURATION_FRAMES = 810;

export const NoelShowcase: React.FC = () => {
  return (
    <TransitionSeries>
      <TransitionSeries.Sequence name="Evergreen & 3D Gift" durationInFrames={290}>
        <NoelPresetScene presetId="evergreen" />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={{
          component: SeasonalWipePresentation,
          props: { glowColor: "#38bdf8", secondaryColor: "#34d399" },
        }}
        timing={linearTiming({ durationInFrames: 30 })}
      />

      <TransitionSeries.Sequence name="Nordic Frost" durationInFrames={290}>
        <NoelPresetScene presetId="nordic" />
      </TransitionSeries.Sequence>

      <TransitionSeries.Transition
        presentation={{
          component: SeasonalWipePresentation,
          props: { glowColor: "#fbbf24", secondaryColor: "#7dd3fc" },
        }}
        timing={linearTiming({ durationInFrames: 30 })}
      />

      <TransitionSeries.Sequence name="Snow Village Windows" durationInFrames={290}>
        <NoelPresetScene presetId="village" />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
