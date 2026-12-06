import { Audio } from "@remotion/media";
import { linearTiming, springTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Fragment } from "react";
import { interpolate, useVideoConfig } from "remotion";
import { SFX, SceneWhoosh } from "../guide/sounds";
import { clamp } from "../guide/theme";
import { GroupScene, IntroScene, OverviewScene } from "./scenes";
import { SKILL_GROUPS } from "./skills";
import { planScene, TRANSITION, totalDuration } from "./timing";

// Vertical 1080×1920 video for TikTok: the 30 skills group by group, then all of them on one screen.
const MUSIC_VOLUME = 0.22;
const slideTiming = springTiming({ config: { damping: 200 }, durationInFrames: TRANSITION });
const fadeTiming = linearTiming({ durationInFrames: TRANSITION });

export const SkillsTikTok = () => {
  const { fps, durationInFrames } = useVideoConfig();
  const intro = planScene("intro", fps);
  const overview = planScene("overview", fps);

  return (
    <>
      <Audio
        name="Music"
        src={SFX.music}
        volume={(f) =>
          MUSIC_VOLUME * interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 1, 1, 0], clamp)
        }
      />
      <TransitionSeries name="Scenes">
        <TransitionSeries.Sequence name="Intro" durationInFrames={intro.durationInFrames}>
          <IntroScene starts={intro.starts} />
        </TransitionSeries.Sequence>
        {SKILL_GROUPS.map((group, i) => {
          const plan = planScene(group.id, fps);
          return (
            <Fragment key={group.id}>
              <TransitionSeries.Transition presentation={slide({ direction: "from-right" })} timing={slideTiming} />
              <TransitionSeries.Sequence name={group.name} durationInFrames={plan.durationInFrames}>
                <SceneWhoosh />
                <GroupScene group={group} index={i} starts={plan.starts} />
              </TransitionSeries.Sequence>
            </Fragment>
          );
        })}
        <TransitionSeries.Transition presentation={fade()} timing={fadeTiming} />
        <TransitionSeries.Sequence name="All skills" durationInFrames={overview.durationInFrames}>
          <SceneWhoosh />
          <OverviewScene starts={overview.starts} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};

export const skillsTikTokDuration = totalDuration;
