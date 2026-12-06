import { AbsoluteFill } from "remotion";
import { fontFamily } from "../fonts";
import { COLORS } from "../guide/theme";

// Profile pictures for the Capo AI channel (1080×1080). Platforms crop them to a circle,
// so everything important sits inside the central circle.
export type AvatarVariant = "ring" | "wordmark" | "monogram";

export const RING_COLORS = [COLORS.skills, COLORS.design, COLORS.animation, COLORS.video, COLORS.three, COLORS.audio];

// The Capo AI mark: a "C" made of six coloured arcs (one per toolkit layer) around a play button.
export const RingLogo = ({ size }: { readonly size: number }) => {
  const cx = 540;
  const cy = 540;
  const r = 330;
  const gapDeg = 70; // the opening of the C, on the right
  const sweep = (360 - gapDeg) / RING_COLORS.length;
  const point = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return `${cx + r * Math.cos(rad)} ${cy + r * Math.sin(rad)}`;
  };
  return (
    <svg width={size} height={size} viewBox="0 0 1080 1080">
      {RING_COLORS.map((color, i) => {
        const a0 = gapDeg / 2 + i * sweep + 2;
        const a1 = a0 + sweep - 4;
        return (
          <path key={color} d={`M ${point(a0)} A ${r} ${r} 0 0 1 ${point(a1)}`} stroke={color} strokeWidth={110} fill="none" />
        );
      })}
      <path d="M 470 400 L 470 680 L 690 540 Z" fill={COLORS.text} stroke={COLORS.text} strokeWidth={36} strokeLinejoin="round" />
    </svg>
  );
};

const Ring = () => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg }}>
    <RingLogo size={1080} />
  </AbsoluteFill>
);

const Wordmark = () => (
  <AbsoluteFill
    style={{ backgroundColor: COLORS.bg, justifyContent: "center", alignItems: "center", flexDirection: "column", fontFamily, gap: 10 }}
  >
    <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 270, letterSpacing: -8, lineHeight: 1 }}>Capo</div>
    <div
      style={{
        backgroundColor: COLORS.skills,
        color: COLORS.text,
        fontWeight: 800,
        fontSize: 150,
        lineHeight: 1,
        padding: "18px 64px 26px",
        borderRadius: 999,
      }}
    >
      AI
    </div>
  </AbsoluteFill>
);

const Monogram = () => (
  <AbsoluteFill style={{ background: `linear-gradient(135deg, ${COLORS.skills}, #ff2e6b)`, justifyContent: "center", alignItems: "center", fontFamily }}>
    <div style={{ position: "relative", width: 640, height: 640, display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 720, lineHeight: 1, marginTop: -60, letterSpacing: -20 }}>C</div>
      <div
        style={{
          position: "absolute",
          right: 10,
          bottom: 70,
          backgroundColor: COLORS.bg,
          color: COLORS.text,
          fontWeight: 800,
          fontSize: 120,
          lineHeight: 1,
          padding: "14px 34px 20px",
          borderRadius: 40,
        }}
      >
        AI
      </div>
    </div>
  </AbsoluteFill>
);

export const Avatar = ({ variant }: { readonly variant: AvatarVariant }) =>
  variant === "ring" ? <Ring /> : variant === "wordmark" ? <Wordmark /> : <Monogram />;
