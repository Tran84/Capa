import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily, monoFamily } from "../fonts";
import { CONTENT, type Lang } from "./content";
import { SceneWhoosh, SFX, Voice } from "./sounds";
import { clamp, COLORS } from "./theme";
import { CHARS_PER_SECOND, TERMINAL_LINES } from "./timing";

const TerminalLine = ({
  lang,
  start,
  line,
  note,
}: {
  readonly lang: Lang;
  readonly start: number;
  readonly line: (typeof TERMINAL_LINES)[number];
  readonly note: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const typingFrames = Math.round((line.cmd.length / CHARS_PER_SECOND) * fps);
  const typed = Math.floor(
    interpolate(
      frame,
      [start, start + typingFrames],
      [0, line.cmd.length],
      clamp,
    ),
  );
  const typing = frame >= start && typed < line.cmd.length;

  return (
    <>
      <Audio
        name={`Typing ${line.clip}`}
        src={SFX.typing}
        from={start}
        durationInFrames={typingFrames}
        volume={0.6}
      />
      <Voice lang={lang} id={line.clip} at={start} />
      {frame < start ? null : (
        <div style={{ fontFamily: monoFamily, fontSize: 40, lineHeight: 1.5 }}>
          <span style={{ color: COLORS.animation }}>$ </span>
          <span style={{ color: COLORS.text }}>{line.cmd.slice(0, typed)}</span>
          {typing ? <span style={{ color: COLORS.text }}>▌</span> : null}
          <div
            style={{
              color: COLORS.dim,
              fontSize: 32,
              opacity: interpolate(
                frame,
                [start + typingFrames, start + typingFrames + 0.3 * fps],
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

export const GuideTerminal = ({
  lang,
  starts,
}: {
  readonly lang: Lang;
  readonly starts: Record<string, number>;
}) => {
  const text = CONTENT[lang].terminal;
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
      <Voice lang={lang} id="terminal" at={starts.terminal} />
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
        {text.heading}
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
          {TERMINAL_LINES.map((line, i) => (
            <TerminalLine
              key={line.clip}
              lang={lang}
              start={starts[line.clip]}
              line={line}
              note={text.notes[i]}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
