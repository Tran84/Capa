import { Audio } from "@remotion/media";
import { AbsoluteFill, Interactive, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../fonts";
import { SFX } from "../guide/sounds";
import { COLORS } from "../guide/theme";
import type { TutorClip } from "./timing";

// Shared pieces of the vertical tutor video. Content stays inside TikTok's safe area.
export const SAFE = { top: 120, bottom: 380, left: 60, right: 140 };
export const ACCENT = COLORS.skills;
export const OK = COLORS.animation;
export const WRONG = "#ff4d5e";

export type Starts = Record<string, number>;

export const useIn = (at: number, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping } });
};

// Seconds into a clip, as a frame number: lets a cue land on the word that names it.
export const useAt = () => {
  const { fps } = useVideoConfig();
  return (start: number, seconds: number) => start + Math.round(seconds * fps);
};

export const Voice = ({ id, at }: { readonly id: TutorClip; readonly at: number }) => (
  <Audio name={`Voice: ${id}`} src={staticFile(`audio/voice-gia-su/${id}.wav`)} from={at} volume={0.85} />
);

export const Pop = ({ at, high = false }: { readonly at: number; readonly high?: boolean }) => (
  <Audio name="Pop" src={high ? SFX.popHigh : SFX.pop} from={at} volume={0.35} />
);

export const Frame = ({ children, gap = 28 }: { readonly children: React.ReactNode; readonly gap?: number }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
    <AbsoluteFill
      style={{ backgroundImage: `radial-gradient(${COLORS.card} 2px, transparent 2px)`, backgroundSize: "32px 32px", opacity: 0.7 }}
    />
    <div
      style={{
        position: "absolute",
        top: SAFE.top,
        bottom: SAFE.bottom,
        left: SAFE.left,
        right: SAFE.right,
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap,
      }}
    >
      {children}
    </div>
  </AbsoluteFill>
);

export const Appear = ({
  at,
  children,
  from = 30,
  style,
  name,
}: {
  readonly at: number;
  readonly children: React.ReactNode;
  readonly from?: number;
  readonly style?: React.CSSProperties;
  readonly name?: string;
}) => {
  const t = useIn(at);
  return (
    <Interactive.Div name={name ?? "Item"} style={{ opacity: t, translate: `0 ${(1 - t) * from}px`, ...style }}>
      {children}
    </Interactive.Div>
  );
};

export const StepHeader = ({ step, title, color = ACCENT }: { readonly step?: number; readonly title: string; readonly color?: string }) => {
  const t = useIn(0);
  return (
    <Interactive.Div name="Header" style={{ opacity: t, translate: `0 ${(1 - t) * 30}px`, display: "flex", flexDirection: "column", gap: 14 }}>
      {step ? (
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              style={{
                width: n === step ? 120 : 44,
                height: 44,
                borderRadius: 22,
                backgroundColor: n <= step ? color : COLORS.card,
                color: COLORS.bg,
                fontWeight: 800,
                fontSize: 26,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {n === step ? `BƯỚC ${n}` : ""}
            </div>
          ))}
        </div>
      ) : null}
      <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 80, lineHeight: 1.08 }}>{title}</div>
    </Interactive.Div>
  );
};

export const Card = ({
  children,
  color = COLORS.card,
  border,
  style,
}: {
  readonly children: React.ReactNode;
  readonly color?: string;
  readonly border?: string;
  readonly style?: React.CSSProperties;
}) => (
  <div
    style={{
      backgroundColor: color,
      borderRadius: 28,
      padding: "28px 32px",
      border: border ? `3px solid ${border}` : undefined,
      ...style,
    }}
  >
    {children}
  </div>
);

// One chat message. Claude on the left, the child on the right.
export const Bubble = ({
  at,
  who,
  children,
  tone,
}: {
  readonly at: number;
  readonly who: "claude" | "con";
  readonly children: React.ReactNode;
  readonly tone?: "ok" | "wrong";
}) => {
  const t = useIn(at, 15);
  const mine = who === "con";
  const border = tone === "ok" ? OK : tone === "wrong" ? WRONG : undefined;
  return (
    <div
      style={{
        opacity: t,
        scale: interpolate(t, [0, 1], [0.9, 1]),
        transformOrigin: mine ? "right bottom" : "left bottom",
        alignSelf: mine ? "flex-end" : "flex-start",
        maxWidth: "86%",
        display: "flex",
        flexDirection: "column",
        alignItems: mine ? "flex-end" : "flex-start",
        gap: 8,
      }}
    >
      <Pop at={at} high={mine} />
      <div style={{ color: COLORS.dim, fontSize: 24, fontWeight: 700 }}>{mine ? "Con" : "Claude"}</div>
      <div
        style={{
          backgroundColor: mine ? COLORS.video : COLORS.card,
          color: COLORS.text,
          fontSize: 42,
          lineHeight: 1.3,
          padding: "20px 26px",
          borderRadius: 28,
          borderBottomRightRadius: mine ? 8 : 28,
          borderBottomLeftRadius: mine ? 28 : 8,
          border: border ? `4px solid ${border}` : "4px solid transparent",
        }}
      >
        {children}
      </div>
    </div>
  );
};
