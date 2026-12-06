import { AbsoluteFill } from "remotion";
import { fontFamily } from "../fonts";
import { COLORS } from "../guide/theme";
import { RING_COLORS, RingLogo } from "./Avatar";

// Facebook page cover, 1640×624. Phones show only the middle (about 1100 px wide), so the
// name and tagline stay centred; the coloured arcs at the sides are decoration that may be cut.
const TOPICS = ["Làm video bằng AI", "Tự động hóa", "Đánh giá công cụ", "Skill & prompt miễn phí"];

const SideArcs = ({ side }: { readonly side: "left" | "right" }) => {
  const cx = side === "left" ? -250 : 1890;
  return (
    <svg width={1640} height={624} style={{ position: "absolute", inset: 0 }}>
      {RING_COLORS.map((color, i) => {
        const r = 260 + i * 46;
        return (
          <circle key={color} cx={cx} cy={312} r={r} stroke={color} strokeWidth={14} fill="none" opacity={0.6 - i * 0.07} />
        );
      })}
    </svg>
  );
};

export const FacebookCover = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
    <AbsoluteFill
      style={{
        backgroundImage: `radial-gradient(${COLORS.card} 2px, transparent 2px)`,
        backgroundSize: "28px 28px",
        opacity: 0.9,
      }}
    />
    <SideArcs side="left" />
    <SideArcs side="right" />
    <AbsoluteFill style={{ justifyContent: "center", alignItems: "center", flexDirection: "column", gap: 22, paddingBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
        <RingLogo size={150} />
        <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 132, letterSpacing: -4, lineHeight: 1 }}>
          Capo <span style={{ color: COLORS.skills }}>AI</span>
        </div>
      </div>
      <div style={{ color: COLORS.muted, fontSize: 44, fontWeight: 700 }}>Dùng AI làm việc thông minh hơn</div>
      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        {TOPICS.map((topic, i) => (
          <div
            key={topic}
            style={{
              color: COLORS.text,
              fontSize: 23,
              fontWeight: 700,
              padding: "9px 18px",
              borderRadius: 999,
              backgroundColor: COLORS.card,
              border: `2px solid ${RING_COLORS[i + 1]}`,
            }}
          >
            {topic}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  </AbsoluteFill>
);
