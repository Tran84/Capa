import { Audio } from "@remotion/media";
import { AbsoluteFill, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { fontFamily } from "../fonts";
import { SFX } from "../guide/sounds";
import { clamp } from "../guide/theme";
import narration from "./narration.json";
import { type ClipId, clipFrames, type Starts } from "./timing";

export const C = {
  bg: "#9c4327",
  bgDeep: "#7d3119",
  screen: "#f9f9f7",
  claude: "#efefeb",
  minh: "#d2e1f8",
  ink: "#141413",
  soft: "#6b6a64",
  line: "#dcdbd5",
  ok: "#1d7a4c",
  okBg: "#d5efdf",
  bad: "#c0341d",
  badBg: "#fbdcd5",
  sun: "#ffd9a0",
};

export const useIn = (at: number, damping = 18) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping } });
};

export const Pop = ({ at, high = false }: { readonly at: number; readonly high?: boolean }) => (
  <Audio name="Pop" src={high ? SFX.popHigh : SFX.pop} from={at} volume={0.22} />
);

export const Voices = ({ starts }: { readonly starts: Starts }) =>
  (Object.entries(starts) as [ClipId, number][]).map(([id, at]) => (
    <Audio key={id} name={`Voice: ${id}`} src={staticFile(`audio/voice-english-tutor/${id}.wav`)} from={at} volume={0.95} />
  ));

const useSpeaking = (starts: Starts, match: (id: ClipId) => boolean) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (Object.entries(starts) as [ClipId, number][]).some(
    ([id, at]) => match(id) && frame >= at && frame < at + clipFrames(id, fps),
  );
};
const isClaude = (id: ClipId) => /^(c|a|h2)/.test(id);
const isMinh = (id: ClipId) => /^(m|h1)/.test(id);
const isNarrator = (id: ClipId) => id.startsWith("n");

// Icons drawn as strokes, 48×48.
const Icon = ({ d, size = 44, color = C.ink }: { readonly d: string; readonly size?: number; readonly color?: string }) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke={color} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
export const ICONS = {
  mic: "M24 6a6 6 0 0 1 6 6v11a6 6 0 0 1-12 0V12a6 6 0 0 1 6-6ZM11 22a13 13 0 0 0 26 0M24 35v7",
  plus: "M24 10v28M10 24h28",
  menu: "M10 14h28M10 24h18M10 34h24",
  up: "M24 39V10M12 21 24 9l12 12",
  check: "M10 25l9 9 19-21",
  chat: "M8 10h32v22H22l-9 8v-8H8Z",
  fix: "M9 39l3-11L32 8l8 8-20 20ZM27 13l8 8",
  road: "M10 40c0-12 28-8 28-19S14 18 14 8",
  cal: "M8 12h32v28H8ZM8 21h32M16 7v9M32 7v9",
  stop: "M15 15h18v18H15Z",
};
export { Icon };

export const Wave = ({ size = 40, color = C.ink, live = false }: { readonly size?: number; readonly color?: string; readonly live?: boolean }) => {
  const frame = useCurrentFrame();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" stroke={color} strokeWidth={3.6} strokeLinecap="round" style={{ flexShrink: 0 }}>
      {[4, 9, 16, 9, 4].map((h, i) => {
        const k = live ? 0.55 + 0.6 * Math.abs(Math.sin(frame * 0.33 + i * 1.3)) : 1;
        return <path key={i} d={`M${8 + i * 8} ${24 - h * k}V${24 + h * k}`} />;
      })}
    </svg>
  );
};

