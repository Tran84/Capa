import { Audio } from "@remotion/media";
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Fragment } from "react";
import { interpolate, useVideoConfig } from "remotion";
import { SceneWhoosh, SFX } from "../guide/sounds";
import { clamp } from "../guide/theme";
import {
  CtaScene,
  HintScene,
  IntroScene,
  OthersScene,
  SafetyScene,
  Step1Scene,
  Step2Scene,
  Step3Scene,
  Step4Scene,
} from "./scenes";
import { planScene, type SceneName, TRANSITION, tutorDuration } from "./timing";
import type { Starts } from "./ui";

// Vertical 1080×1920 TikTok video: Claude as a one-to-one tutor for your child, in four steps.
const MUSIC_VOLUME = 0.18;
const slideTiming = springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION });
const fadeTiming = linearTiming({ durationInFrames: TRANSITION });

const ORDER: readonly { name: SceneName; label: string; Scene: (p: { starts: Starts }) => React.ReactNode }[] = [
  { name: "intro", label: "Intro", Scene: IntroScene },
  { name: "step1", label: "Step 1", Scene: Step1Scene },
  { name: "step2", label: "Step 2", Scene: Step2Scene },
  { name: "step3", label: "Step 3", Scene: Step3Scene },
  { name: "hint", label: "Hints", Scene: HintScene },
  { name: "step4", label: "Step 4", Scene: Step4Scene },
  { name: "safety", label: "Safety", Scene: SafetyScene },
  { name: "others", label: "Adults", Scene: OthersScene },
  { name: "cta", label: "Call to action", Scene: CtaScene },
];

export const TutorVideo = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      <Audio
        name="Music"
        src={SFX.music}
        volume={(f) =>
          MUSIC_VOLUME * interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 1, 1, 0], clamp)
        }
      />
      <Audio name="Riser" src={SFX.riser} volume={0.4} />
      <TransitionSeries name="Scenes">
        {ORDER.map(({ name, label, Scene }, i) => {
          const plan = planScene(name, fps);
          return (
            <Fragment key={name}>
              {i > 0 ? (
                <TransitionSeries.Transition
                  presentation={name === "cta" ? fade() : slide({ direction: "from-right" })}
                  timing={name === "cta" ? fadeTiming : slideTiming}
                />
              ) : null}
              <TransitionSeries.Sequence name={label} durationInFrames={plan.durationInFrames}>
                {i > 0 ? <SceneWhoosh /> : null}
                <Scene starts={plan.starts} />
              </TransitionSeries.Sequence>
            </Fragment>
          );
        })}
      </TransitionSeries>
    </>
  );
};

export const tutorVideoDuration = tutorDuration;
