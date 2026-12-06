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

const STEPS = [
  {
    letter: "A",
    title: "Nạp skill",
    detail: "Remotion, Motion, GSAP skills dạy Claude quy tắc làm video",
    color: COLORS.skills,
  },
  {
    letter: "B",
    title: "Tạo dự án",
    detail: "npx create-video: khung React có sẵn Remotion",
    color: COLORS.video,
  },
  {
    letter: "C",
    title: "Chuẩn bị tài sản",
    detail: "SVGO tối ưu SVG, Satori dựng ảnh, Rive & Lottie cho hoạt hình",
    color: COLORS.design,
  },
  {
    letter: "D",
    title: "Viết cảnh bằng React",
    detail: "GSAP, Anime.js, Motion điều khiển theo frame; Three.js cho 3D",
    color: COLORS.animation,
  },
  {
    letter: "E",
    title: "Xem trước & sửa",
    detail: "Remotion Studio: chỉnh chữ, màu, thời lượng trực tiếp",
    color: COLORS.three,
  },
  {
    letter: "Z",
    title: "Render & hậu kỳ",
    detail: "remotion render → FFmpeg, Mediabunny nén và chuyển định dạng",
    color: COLORS.audio,
  },
];

const StepRow = ({
  index,
  step,
}: {
  readonly index: number;
  readonly step: (typeof STEPS)[number];
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 0.8 * fps + index * 0.9 * fps;
  const active = interpolate(frame, [start, start + 0.3 * fps], [0, 1], clamp);

  return (
    <>
      <Audio
        name={`Step ${step.letter}`}
        src={SFX.popHigh}
        from={Math.round(start)}
        volume={0.6}
      />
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

export const GuideWorkflow = () => {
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
        Quy trình từ A tới Z
      </Interactive.Div>
      <div style={{ display: "flex", flexDirection: "column", gap: 30 }}>
        {STEPS.map((step, i) => (
          <StepRow key={step.letter} index={i} step={step} />
        ))}
      </div>
    </AbsoluteFill>
  );
};
