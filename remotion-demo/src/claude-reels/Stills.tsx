import { AbsoluteFill } from "remotion";
import { fontFamily } from "../fonts";
import type { Lang } from "./reels";
import { WatchVisual } from "./visuals";

// Images for Monday 7/12: Story 1 (07:30) and Post 1 (11:30), in Vietnamese and English.
const BG = "#0b1220";
const ACCENT = "#ff7a45";

const STORY: Record<Lang, { kicker: string; title: string; sub: string; foot: string }> = {
  vi: {
    kicker: "TUẦN NÀY TRÊN TRANG",
    title: "6 cập nhật mới của Claude",
    sub: "Bắt đầu với... đồng hồ của bạn",
    foot: "Bài mới lúc 11:30",
  },
  en: {
    kicker: "THIS WEEK ON THE PAGE",
    title: "6 new Claude updates",
    sub: "Starting with... your watch",
    foot: "New post at 11:30",
  },
};

const POST: Record<Lang, { kicker: string; title: string; chips: string[]; note: string }> = {
  vi: {
    kicker: "MỚI · TỪ 01/12/2026",
    title: "Claude giờ đã có mặt trên Apple Watch",
    chips: ["Trò chuyện bằng giọng nói", "Mọi gói, kể cả miễn phí"],
    note: "Hình minh họa, không phải giao diện thật",
  },
  en: {
    kicker: "NEW · SINCE DEC 1, 2026",
    title: "Claude is now on Apple Watch",
    chips: ["Voice conversations", "Every plan, including Free"],
    note: "Illustration, not the real app",
  },
};

const Glow = () => (
  <AbsoluteFill style={{ background: `radial-gradient(circle at 50% 55%, ${ACCENT}40 0%, transparent 55%)` }} />
);

export const Story1 = ({ lang }: { readonly lang: Lang }) => {
  const t = STORY[lang];
  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily, color: "#fff" }}>
      <Glow />
      <div style={{ position: "absolute", top: 260, left: 80, right: 80 }}>
        <div style={{ color: ACCENT, fontWeight: 800, fontSize: 34, letterSpacing: 5 }}>{t.kicker}</div>
        <div style={{ fontWeight: 800, fontSize: 104, lineHeight: 1.02, marginTop: 18 }}>{t.title}</div>
        <div style={{ fontSize: 50, color: "#b8c4d6", marginTop: 26 }}>{t.sub}</div>
      </div>
      <div style={{ position: "absolute", top: 820, left: 0, right: 0, height: 900, scale: "0.9" }}>
        <WatchVisual step={0} since={120} lang={lang} accent={ACCENT} />
      </div>
      <div style={{ position: "absolute", bottom: 150, left: 0, right: 0, textAlign: "center", fontSize: 40, fontWeight: 700, color: ACCENT }}>
        {t.foot}
      </div>
    </AbsoluteFill>
  );
};

export const Post1 = ({ lang }: { readonly lang: Lang }) => {
  const t = POST[lang];
  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily, color: "#fff" }}>
      <Glow />
      <div style={{ position: "absolute", top: 80, left: 80, right: 80 }}>
        <div style={{ color: ACCENT, fontWeight: 800, fontSize: 30, letterSpacing: 5 }}>{t.kicker}</div>
        <div style={{ fontWeight: 800, fontSize: 86, lineHeight: 1.04, marginTop: 14 }}>{t.title}</div>
      </div>
      <div style={{ position: "absolute", top: 250, left: 0, right: 0, height: 900, scale: "0.72" }}>
        <WatchVisual step={2} since={120} lang={lang} accent={ACCENT} />
      </div>
      <div style={{ position: "absolute", bottom: 90, left: 80, right: 80, display: "flex", gap: 18, flexWrap: "wrap" }}>
        {t.chips.map((c) => (
          <div key={c} style={{ fontSize: 34, fontWeight: 700, padding: "12px 26px", borderRadius: 999, border: `3px solid ${ACCENT}` }}>
            {c}
          </div>
        ))}
      </div>
      <div style={{ position: "absolute", bottom: 36, left: 80, fontSize: 20, color: "#7d8aa3" }}>{t.note}</div>
    </AbsoluteFill>
  );
};
