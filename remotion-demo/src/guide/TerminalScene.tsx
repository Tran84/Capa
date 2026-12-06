import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio } from "@remotion/media";
import { fontFamily, monoFamily } from "../fonts";
import { SceneWhoosh, SFX } from "./sounds";
import { clamp, COLORS } from "./theme";

const LINES = [
  { cmd: "npx create-video@latest --blank my-video", note: "# tạo dự án" },
  { cmd: "npm run dev", note: "# mở Studio để xem trước" },
  { cmd: "npx remotion render MyVideo out/video.mp4", note: "# xuất MP4" },
  {
    cmd: "ffmpeg -i out/video.mp4 -crf 23 out/final.mp4",
    note: "# nén bản cuối",
  },
];

const CHARS_PER_SECOND = 32;

const TerminalLine = ({
  index,
  cmd,
  note,
}: {
  readonly index: number;
  readonly cmd: string;
  readonly note: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 0.8 * fps + index * 1.6 * fps;
  const typed = Math.floor(
    interpolate(
      frame,
      [start, start + (cmd.length / CHARS_PER_SECOND) * fps],
      [0, cmd.length],
      clamp,
    ),
  );
  const typing = frame >= start && typed < cmd.length;

  const typingFrames = Math.round((cmd.length / CHARS_PER_SECOND) * fps);

  return (
    <>
      <Audio
        name={`Typing line ${index + 1}`}
        src={SFX.typing}
        from={Math.round(start)}
        durationInFrames={typingFrames}
        volume={0.8}
      />
      {frame < start ? null : (
        <div style={{ fontFamily: monoFamily, fontSize: 40, lineHeight: 1.5 }}>
          <span style={{ color: COLORS.animation }}>$ </span>
          <span style={{ color: COLORS.text }}>{cmd.slice(0, typed)}</span>
          {typing ? <span style={{ color: COLORS.text }}>▌</span> : null}
          <div
            style={{
              color: COLORS.dim,
              fontSize: 32,
              opacity: interpolate(
                frame,
                [
                  start + (cmd.length / CHARS_PER_SECOND) * fps,
                  start + (cmd.length / CHARS_PER_SECOND + 0.3) * fps,
                ],
                [0, 1],
                clamp,
              ),
            }}
          >
            {note}
          </div>
        </div>
      )}
    </>
  );
};

export const GuideTerminal = () => {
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
      <Interactive.Div
        name="Heading"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 88,
          color: COLORS.text,
          marginBottom: 50,
          opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], clamp),
        }}
      >
        4 lệnh là đủ
      </Interactive.Div>
      <div
        style={{
          width: 1500,
          height: 640,
          borderRadius: 28,
          backgroundColor: "#050a14",
          border: "2px solid #2a3756",
          overflow: "hidden",
          scale: interpolate(frame, [0, 0.6 * fps], [0.92, 1], {
            ...clamp,
            easing: Easing.bezier(0.16, 1, 0.3, 1),
          }),
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 14,
            padding: "22px 28px",
            backgroundColor: "#111a2e",
          }}
        >
          {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
            <div
              key={c}
              style={{
                width: 22,
                height: 22,
                borderRadius: 11,
                backgroundColor: c,
              }}
            />
          ))}
        </div>
        <div
          style={{
            padding: "30px 48px",
            display: "flex",
            flexDirection: "column",
            gap: 14,
          }}
        >
          {LINES.map((line, i) => (
            <TerminalLine
              key={line.cmd}
              index={i}
              cmd={line.cmd}
              note={line.note}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
