import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { fontFamily } from "../fonts";
import { SFX } from "./sounds";
import { clamp, COLORS } from "./theme";

const STRIPES = [
  COLORS.skills,
  COLORS.design,
  COLORS.animation,
  COLORS.video,
  COLORS.three,
  COLORS.audio,
];

export const GuideIntro = () => {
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
      <Audio name="Riser" src={SFX.riser} volume={0.8} />
      <Audio
        name="Title chime"
        src={SFX.chime}
        from={Math.round(0.5 * fps)}
        volume={0.3}
      />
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
        VIDEO HƯỚNG DẪN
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
        20 repo GitHub
        <br />
        để Claude tự làm video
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
        Từ A tới Z: kịch bản → chuyển động → 3D → âm thanh → MP4
      </Interactive.Div>
    </AbsoluteFill>
  );
};