// Static backdrop, headline, phone with the simulated chat, and the narrator's subtitles.
export const Stage = ({
  title,
  starts,
  bar = "idle",
  input,
  micOn = false,
  waveTap,
  captions = true,
  children,
}: {
  readonly title: string;
  readonly starts: Starts;
  readonly bar?: "idle" | "call";
  readonly input?: React.ReactNode;
  readonly micOn?: boolean;
  readonly waveTap?: number;
  readonly captions?: boolean;
  readonly children: React.ReactNode;
}) => (
  <AbsoluteFill style={{ backgroundColor: C.bg, fontFamily, color: C.ink }}>
    <AbsoluteFill style={{ background: `linear-gradient(${C.bg} 30%, ${C.bgDeep})` }} />
    <div style={{ position: "absolute", top: 118, width: "100%", textAlign: "center", fontSize: 28, color: "#ffe9dd" }}>
      Giao diện minh họa, giọng đọc lồng tiếng
    </div>
    <Headline text={title} />
    <div
      style={{
        position: "absolute",
        left: 120,
        top: 316,
        width: 840,
        height: 1150,
        borderRadius: 72,
        backgroundColor: C.screen,
        border: `12px solid ${C.ink}`,
        boxSizing: "border-box",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "26px 28px 14px" }}>
        <Round>
          <Icon d={ICONS.menu} size={38} />
        </Round>
        <div style={{ border: `2px solid ${C.line}`, borderRadius: 40, padding: "15px 34px", fontWeight: 700, fontSize: 32, backgroundColor: "#fff" }}>
          Gia sư tiếng Anh
        </div>
        <div style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: C.minh, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32, fontWeight: 700 }}>
          M
        </div>
      </div>
      <div style={{ flex: 1, minHeight: 0, padding: "0 28px", display: "flex", flexDirection: "column", overflow: "hidden" }}>{children}</div>
      {bar === "call" ? <CallBar starts={starts} /> : <InputBar input={input} micOn={micOn} waveTap={waveTap} />}
    </div>
    {captions ? <Caption starts={starts} /> : null}
    <Voices starts={starts} />
  </AbsoluteFill>
);

const Headline = ({ text }: { readonly text: string }) => (
  <div style={{ position: "absolute", top: 168, left: 60, right: 60, height: 130, display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 800, fontSize: 70, letterSpacing: -1.5, textAlign: "center", lineHeight: 1.05 }}>
    {text}
  </div>
);

