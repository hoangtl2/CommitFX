import React from "react";
import { Composition } from "remotion";
import { loadFont } from "@remotion/google-fonts/PlusJakartaSans";
import { NoelShowcase } from "./compositions/NoelShowcase";
import { TetShowcase } from "./compositions/TetShowcase";

loadFont("normal", {
  weights: ["500", "600", "700", "800"],
  subsets: ["latin", "vietnamese"],
});

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="NoelShowcase"
        component={NoelShowcase}
        durationInFrames={810}
        fps={60}
        width={1920}
        height={1080}
      />
      <Composition
        id="TetShowcase"
        component={TetShowcase}
        durationInFrames={810}
        fps={60}
        width={1920}
        height={1080}
      />
    </>
  );
};
