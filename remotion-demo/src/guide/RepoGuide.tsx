import { Audio } from "@remotion/media";
import {
  linearTiming,
  springTiming,
  TransitionSeries,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { interpolate, useVideoConfig } from "remotion";
import { GuideIntro } from "./IntroScene";
import { LayerScene } from "./LayerScene";
import { GuideOutro } from "./OutroScene";
import { GuidePipeline } from "./PipelineScene";
import { SFX } from "./sounds";
import { GuideTerminal } from "./TerminalScene";
import { COLORS } from "./theme";
import { clipFrames, planFor, TRANSITION_FRAMES } from "./timing";
import { GuideWorkflow } from "./WorkflowScene";

const slideIn = slide({ direction: "from-right" });
const slideTiming = springTiming({
  config: { damping: 200 },
  durationInFrames: TRANSITION_FRAMES,
});
const fadeTiming = linearTiming({ durationInFrames: TRANSITION_FRAMES });

const MUSIC_VOLUME = 0.3; // kept low so the voice-over stays clear

export const RepoGuide = () => {
  const { fps, durationInFrames } = useVideoConfig();

  const intro = planFor("intro", fps);
  const pipeline = planFor("pipeline", fps);
  const layer1 = planFor("layer1", fps);
  const layer2 = planFor("layer2", fps);
  const layer3 = planFor("layer3", fps);
  const layer4 = planFor("layer4", fps);
  const layer5 = planFor("layer5", fps);
  const layer6 = planFor("layer6", fps);
  const workflow = planFor("workflow", fps);
  const terminal = planFor("terminal", fps);
  const outro = planFor("outro", fps);

  return (
    <>
      <Audio
        name="Music"
        src={SFX.music}
        volume={(f) =>
          interpolate(
            f,
            [0, 1.5 * fps, durationInFrames - 3 * fps, durationInFrames],
            [0, MUSIC_VOLUME, MUSIC_VOLUME, 0],
            { extrapolateLeft: "clamp", extrapolateRight: "clamp" },
          )
        }
      />
      <TransitionSeries name="Scenes">
        <TransitionSeries.Sequence
          name="Intro"
          durationInFrames={intro.durationInFrames}
        >
          <GuideIntro voiceAt={intro.starts.intro} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Pipeline"
          durationInFrames={pipeline.durationInFrames}
        >
          <GuidePipeline
            voiceAt={pipeline.starts.pipeline}
            voiceFrames={clipFrames("pipeline", fps)}
            captionAt={pipeline.starts["pipeline-caption"]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 1: Agent skills"
          durationInFrames={layer1.durationInFrames}
        >
          <LayerScene
            layer={1}
            title="Agent skills"
            summary="Rules that teach Claude to make videos the right way"
            color={COLORS.skills}
            introClip="layer1"
            starts={layer1.starts}
            repos={[
              {
                number: 1,
                clip: "repo1",
                name: "Remotion Skills",
                repo: "remotion-dev/skills",
                role: "Create, edit, caption and render Remotion videos",
              },
              {
                number: 2,
                clip: "repo2",
                name: "Motion AI Kit",
                repo: "motiondivision/ai-kit",
                role: "Skills for Motion: effects, springs, API lookup",
              },
              {
                number: 3,
                clip: "repo3",
                name: "GSAP Skills",
                repo: "greensock/gsap-skills",
                role: "Official GSAP skills: timelines, easing, plugins",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 2: Design"
          durationInFrames={layer2.durationInFrames}
        >
          <LayerScene
            layer={2}
            title="Design"
            summary="Prepare images and vector graphics for the video"
            color={COLORS.design}
            introClip="layer2"
            starts={layer2.starts}
            repos={[
              {
                number: 4,
                clip: "repo4",
                name: "SVGO",
                repo: "svg/svgo",
                role: "Optimize SVG files: smaller and cleaner before animating",
              },
              {
                number: 5,
                clip: "repo5",
                name: "Satori",
                repo: "vercel/satori",
                role: "Turn HTML/JSX into SVG: thumbnails, covers, social images",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 3: Animation"
          durationInFrames={layer3.durationInFrames}
        >
          <LayerScene
            layer={3}
            title="Animation"
            summary="Libraries that move text, shapes and characters"
            color={COLORS.animation}
            introClip="layer3"
            starts={layer3.starts}
            repos={[
              {
                number: 6,
                clip: "repo6",
                name: "GSAP",
                repo: "greensock/GSAP",
                role: "Powerful timelines and rich easing, driven frame by frame",
              },
              {
                number: 7,
                clip: "repo7",
                name: "Anime.js",
                repo: "juliangarnier/anime",
                role: "Lightweight animation for CSS, SVG and JavaScript objects",
              },
              {
                number: 8,
                clip: "repo8",
                name: "Motion",
                repo: "motiondivision/motion",
                role: "Animation for React: springs, layout, gestures",
              },
              {
                number: 9,
                clip: "repo9",
                name: "Rive",
                repo: "rive-app/rive-wasm",
                role: "Play .riv files: interactive animation with state machines",
              },
              {
                number: 10,
                clip: "repo10",
                name: "dotLottie",
                repo: "LottieFiles/dotlottie-web",
                role: "Play Lottie animations (.lottie, .json) from After Effects",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 4: Video"
          durationInFrames={layer4.durationInFrames}
        >
          <LayerScene
            layer={4}
            title="Video"
            summary="Tools for building video with code"
            color={COLORS.video}
            introClip="layer4"
            starts={layer4.starts}
            repos={[
              {
                number: 11,
                clip: "repo11",
                name: "Remotion",
                repo: "remotion-dev/remotion",
                role: "Write video in React, preview in the Studio, render to MP4",
              },
              {
                number: 12,
                clip: "repo12",
                name: "Motion Canvas",
                repo: "motion-canvas/motion-canvas",
                role: "Video in TypeScript with generators, great for explainers",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 5: 3D"
          durationInFrames={layer5.durationInFrames}
        >
          <LayerScene
            layer={5}
            title="3D"
            summary="Bring three-dimensional space into the video"
            color={COLORS.three}
            introClip="layer5"
            starts={layer5.starts}
            repos={[
              {
                number: 13,
                clip: "repo13",
                name: "Three.js",
                repo: "mrdoob/three.js",
                role: "WebGL 3D engine: models, lights, cameras",
              },
              {
                number: 14,
                clip: "repo14",
                name: "React Three Fiber",
                repo: "pmndrs/react-three-fiber",
                role: "Write Three.js scenes as React components",
              },
              {
                number: 15,
                clip: "repo15",
                name: "Drei",
                repo: "pmndrs/drei",
                role: "Ready-made helpers: 3D text, environments, camera controls",
              },
              {
                number: 16,
                clip: "repo16",
                name: "React Three Rapier",
                repo: "pmndrs/react-three-rapier",
                role: "Physics: falling, collisions, gravity",
              },
              {
                number: 17,
                clip: "repo17",
                name: "React Postprocessing",
                repo: "pmndrs/react-postprocessing",
                role: "3D post effects: bloom, depth of field, film grain",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 6: Audio & publishing"
          durationInFrames={layer6.durationInFrames}
        >
          <LayerScene
            layer={6}
            title="Audio & publishing"
            summary="Sound, media processing and the final file"
            color={COLORS.audio}
            introClip="layer6"
            starts={layer6.starts}
            repos={[
              {
                number: 18,
                clip: "repo18",
                name: "Howler.js",
                repo: "goldfire/howler.js",
                role: "Play audio on the web and in interactive players",
              },
              {
                number: 19,
                clip: "repo19",
                name: "Mediabunny",
                repo: "Vanilagy/mediabunny",
                role: "Read, write and convert video and audio in JavaScript",
              },
              {
                number: 20,
                clip: "repo20",
                name: "FFmpeg",
                repo: "FFmpeg/FFmpeg",
                role: "Cut, join, compress, convert: the final finishing step",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Workflow"
          durationInFrames={workflow.durationInFrames}
        >
          <GuideWorkflow starts={workflow.starts} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Terminal"
          durationInFrames={terminal.durationInFrames}
        >
          <GuideTerminal starts={terminal.starts} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Outro"
          durationInFrames={outro.durationInFrames}
        >
          <GuideOutro voiceAt={outro.starts.outro} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};
