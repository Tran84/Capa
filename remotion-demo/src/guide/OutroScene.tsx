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

export const GuideOutro = ({ voiceAt }: { readonly voiceAt: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.design,
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <SceneWhoosh />
      <Audio
        name="Outro chime"
        src={SFX.chime}
        from={Math.round(0.2 * fps)}
        volume={0.6}
      />
      <Voice id="outro" at={voiceAt} />
      <Interactive.Div
        name="Headline"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 120,
          color: COLORS.bg,
          textAlign: "center",
          lineHeight: 1.1,
          scale: interpolate(frame, [0, 0.8 * fps], [0.6, 1], {
            ...clamp,
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(frame, [0, 0.3 * fps], [0, 1], clamp),
        }}
      >
        One prompt.
        <br />
        One finished video.
      </Interactive.Div>
      <Interactive.Div
        name="Stats"
        style={{
          fontFamily,
          fontWeight: 700,
          fontSize: 52,
          color: "#3a2a20",
          marginTop: 50,
          opacity: interpolate(frame, [0.7 * fps, 1.2 * fps], [0, 1], clamp),
        }}
      >
        20 repos · 6 layers · 1 render command
      </Interactive.Div>
      <Interactive.Div
        name="Credit"
        style={{
          fontFamily,
          fontSize: 36,
          color: "#3a2a20",
          marginTop: 24,
          opacity: interpolate(frame, [1.1 * fps, 1.6 * fps], [0, 1], clamp),
        }}
      >
        github.com/Tran84 · Made with Remotion · Voice: Piper LibriTTS (CC BY
        4.0)
      </Interactive.Div>
    </AbsoluteFill>
  );
};
