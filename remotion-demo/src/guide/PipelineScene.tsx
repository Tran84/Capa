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
import { SceneWhoosh, SFX } from "./sounds";
import { clamp, COLORS } from "./theme";

const STAGES = [
  { label: "Skills", note: "Dạy agent", color: COLORS.skills },
  { label: "Design", note: "SVG & ảnh", color: COLORS.design },
  { label: "Animation", note: "Chuyển động", color: COLORS.animation },
  { label: "Video", note: "Dựng cảnh", color: COLORS.video },
  { label: "3D", note: "Không gian", color: COLORS.three },
  { label: "Âm thanh", note: "& xuất bản", color: COLORS.audio },
];

const NODE = 230;
const GAP = 60;
const ROW_WIDTH = STAGES.length * NODE + (STAGES.length - 1) * GAP;

export const GuidePipeline = () => {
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
      <SceneWhoosh />
      {STAGES.map((stage, i) => (
        <Audio
          key={stage.label}
          name={`Pop ${stage.label}`}
          src={SFX.popHigh}
          from={Math.round(0.6 * fps + i * 0.45 * fps)}
          volume={0.6}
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
        Bức tranh tổng thể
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
        6 lớp, mỗi lớp đảm nhận một khâu của quy trình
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
              [0.6 * fps, 3.2 * fps],
              [0, ROW_WIDTH - NODE],
              { ...clamp, easing: Easing.inOut(Easing.cubic) },
            ),
          }}
        />
        <div
          style={{ position: "absolute", inset: 0, display: "flex", gap: GAP }}
        >
          {STAGES.map((stage, i) => {
            const start = 0.6 * fps + i * 0.45 * fps;
            return (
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
                    [start, start + 0.5 * fps],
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
                    fontSize: 28,
                    color: COLORS.muted,
                    marginTop: 6,
                  }}
                >
                  {stage.note}
                </div>
              </div>
            );
          })}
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
          opacity: interpolate(frame, [3.4 * fps, 4 * fps], [0, 1], clamp),
        }}
      >
        Agent đọc skill → viết React → render ra MP4
      </Interactive.Div>
    </AbsoluteFill>
  );
};
