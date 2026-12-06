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
import { CONTENT, type Lang } from "./content";
import { SceneWhoosh, SFX, Voice } from "./sounds";
import { clamp, COLORS } from "./theme";
import type { ClipId } from "./timing";

const STEPS: readonly { letter: string; clip: ClipId; color: string }[] = [
  { letter: "A", clip: "stepA", color: COLORS.skills },
  { letter: "B", clip: "stepB", color: COLORS.video },
  { letter: "C", clip: "stepC", color: COLORS.design },
  { letter: "D", clip: "stepD", color: COLORS.animation },
  { letter: "E", clip: "stepE", color: COLORS.three },
  { letter: "Z", clip: "stepZ", color: COLORS.audio },
];

type Step = (typeof STEPS)[number] & { title: string; detail: string };

const StepRow = ({
  lang,
  start,
  step,
}: {
  readonly lang: Lang;
  readonly start: number;
  readonly step: Step;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = interpolate(frame, [start, start + 0.3 * fps], [0, 1], clamp);

  return (
    <>
      <Audio
        name={`Step ${step.letter}`}
        src={SFX.popHigh}
        from={start}
        volume={0.45}
      />
      <Voice lang={lang} id={step.clip} at={start} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 34,
          opacity: interpolate(active, [0, 1], [0.15, 1]),
          translate: interpolate(
            frame,
            [start, start + 0.6 * fps],
            ["40px 0px", "0px 0px"],
            { ...clamp, easing: Easing.spring({ damping: 200 }) },
          ),
        }}
      >
        <div
          style={{
            flexShrink: 0,
            width: 92,
            height: 92,
            borderRadius: 22,
            backgroundColor: step.color,
            color: COLORS.bg,
            fontFamily,
            fontWeight: 800,
            fontSize: 52,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {step.letter}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              fontFamily,
              fontWeight: 700,
              fontSize: 48,
              color: COLORS.text,
            }}
          >
            {step.title}
          </div>
          <div
            style={{
              fontFamily,
              fontSize: 34,
              color: COLORS.muted,
              marginTop: 2,
            }}
          >
            {step.detail}
          </div>
        </div>
      </div>
    </>
  );
};

export const GuideWorkflow = ({
  lang,
  starts,
}: {
  readonly lang: Lang;
  readonly starts: Record<string, number>;
}) => {
  const text = CONTENT[lang].workflow;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        padding: "80px 200px",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <SceneWhoosh />
      <Voice lang={lang} id="workflow" at={starts.workflow} />
      <Interactive.Div
        name="Heading"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 96,
          color: COLORS.text,
          marginBottom: 50,
          opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], clamp),
        }}
      >
        {text.heading}
      </Interactive.Div>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {STEPS.map((step, i) => (
          <StepRow
            key={step.letter}
            lang={lang}
            start={starts[step.clip]}
            step={{ ...step, ...text.steps[i] }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
