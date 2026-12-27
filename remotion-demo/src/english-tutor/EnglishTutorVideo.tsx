import { Audio } from "@remotion/media";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Fragment } from "react";
import { interpolate, useVideoConfig } from "remotion";
import { SFX } from "../guide/sounds";
import { clamp } from "../guide/theme";
import { AgesScene, AskScene, CalendarScene, CallScene, CtaScene, HookScene, PlanScene, SkillsScene, TestScene } from "./scenes";
import { englishTutorDuration, planScene, type SceneName, type Starts, TRANSITION } from "./timing";

// Vertical 1080×1920 video: Claude as a bilingual one-to-one English tutor, centred on a voice call.
const MUSIC_VOLUME = 0.1;

const ORDER: readonly { name: SceneName; Scene: (p: { starts: Starts }) => React.ReactNode }[] = [
  { name: "hook", Scene: HookScene },
  { name: "skills", Scene: SkillsScene },
  { name: "ask", Scene: AskScene },
  { name: "plan", Scene: PlanScene },
  { name: "calendar", Scene: CalendarScene },
  { name: "call", Scene: CallScene },
  { name: "ages", Scene: AgesScene },
  { name: "test", Scene: TestScene },
  { name: "cta", Scene: CtaScene },
];

export const EnglishTutorVideo = () => {
  const { fps, durationInFrames } = useVideoConfig();
  return (
    <>
      <Audio
        name="Music"
        src={SFX.music}
        loop
        volume={(f) => MUSIC_VOLUME * interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 1, 1, 0], clamp)}
      />
      <TransitionSeries name="Scenes">
        {ORDER.map(({ name, Scene }, i) => {
          const plan = planScene(name, fps);
          return (
            <Fragment key={name}>
              {i > 0 ? <TransitionSeries.Transition presentation={fade()} timing={linearTiming({ durationInFrames: TRANSITION })} /> : null}
              <TransitionSeries.Sequence name={name} durationInFrames={plan.durationInFrames}>
                <Scene starts={plan.starts} />
              </TransitionSeries.Sequence>
            </Fragment>
          );
        })}
      </TransitionSeries>
    </>
  );
};

export const englishTutorVideoDuration = englishTutorDuration;
