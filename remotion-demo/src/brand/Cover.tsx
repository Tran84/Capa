import { AbsoluteFill } from "remotion";
import { fontFamily } from "../fonts";
import { COLORS } from "../guide/theme";
import { RING_COLORS, RingLogo } from "./Avatar";

// Facebook page cover, 1640×624.
// On the phone app only about x 365–1305 shows, and the profile picture covers the bottom centre
// (a circle of radius ~200 around x 820, y 500). So the name and tagline sit in the top band,
// the topics sit in two columns either side of the picture, and the middle bottom stays empty.
const LEFT_TOPICS = ["Làm video bằng AI", "Tự động hóa"];
const RIGHT_TOPICS = ["Đánh giá công cụ", "Prompt miễn phí"];

const SideArcs = ({ side }: { readonly side: "left" | "right" }) => {
  const cx = side === "left" ? -250 : 1890;
  return (
    <svg width={1640} height={624} style={{ position: "absolute", inset: 0 }}>
      {RING_COLORS.map((color, i) => (
        <circle key={color} cx={cx} cy={312} r={260 + i * 46} stroke={color} strokeWidth={14} fill="none" opacity={0.6 - i * 0.07} />
      ))}
    </svg>
  );
};

const Topic = ({ text, color }: { readonly text: string; readonly color: string }) => (
  <div
    style={{
      color: COLORS.text,
      fontSize: 22,
      fontWeight: 700,
      padding: "8px 18px",
      borderRadius: 999,
      backgroundColor: COLORS.card,
      border: `2px solid ${color}`,
      whiteSpace: "nowrap",
    }}
  >
    {text}
  </div>
);

const TopicColumn = ({ topics, colors, side }: { readonly topics: string[]; readonly colors: string[]; readonly side: "left" | "right" }) => (
  <div
    style={{
      position: "absolute",
      top: 340,
      ...(side === "left" ? { right: 1640 - 628 } : { left: 1012 }),
      display: "flex",
      flexDirection: "column",
      alignItems: side === "left" ? "flex-end" : "flex-start",
      gap: 14,
    }}
  >
    {topics.map((t, i) => (
      <Topic key={t} text={t} color={colors[i]} />
    ))}
  </div>
);

export const FacebookCover = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
    <AbsoluteFill
      style={{ backgroundImage: `radial-gradient(${COLORS.card} 2px, transparent 2px)`, backgroundSize: "28px 28px", opacity: 0.9 }}
    />
    <SideArcs side="left" />
    <SideArcs side="right" />
    <div style={{ position: "absolute", top: 52, left: 0, right: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <RingLogo size={124} />
        <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 112, letterSpacing: -3, lineHeight: 1 }}>
          Capo <span style={{ color: COLORS.skills }}>AI</span>
        </div>
      </div>
      <div style={{ color: COLORS.muted, fontSize: 40, fontWeight: 700 }}>Dùng AI làm việc thông minh hơn</div>
    </div>
    <TopicColumn side="left" topics={LEFT_TOPICS} colors={[RING_COLORS[1], RING_COLORS[2]]} />
    <TopicColumn side="right" topics={RIGHT_TOPICS} colors={[RING_COLORS[3], RING_COLORS[4]]} />
  </AbsoluteFill>
);
