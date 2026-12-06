import { Audio } from "@remotion/media";
import {
  linearTiming,
  springTiming,
  TransitionSeries,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { interpolate, useVideoConfig } from "remotion";
import { CONTENT, type Lang, REPOS } from "./content";
import { GuideIntro } from "./IntroScene";
import { LayerScene, type Repo } from "./LayerScene";
import { GuideOutro } from "./OutroScene";
import { GuidePipeline } from "./PipelineScene";
import { SFX } from "./sounds";
import { GuideTerminal } from "./TerminalScene";
import { COLORS } from "./theme";
import {
  type ClipId,
  clipFrames,
  planFor,
  type SceneName,
  TRANSITION_FRAMES,
} from "./timing";
import { GuideWorkflow } from "./WorkflowScene";

const slideIn = slide({ direction: "from-right" });
const slideTiming = springTiming({
  config: { damping: 200 },
  durationInFrames: TRANSITION_FRAMES,
});
const fadeTiming = linearTiming({ durationInFrames: TRANSITION_FRAMES });

const MUSIC_VOLUME = 0.3; // kept low so the voice-over stays clear

const LAYER_COLORS = [
  COLORS.skills,
  COLORS.design,
  COLORS.animation,
  COLORS.video,
  COLORS.three,
  COLORS.audio,
];

export type RepoGuideProps = {
  readonly lang: Lang;
};

export const RepoGuide = ({ lang }: RepoGuideProps) => {
  const { fps, durationInFrames } = useVideoConfig();
  const text = CONTENT[lang];
  const plan = (scene: SceneName) => planFor(lang, scene, fps);

  const intro = plan("intro");
  const pipeline = plan("pipeline");
  const workflow = plan("workflow");
  const terminal = plan("terminal");
  const outro = plan("outro");

  const layers = text.layers.map((layer, i) => {
    const number = i + 1;
    const repos: Repo[] = REPOS.flatMap((r, index) =>
      r.layer === number
        ? [
            {
              number: index + 1,
              name: r.name,
              repo: r.repo,
              role: text.roles[index],
              clip: `repo${index + 1}` as ClipId,
            },
          ]
        : [],
    );
    return {
      ...layer,
      number,
      repos,
      plan: plan(`layer${number}` as SceneName),
    };
  });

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
          <GuideIntro lang={lang} voiceAt={intro.starts.intro} />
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
            lang={lang}
            voiceAt={pipeline.starts.pipeline}
            voiceFrames={clipFrames(lang, "pipeline", fps)}
            captionAt={pipeline.starts["pipeline-caption"]}
          />
        </TransitionSeries.Sequence>
        {/* The six layer scenes share one template and are generated from the content. */}
        {layers.flatMap((layer) => [
          <TransitionSeries.Transition
            key={`t${layer.number}`}
            presentation={slideIn}
            timing={slideTiming}
          />,
          <TransitionSeries.Sequence
            key={`s${layer.number}`}
            name={`Layer ${layer.number}: ${layer.title}`}
            durationInFrames={layer.plan.durationInFrames}
          >
            <LayerScene
              lang={lang}
              layerLabel={text.layerLabel}
              layer={layer.number}
              title={layer.title}
              summary={layer.summary}
              color={LAYER_COLORS[layer.number - 1]}
              introClip={`layer${layer.number}` as ClipId}
              starts={layer.plan.starts}
              repos={layer.repos}
            />
          </TransitionSeries.Sequence>,
        ])}
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Workflow"
          durationInFrames={workflow.durationInFrames}
        >
          <GuideWorkflow lang={lang} starts={workflow.starts} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Terminal"
          durationInFrames={terminal.durationInFrames}
        >
          <GuideTerminal lang={lang} starts={terminal.starts} />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence
          name="Outro"
          durationInFrames={outro.durationInFrames}
        >
          <GuideOutro lang={lang} voiceAt={outro.starts.outro} />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};
