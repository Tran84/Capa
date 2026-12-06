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
import type { Lang } from "./content";
import { CONTENT } from "./content";
import { SFX, Voice } from "./sounds";
import { clamp, COLORS } from "./theme";

const STRIPES = [
  COLORS.skills,
  COLORS.design,
  COLORS.animation,
  COLORS.video,
  COLORS.three,
  COLORS.audio,
];

export const GuideIntro = ({
  lang,
  voiceAt,
}: {
  readonly lang: Lang;
  readonly voiceAt: number;
}) => {
  const text = CONTENT[lang].intro;
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <Audio name="Riser" src={SFX.riser} volume={0.6} />
      <Voice lang={lang} id="intro" at={voiceAt} />
      <div style={{ display: "flex", gap: 14, marginBottom: 56 }}>
        {STRIPES.map((color, i) => (
          <div
            key={color}
            style={{
              width: 90,
              height: 14,
              borderRadius: 7,
              backgroundColor: color,
              scale: interpolate(frame, [i * 3, i * 3 + 0.5 * fps], [0, 1], {
                ...clamp,
                easing: Easing.bezier(0.16, 1, 0.3, 1),
              }),
            }}
          />
        ))}
      </div>
      <Interactive.Div
        name="Kicker"
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 44,
          letterSpacing: 6,
          color: COLORS.skills,
          opacity: interpolate(frame, [0.3 * fps, 0.8 * fps], [0, 1], clamp),
        }}
      >
        {text.kicker}
      </Interactive.Div>
      <Interactive.Div
        name="Title"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 132,
          lineHeight: 1.08,
          color: COLORS.text,
          textAlign: "center",
          marginTop: 24,
          opacity: interpolate(frame, [0.5 * fps, 1.1 * fps], [0, 1], clamp),
          translate: interpolate(
            frame,
            [0.5 * fps, 1.5 * fps],
            ["0px 70px", "0px 0px"],
            { ...clamp, easing: Easing.spring({ damping: 200 }) },
          ),
        }}
      >
        {text.titleTop}
        <br />
        {text.titleBottom}
      </Interactive.Div>
      <Interactive.Div
        name="Subtitle"
        style={{
          fontFamily,
          fontWeight: 400,
          fontSize: 54,
          color: COLORS.muted,
          marginTop: 40,
          opacity: interpolate(frame, [1.4 * fps, 2 * fps], [0, 1], clamp),
        }}
      >
        {text.subtitle}
      </Interactive.Div>
    </AbsoluteFill>
  );
};
