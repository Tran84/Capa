import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";
import { SceneWhoosh, SFX, Voice } from "./sounds";
import { clamp, COLORS } from "./theme";

const STAGES = [
  { label: "Skills", note: "Teach the agent", color: COLORS.skills },
  { label: "Design", note: "SVG & images", color: COLORS.design },
  { label: "Animation", note: "Motion", color: COLORS.animation },
  { label: "Video", note: "Scenes", color: COLORS.video },
  { label: "3D", note: "Space", color: COLORS.three },
  { label: "Audio", note: "& publishing", color: COLORS.audio },
];

const NODE = 230;
const GAP = 60;
const ROW_WIDTH = STAGES.length * NODE + (STAGES.length - 1) * GAP;

type Props = {
  readonly voiceAt: number;
  readonly voiceFrames: number;
  readonly captionAt: number;
};

export const GuidePipeline = ({ voiceAt, voiceFrames, captionAt }: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // The narration names the six layers in the second half of its sentence.
  const nodeStart = (i: number) =>
    Math.round(voiceAt + voiceFrames * (0.45 + i * 0.09));

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <SceneWhoosh />
      <Voice id="pipeline" at={voiceAt} />
      <Voice id="pipeline-caption" at={captionAt} />
      {STAGES.map((stage, i) => (
        <Audio
          key={stage.label}
          name={`Pop ${stage.label}`}
          src={SFX.popHigh}
          from={nodeStart(i)}
          volume={0.45}
        />
      ))}
      <Interactive.Div
        name="Heading"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 96,
          color: COLORS.text,
          opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], clamp),
        }}
      >
        The big picture
      </Interactive.Div>
      <Interactive.Div
        name="Subheading"
        style={{
          fontFamily,
          fontSize: 46,
          color: COLORS.muted,
          marginTop: 16,
          marginBottom: 90,
          opacity: interpolate(frame, [0.3 * fps, 0.8 * fps], [0, 1], clamp),
        }}
      >
        6 layers, each handling one step of the pipeline
      </Interactive.Div>
      <div style={{ position: "relative", width: ROW_WIDTH, height: NODE }}>
        <div
          style={{
            position: "absolute",
            top: NODE / 2 - 4,
            left: NODE / 2,
            height: 8,
            borderRadius: 4,
            backgroundColor: "#2a3756",
            width: interpolate(
              frame,
              [nodeStart(0), nodeStart(STAGES.length - 1)],
              [0, ROW_WIDTH - NODE],
              { ...clamp, easing: Easing.inOut(Easing.cubic) },
            ),
          }}
        />
        <div
          style={{ position: "absolute", inset: 0, display: "flex", gap: GAP }}
        >
          {STAGES.map((stage, i) => (
            <div
              key={stage.label}
              style={{
                width: NODE,
                height: NODE,
                borderRadius: NODE / 2,
                backgroundColor: COLORS.card,
                border: `8px solid ${stage.color}`,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                scale: interpolate(
                  frame,
                  [nodeStart(i), nodeStart(i) + 0.5 * fps],
                  [0, 1],
                  {
                    ...clamp,
                    easing: Easing.spring({ damping: 14 }),
                    output: "perceptual-scale",
                  },
                ),
              }}
            >
              <div
                style={{
                  fontFamily,
                  fontWeight: 800,
                  fontSize: 36,
                  color: COLORS.text,
                }}
              >
                {stage.label}
              </div>
              <div
                style={{
                  fontFamily,
                  fontSize: 26,
                  color: COLORS.muted,
                  marginTop: 6,
                }}
              >
                {stage.note}
              </div>
            </div>
          ))}
        </div>
      </div>
      <Interactive.Div
        name="Caption"
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 50,
          color: COLORS.design,
          marginTop: 100,
          opacity: interpolate(
            frame,
            [captionAt, captionAt + 0.5 * fps],
            [0, 1],
            clamp,
          ),
        }}
      >
        Agent reads skills → writes React → renders MP4
      </Interactive.Div>
    </AbsoluteFill>
  );
};
