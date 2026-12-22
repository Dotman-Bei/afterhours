import React from "react";
import { Composition } from "remotion";
import { Board, OutroCard, TitleCard } from "./Board";

const size = { width: 1920, height: 1080, fps: 30, durationInFrames: 1 };

/** Storyboard stills: real narration text, empty footage slots. The assembled cut adds its own compositions here later. */
export const Root: React.FC = () => (
  <>
    <Composition id="Title" component={TitleCard} {...size} />
    <Composition id="Outro" component={OutroCard} {...size} />
    <Composition id="Board" component={Board} {...size} defaultProps={{ sceneId: "S1" }} />
  </>
);