const Round = ({ children }: { readonly children: React.ReactNode }) => (
  <div style={{ width: 72, height: 72, borderRadius: 36, border: `2px solid ${C.line}`, backgroundColor: "#fff", display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
    {children}
  </div>
);

const InputBar = ({ input, micOn, waveTap }: { readonly input?: React.ReactNode; readonly micOn: boolean; readonly waveTap?: number }) => (
  <div style={{ margin: "14px 28px 30px", minHeight: 92, borderRadius: 46, border: `2px solid ${C.line}`, backgroundColor: "#fff", display: "flex", alignItems: "flex-end", gap: 14, padding: "10px 10px 10px 24px", boxSizing: "border-box" }}>
    <div style={{ height: 68, display: "flex", alignItems: "center" }}>
      <Icon d={ICONS.plus} size={38} />
    </div>
    <div style={{ flex: 1, fontSize: 34, lineHeight: 1.32, padding: "11px 0", color: input ? C.ink : C.soft }}>{input || "Nhắn tin"}</div>
    <div style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: micOn ? C.minh : "transparent", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {micOn ? <Wave live /> : <Icon d={ICONS.mic} />}
    </div>
    <div style={{ position: "relative", width: 68, height: 68, borderRadius: 34, backgroundColor: C.ink, display: "flex", alignItems: "center", justifyContent: "center" }}>
      {input ? <Icon d={ICONS.up} color="#fff" size={38} /> : <Wave color="#fff" />}
      {waveTap === undefined ? null : <Tap at={waveTap} />}
    </div>
  </div>
);

const CallBar = ({ starts }: { readonly starts: Starts }) => {
  const claude = useSpeaking(starts, isClaude);
  const minh = useSpeaking(starts, isMinh);
  return (
    <div style={{ margin: "14px 28px 30px", height: 92, borderRadius: 46, backgroundColor: claude ? C.ink : minh ? C.minh : "#e7e6e0", color: claude ? "#fff" : C.ink, display: "flex", alignItems: "center", gap: 20, padding: "0 12px 0 32px" }}>
      <Wave size={52} live={claude || minh} color={claude ? "#fff" : C.ink} />
      <div style={{ flex: 1, fontSize: 34, fontWeight: 700 }}>{claude ? "Claude đang nói" : minh ? "Minh đang nói" : "Đang nghe"}</div>
      <div style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: "#fff", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon d={ICONS.stop} size={40} />
      </div>
    </div>
  );
};

// A finger tap: a ring that closes in and pulses out.
export const Tap = ({ at }: { readonly at: number }) => {
  const frame = useCurrentFrame();
  const f = frame - at;
  if (f < -8 || f > 16) return null;
  const scale = interpolate(f, [-8, 0, 16], [1.7, 0.95, 2.1], clamp);
  const opacity = interpolate(f, [-8, -2, 4, 16], [0, 1, 1, 0], clamp);
  return <div style={{ position: "absolute", inset: 0, borderRadius: 60, border: `7px solid ${C.bg}`, scale: `${scale}`, opacity }} />;
};

const Caption = ({ starts }: { readonly starts: Starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const active = (Object.entries(starts) as [ClipId, number][]).find(
    ([id, at]) => isNarrator(id) && frame >= at - 3 && frame < at + clipFrames(id, fps) + 9,
  );
  if (!active) return null;
  const [id, at] = active;
  // Long lines are shown one sentence (or half) at a time, split by share of characters.
  const parts = splitCaption(narration[id]);
  const total = parts.join("").length;
  const p = ((frame - at) / clipFrames(id, fps)) * total;
  let acc = 0;
  const part = parts.find((x) => (acc += x.length) > p) ?? parts[parts.length - 1];
  return (
    <div style={{ position: "absolute", top: 1484, left: 70, right: 70, display: "flex", justifyContent: "center" }}>
      <div style={{ backgroundColor: "#fff", borderRadius: 26, padding: "14px 28px", fontSize: 38, fontWeight: 700, lineHeight: 1.25, textAlign: "center", textWrap: "balance" }}>
        {part.trim().replace(/^./, (c) => c.toUpperCase())}
      </div>
    </div>
  );
};

const splitCaption = (text: string) => {
  const out: string[] = [];
  for (const chunk of text.split(/(?<=[.:!])\s+/)) {
    if (chunk.length > 74) out.push(...chunk.split(/(?<=học,)\s+/));
    else out.push(chunk);
  }
  return out;
};

// Chat area pinned to the bottom, so new messages push the older ones up like in a real chat.
export const Chat = ({ children }: { readonly children: React.ReactNode }) => (
  <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", justifyContent: "flex-end", maskImage: "linear-gradient(transparent, #000 60px)" }}>
    {children}
  </div>
);

// Small grey line between messages, like a call or date marker.
export const Divider = ({ at, children }: { readonly at: number; readonly children: React.ReactNode }) => (
  <Rise at={at} style={{ flexShrink: 0, textAlign: "center", fontSize: 28, fontWeight: 700, color: C.soft, paddingTop: 20 }}>
    {children}
  </Rise>
);

export const Msg = ({
  at,
  who,
  voice = false,
  tight = false,
  pop = true,
  big = false,
  children,
}: {
  readonly at: number;
  readonly who: "claude" | "minh";
  readonly voice?: boolean;
  readonly tight?: boolean;
  readonly pop?: boolean;
  readonly big?: boolean;
  readonly children: React.ReactNode;
}) => {
  const t = useIn(at, 200);
  const mine = who === "minh";
  return (
    <>
      <div style={{ display: "grid", gridTemplateRows: `${Math.min(1, t)}fr`, flexShrink: 0 }}>
        <div style={{ minHeight: 0, overflow: "hidden" }}>
          <div style={{ paddingTop: tight ? 8 : 24, display: "flex", justifyContent: mine ? "flex-end" : "flex-start", opacity: t }}>
            <div
              style={{
                maxWidth: "90%",
                backgroundColor: mine ? C.minh : C.claude,
                borderRadius: 34,
                borderBottomRightRadius: mine ? 8 : 34,
                padding: "20px 28px",
                fontSize: big ? 50 : 38,
                lineHeight: 1.34,
                display: "flex",
                gap: 14,
              }}
            >
              {voice ? (
                <div style={{ paddingTop: big ? 11 : 7 }}>
                  <Wave size={big ? 46 : 36} />
                </div>
              ) : null}
              <div style={{ textWrap: "pretty" }}>{children}</div>
            </div>
          </div>
        </div>
      </div>
      {pop ? <Pop at={at} high={mine} /> : null}
    </>
  );
};

// A word that turns red (wrong) or green (right) at a given frame.
export const Mark = ({ at, tone, children }: { readonly at: number; readonly tone: "ok" | "bad"; readonly children: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const on = frame >= at;
  return (
    <span
      style={{
        fontWeight: 700,
        borderRadius: 10,
        padding: "2px 8px",
        margin: "0 -2px",
        backgroundColor: on ? (tone === "ok" ? C.okBg : C.badBg) : "transparent",
        color: on ? (tone === "ok" ? C.ok : C.bad) : "inherit",
        textDecoration: on && tone === "bad" ? "line-through" : "none",
        boxDecorationBreak: "clone",
        WebkitBoxDecorationBreak: "clone",
      }}
    >
      {children}
    </span>
  );
};

export const Rise = ({ at, children, style }: { readonly at: number; readonly children: React.ReactNode; readonly style?: React.CSSProperties }) => {
  const t = useIn(at);
  return <div style={{ opacity: Math.min(1, t), translate: `0 ${(1 - t) * 36}px`, ...style }}>{children}</div>;
};
