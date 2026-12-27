import { Easing, interpolate, spring, useCurrentFrame } from "remotion";
import { monoFamily } from "../fonts";
import { clamp } from "../guide/theme";
import type { Lang, ReelId } from "./reels";

// Animated illustrations, drawn in code (no footage, no real app screenshots).
// Each takes the current beat (step) and the frames since that beat began.
type VisualProps = {
  readonly step: number;
  readonly since: number;
  readonly lang: Lang;
  readonly accent: string;
};

const CARD = "#16213a";
const LINE = "#24324f";
const MUTED = "#b8c4d6";

// Plain function, not a hook, so it can be called inside branches.
const pop = (since: number, delay = 0): number => spring({ frame: since - delay, fps: 30, config: { damping: 14 } });
const fadeIn = (since: number, delay = 0, len = 12) => interpolate(since - delay, [0, len], [0, 1], clamp);
const typed = (text: string, since: number, delay = 0, perChar = 1.4) =>
  text.slice(0, Math.max(0, Math.floor((since - delay) / perChar)));

const Center = ({ children }: { readonly children: React.ReactNode }) => (
  <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
    {children}
  </div>
);

const Bubble = ({
  text,
  mine,
  accent,
  since,
  delay = 0,
  size = 26,
}: {
  readonly text: string;
  readonly mine?: boolean;
  readonly accent: string;
  readonly since: number;
  readonly delay?: number;
  readonly size?: number;
}) => {
  const p = pop(since, delay);
  return (
    <div
      style={{
        alignSelf: mine ? "flex-end" : "flex-start",
        maxWidth: "88%",
        backgroundColor: mine ? accent : "#2a3654",
        color: mine ? "#0b1220" : "#fff",
        fontWeight: mine ? 700 : 400,
        fontSize: size,
        lineHeight: 1.25,
        padding: "12px 16px",
        borderRadius: 22,
        opacity: p,
        scale: String(0.8 + 0.2 * p),
        transformOrigin: mine ? "right bottom" : "left bottom",
      }}
    >
      {text}
    </div>
  );
};

/* ---------- Reel 1: Apple Watch ---------- */

const WATCH_CHATS: Record<Lang, [string, string][]> = {
  en: [
    ["", ""],
    ["Hi Claude!", "Hi! Ask me anything."],
    ["What is heart rate zone 2?", "Easy pace: you can still talk."],
    ["Swap for butter?", "Use oil, about ¾ of the amount."],
    ["3 ideas for my 9am?", "1. Goals 2. Blockers 3. Next steps"],
    ["", ""],
  ],
  vi: [
    ["", ""],
    ["Chào Claude!", "Chào bạn! Hỏi mình nhé."],
    ["Nhịp tim vùng 2 là gì?", "Mức nhẹ: vẫn nói chuyện được."],
    ["Thay bơ bằng gì?", "Dầu ăn, khoảng ¾ lượng bơ."],
    ["3 ý cho họp sáng?", "1. Mục tiêu 2. Vướng mắc 3. Bước tiếp"],
    ["", ""],
  ],
};

const SCENE_TAG: Record<Lang, string[]> = {
  en: ["", "", "RUNNING", "COOKING", "COMMUTING", ""],
  vi: ["", "", "CHẠY BỘ", "NẤU ĂN", "ĐI LÀM", ""],
};

const Waveform = ({ accent }: { readonly accent: string }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ display: "flex", gap: 10, alignItems: "center", height: 120 }}>
      {Array.from({ length: 9 }, (_, i) => (
        <div
          key={i}
          style={{
            width: 14,
            borderRadius: 7,
            backgroundColor: accent,
            height: 24 + 80 * Math.abs(Math.sin(frame / 5 + i * 0.8)),
          }}
        />
      ))}
    </div>
  );
};

export const WatchVisual = ({ step, since, lang, accent }: VisualProps) => {
  const [q, a] = WATCH_CHATS[lang][step];
  const tag = SCENE_TAG[lang][step];
  const enter = pop(since + (step === 0 ? 0 : 30));
  return (
    <Center>
      <div style={{ position: "relative", scale: String(0.9 + 0.1 * enter) }}>
        <div style={{ position: "absolute", left: 100, right: 100, top: -170, height: 220, backgroundColor: "#2b2f3a", borderRadius: 40 }} />
        <div style={{ position: "absolute", left: 100, right: 100, bottom: -170, height: 220, backgroundColor: "#2b2f3a", borderRadius: 40 }} />
        <div style={{ position: "absolute", right: -26, top: 170, width: 30, height: 90, backgroundColor: "#596079", borderRadius: 10 }} />
        <div
          style={{
            position: "relative",
            width: 560,
            height: 660,
            borderRadius: 140,
            backgroundColor: "#11131a",
            border: "14px solid #3a3f4d",
            padding: "70px 54px",
            display: "flex",
            flexDirection: "column",
            gap: 18,
            justifyContent: "center",
            overflow: "hidden",
          }}
        >
          {step === 0 || step === 5 ? (
            <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 26 }}>
              <div style={{ fontSize: 44, fontWeight: 800, color: accent }}>Claude</div>
              {step === 0 ? (
                <Waveform accent={accent} />
              ) : (
                <div
                  style={{
                    fontSize: 40,
                    fontWeight: 800,
                    backgroundColor: accent,
                    color: "#0b1220",
                    padding: "14px 40px",
                    borderRadius: 999,
                    scale: String(0.6 + 0.4 * pop(since, 6)),
                  }}
                >
                  {lang === "en" ? "Follow +" : "Theo dõi +"}
                </div>
              )}
            </div>
          ) : (
            <>
              {tag ? (
                <div style={{ alignSelf: "center", fontSize: 22, letterSpacing: 4, color: accent, fontWeight: 700, opacity: fadeIn(since) }}>
                  {tag}
                </div>
              ) : null}
              <Bubble text={q} mine accent={accent} since={since} delay={4} size={30} />
              <Bubble text={a} accent={accent} since={since} delay={22} size={30} />
            </>
          )}
        </div>
      </div>
    </Center>
  );
};

/* ---------- Reel 2: Claude Sheets ---------- */

const ROWS: Record<Lang, [string, string, number][]> = {
  en: [
    ["Coffee", "Food", 3],
    ["Taxi", "Travel", 12],
    ["Lunch", "Food", 8],
    ["Book", "Learning", 15],
    ["Bus pass", "Travel", 20],
  ],
  vi: [
    ["Cà phê", "Ăn uống", 45],
    ["Grab", "Đi lại", 32],
    ["Cơm trưa", "Ăn uống", 50],
    ["Sách", "Học tập", 120],
    ["Vé xe tháng", "Đi lại", 200],
  ],
};
const CAT_COLORS = ["#3ad29f", "#3aa0ff", "#ffb020"];

const SheetsVisual = ({ step, since, lang, accent }: VisualProps) => {
  const rows = ROWS[lang];
  const unit = lang === "en" ? "$" : "k";
  const fmt = (n: number) => (lang === "en" ? `$${n}` : `${n}${unit}`);
  const cats = [...new Set(rows.map((r) => r[1]))];
  const total = rows.reduce((s, r) => s + r[2], 0);
  const prompt =
    lang === "en"
      ? "Make a December expense tracker with a category dropdown, totals and a pie chart"
      : "Tạo bảng chi tiêu tháng 12, cột danh mục dạng thả xuống, tổng và biểu đồ tròn";

  if (step <= 1) {
    const messy = step === 0 ? 1 : interpolate(since, [0, 20], [1, 0.25], clamp);
    return (
      <Center>
        <div style={{ position: "relative", width: 820, height: 760 }}>
          <div
            style={{
              position: "absolute",
              inset: 0,
              backgroundColor: "#fff7d6",
              borderRadius: 18,
              padding: 50,
              color: "#40372a",
              fontSize: 44,
              opacity: messy,
              rotate: "-3deg",
            }}
          >
            {rows.map(([n, , v], i) => (
              <div key={i} style={{ rotate: `${(i % 2 ? 2 : -2.5) + i}deg`, marginLeft: (i * 37) % 90, marginBottom: 26 }}>
                {n.toLowerCase()} {fmt(v)} ??
              </div>
            ))}
          </div>
          {step === 1 ? (
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 60,
                backgroundColor: CARD,
                border: `3px solid ${accent}`,
                borderRadius: 26,
                padding: "26px 30px",
                fontSize: 34,
                lineHeight: 1.3,
                minHeight: 200,
                opacity: fadeIn(since, 6),
              }}
            >
              {typed(prompt, since, 12, 0.9)}
              <span style={{ color: accent, opacity: Math.floor(since / 8) % 2 }}>|</span>
            </div>
          ) : null}
        </div>
      </Center>
    );
  }

  const header = lang === "en" ? ["Item", "Category", "Amount"] : ["Khoản", "Danh mục", "Số tiền"];
  return (
    <Center>
      <div style={{ width: 860, display: "flex", flexDirection: "column", gap: 26 }}>
        <div style={{ backgroundColor: CARD, borderRadius: 22, overflow: "hidden", border: `2px solid ${LINE}` }}>
          <div style={{ display: "flex", gap: 8, padding: "14px 18px", borderBottom: `2px solid ${LINE}` }}>
            {[lang === "en" ? "December" : "Tháng 12", lang === "en" ? "Summary" : "Tổng hợp"].map((t, i) => (
              <div
                key={t}
                style={{
                  fontSize: 24,
                  padding: "6px 16px",
                  borderRadius: 10,
                  backgroundColor: i === 0 ? accent : "transparent",
                  color: i === 0 ? "#0b1220" : MUTED,
                  fontWeight: 700,
                }}
              >
                {t}
              </div>
            ))}
          </div>
          {[header, ...rows.map((r) => [r[0], r[1], fmt(r[2])]), ["", lang === "en" ? "Total" : "Tổng", fmt(total)]].map(
            (cells, r) => {
              const isHead = r === 0;
              const isTotal = r === rows.length + 1;
              const appear = step === 2 ? fadeIn(since, r * 5) : 1;
              const flash = step === 2 && !isHead ? interpolate(since - r * 5, [0, 6, 30], [0, 1, 0], clamp) : 0;
              return (
                <div
                  key={r}
                  style={{ display: "flex", opacity: appear, borderBottom: `1px solid ${LINE}`, fontSize: 30, fontWeight: isHead || isTotal ? 800 : 400 }}
                >
                  {cells.map((c, col) => {
                    const ci = cats.indexOf(String(c));
                    return (
                      <div
                        key={col}
                        style={{
                          flex: col === 0 ? 1.3 : 1,
                          padding: "16px 18px",
                          borderLeft: col ? `1px solid ${LINE}` : undefined,
                          backgroundColor: isTotal && col === 2 ? `${accent}55` : flash ? `rgba(255,176,32,${0.35 * flash})` : undefined,
                          textAlign: col === 2 ? "right" : "left",
                          color: isHead ? MUTED : "#fff",
                        }}
                      >
                        {col === 1 && !isHead && ci >= 0 ? (
                          <span style={{ backgroundColor: `${CAT_COLORS[ci]}33`, color: CAT_COLORS[ci], padding: "2px 12px", borderRadius: 999, fontSize: 26 }}>
                            {c} ▾
                          </span>
                        ) : isTotal && col === 2 ? (
                          <span style={{ fontFamily: monoFamily, fontSize: 26 }}>{step === 2 && since < 40 ? "=SUM(C2:C6)" : c}</span>
                        ) : (
                          c
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            },
          )}
        </div>
        {step >= 3 ? <PieAndExport since={step === 3 ? since : 999} rows={rows} cats={cats} accent={accent} /> : null}
      </div>
    </Center>
  );
};

const PieAndExport = ({
  since,
  rows,
  cats,
  accent,
}: {
  readonly since: number;
  readonly rows: [string, string, number][];
  readonly cats: string[];
  readonly accent: string;
}) => {
  const total = rows.reduce((s, r) => s + r[2], 0);
  const draw = interpolate(since, [0, 30], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  let acc = 0;
  const R = 90;
  const C = 2 * Math.PI * R;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 40, opacity: fadeIn(since) }}>
      <svg width={240} height={240} viewBox="0 0 240 240" style={{ rotate: "-90deg" }}>
        {cats.map((c, i) => {
          const part = rows.filter((r) => r[1] === c).reduce((s, r) => s + r[2], 0) / total;
          const seg = (
            <circle
              key={c}
              cx={120}
              cy={120}
              r={R}
              fill="none"
              stroke={CAT_COLORS[i]}
              strokeWidth={60}
              strokeDasharray={`${C * part * draw} ${C}`}
              strokeDashoffset={-C * acc * draw}
            />
          );
          acc += part;
          return seg;
        })}
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {["CSV", "XLSX"].map((f, i) => (
          <div
            key={f}
            style={{
              fontSize: 32,
              fontWeight: 800,
              padding: "14px 30px",
              borderRadius: 16,
              border: `3px solid ${accent}`,
              color: accent,
              scale: String(0.7 + 0.3 * spring({ frame: since - 20 - i * 8, fps: 30, config: { damping: 12 } })),
            }}
          >
            ⬇ {f}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- Reel 3: Claude Meetings ---------- */

const PEOPLE = [
  ["AN", "#ff7a45"],
  ["MI", "#ffb020"],
  ["TU", "#3ad29f"],
  ["HA", "#ff6bb5"],
];

const MeetVisual = ({ step, since, lang, accent }: VisualProps) => {
  const frame = useCurrentFrame();
  const claudeIn = step === 0 ? pop(since, 18) : 1;
  const speaking = Math.floor(frame / 40) % 4;
  return (
    <div style={{ position: "absolute", inset: "0 60px", display: "flex", flexDirection: "column", gap: 22 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 14 }}>
        {PEOPLE.map(([n, c], i) => (
          <div
            key={n}
            style={{
              height: 200,
              borderRadius: 18,
              backgroundColor: "#1d2740",
              border: `4px solid ${speaking === i ? c : "transparent"}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: c, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, fontWeight: 800, color: "#0b1220" }}>
              {n}
            </div>
          </div>
        ))}
        <div
          style={{
            height: 200,
            borderRadius: 18,
            backgroundColor: "#1d2740",
            border: `4px solid ${accent}`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            opacity: claudeIn,
            scale: String(0.6 + 0.4 * claudeIn),
          }}
        >
          <div style={{ width: 96, height: 96, borderRadius: 48, backgroundColor: accent, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 50, fontWeight: 800, color: "#0b1220" }}>
            ✳
          </div>
          <div style={{ fontSize: 26, fontWeight: 700 }}>Claude</div>
        </div>
      </div>

      {step === 1 ? (
        <div style={{ backgroundColor: CARD, borderRadius: 22, padding: 28, display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ color: MUTED, fontSize: 24, letterSpacing: 3, fontWeight: 700 }}>{lang === "en" ? "MEETING CHAT" : "KHUNG CHAT"}</div>
          <Bubble
            accent={accent}
            since={since}
            delay={8}
            size={32}
            text={
              lang === "en"
                ? "Claude joined. I'm an AI assistant and will take notes for this meeting."
                : "Claude đã tham gia. Mình là trợ lý AI và sẽ ghi chú cho cuộc họp này."
            }
          />
        </div>
      ) : null}

      {step === 2 ? <Whiteboard since={since} lang={lang} accent={accent} /> : null}
      {step >= 3 ? <ActionItems since={step === 3 ? since : 999} lang={lang} accent={accent} /> : null}
    </div>
  );
};

const Whiteboard = ({ since, lang, accent }: { readonly since: number; readonly lang: Lang; readonly accent: string }) => {
  const draw = interpolate(since, [10, 60], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const marks = lang === "en" ? ["Week 1: Design", "Week 2: Build", "Week 3: Launch"] : ["Tuần 1: Thiết kế", "Tuần 2: Làm", "Tuần 3: Ra mắt"];
  return (
    <div style={{ backgroundColor: "#f4f6fb", borderRadius: 22, height: 380, position: "relative", color: "#0b1220", opacity: fadeIn(since) }}>
      <div style={{ position: "absolute", top: 24, left: 30, fontSize: 26, fontWeight: 800, color: "#5b6680" }}>
        {lang === "en" ? "WHITEBOARD · Q1 PLAN" : "BẢNG TRẮNG · KẾ HOẠCH Q1"}
      </div>
      <div style={{ position: "absolute", left: 60, top: 190, height: 8, borderRadius: 4, backgroundColor: accent, width: `${draw * 82}%` }} />
      {marks.map((m, i) => {
        const at = 0.1 + i * 0.4;
        const on = interpolate(draw, [at, at + 0.15], [0, 1], clamp);
        return (
          <div key={m} style={{ position: "absolute", left: `${6 + i * 32}%`, top: 160, opacity: on, display: "flex", flexDirection: "column", gap: 20 }}>
            <div style={{ width: 66, height: 66, borderRadius: 33, backgroundColor: "#fff", border: `8px solid ${accent}` }} />
            <div style={{ fontSize: 28, fontWeight: 700, maxWidth: 260 }}>{m}</div>
          </div>
        );
      })}
    </div>
  );
};

const ActionItems = ({ since, lang, accent }: { readonly since: number; readonly lang: Lang; readonly accent: string }) => {
  const items =
    lang === "en"
      ? ["Send recap to the team", "An: finish the mockups", "Mi: book the launch date"]
      : ["Gửi tóm tắt cho cả nhóm", "An: hoàn thiện bản thiết kế", "Mi: chốt ngày ra mắt"];
  return (
    <div style={{ backgroundColor: CARD, borderRadius: 22, padding: 30, display: "flex", flexDirection: "column", gap: 22, opacity: fadeIn(since) }}>
      <div style={{ color: MUTED, fontSize: 24, letterSpacing: 3, fontWeight: 700 }}>
        {lang === "en" ? "NOTES · ACTION ITEMS" : "GHI CHÚ · VIỆC CẦN LÀM"}
      </div>
      {items.map((t, i) => {
        const tick = interpolate(since, [14 + i * 14, 22 + i * 14], [0, 1], clamp);
        return (
          <div key={t} style={{ display: "flex", alignItems: "center", gap: 20, fontSize: 34, opacity: fadeIn(since, i * 10) }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                border: `4px solid ${accent}`,
                backgroundColor: tick > 0.5 ? accent : "transparent",
                color: "#0b1220",
                fontWeight: 800,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 30,
              }}
            >
              {tick > 0.5 ? "✓" : ""}
            </div>
            {t}
          </div>
        );
      })}
    </div>
  );
};

/* ---------- Reel 4: artifacts as apps ---------- */

const AppVisual = ({ step, since, lang, accent }: VisualProps) => {
  const color = step >= 2 ? (step === 2 ? interpolate(since, [20, 40], [0, 1], clamp) : 1) : 0;
  const timerColor = color > 0.5 ? "#3ad29f" : accent;
  const prompt =
    lang === "en"
      ? "Make me a 25/5 Pomodoro timer, green, with a sound at the end"
      : "Làm đồng hồ Pomodoro 25/5 phút, màu xanh lá, có âm báo";
  const install = step === 3 ? interpolate(since, [24, 46], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) }) : step > 3 ? 1 : 0;
  const showWindow = step !== 1;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      {step === 1 ? (
        <Center>
          <div style={{ width: 860, backgroundColor: CARD, border: `3px solid ${accent}`, borderRadius: 26, padding: "30px 34px", fontSize: 38, lineHeight: 1.3, minHeight: 240 }}>
            {typed(prompt, since, 6, 1)}
            <span style={{ color: accent, opacity: Math.floor(since / 8) % 2 }}>|</span>
          </div>
        </Center>
      ) : null}

      {showWindow ? (
        <div
          style={{
            position: "absolute",
            left: 150,
            right: 150,
            top: 40,
            height: 560,
            backgroundColor: CARD,
            borderRadius: 26,
            border: `2px solid ${LINE}`,
            overflow: "hidden",
            opacity: step === 0 ? pop(since, 20) : 1 - install * 0.6,
            scale: String(1 - install * 0.75),
            translate: `0 ${install * 470}px`,
          }}
        >
          <div style={{ display: "flex", gap: 10, padding: 18, borderBottom: `2px solid ${LINE}` }}>
            {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
              <div key={c} style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: c }} />
            ))}
            <div style={{ marginLeft: 16, color: MUTED, fontSize: 22 }}>Pomodoro</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 30, paddingTop: 50 }}>
            <div style={{ width: 280, height: 280, borderRadius: 140, border: `16px solid ${timerColor}`, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: monoFamily, fontSize: 70, color: "#fff" }}>25:00</div>
            </div>
            <div style={{ display: "flex", gap: 20 }}>
              {(lang === "en" ? ["Start", "Reset"] : ["Bắt đầu", "Đặt lại"]).map((b, i) => (
                <div
                  key={b}
                  style={{
                    fontSize: 30,
                    fontWeight: 800,
                    padding: "12px 36px",
                    borderRadius: 999,
                    backgroundColor: i === 0 ? timerColor : "transparent",
                    border: `3px solid ${timerColor}`,
                    color: i === 0 ? "#0b1220" : timerColor,
                  }}
                >
                  {b}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : null}

      {step === 3 ? (
        <div
          style={{
            position: "absolute",
            top: 630,
            left: 0,
            right: 0,
            display: "flex",
            justifyContent: "center",
            opacity: 1 - install,
          }}
        >
          <div
            style={{
              fontSize: 32,
              fontWeight: 800,
              padding: "16px 36px",
              borderRadius: 18,
              backgroundColor: accent,
              color: "#0b1220",
              scale: String(interpolate(since, [14, 18, 22], [1, 0.9, 1], clamp)),
            }}
          >
            {lang === "en" ? "Install as app" : "Cài thành ứng dụng"}
          </div>
        </div>
      ) : null}

      {step === 0 || step >= 3 ? <Dock since={since} step={step} accent={accent} install={install} /> : null}

      {step === 4 ? (
        <div style={{ position: "absolute", top: 120, left: 0, right: 0, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 18, padding: "0 120px" }}>
          {(lang === "en" ? ["To-do list", "Bill splitter", "Flashcards", "Habit tracker"] : ["Việc cần làm", "Chia tiền ăn", "Thẻ từ vựng", "Theo dõi thói quen"]).map((t, i) => (
            <div key={t} style={{ fontSize: 32, fontWeight: 700, padding: "14px 26px", borderRadius: 999, border: `3px solid ${accent}`, opacity: fadeIn(since, 6 + i * 8) }}>
              {t}?
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
};

const Dock = ({ since, step, accent, install }: { readonly since: number; readonly step: number; readonly accent: string; readonly install: number }) => {
  const icons = ["#3aa0ff", "#ffb020", "#ff6bb5", "#3ad29f"];
  const showNew = step === 0 || install > 0.95;
  const iconPop = step === 0 ? pop(since, 4) : step === 3 ? pop(since, 46) : 1;
  return (
    <div style={{ position: "absolute", bottom: 40, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      <div style={{ display: "flex", gap: 22, padding: "18px 26px", borderRadius: 34, backgroundColor: "rgba(255,255,255,0.12)" }}>
        {icons.map((c) => (
          <div key={c} style={{ width: 96, height: 96, borderRadius: 24, backgroundColor: c, opacity: 0.85 }} />
        ))}
        {showNew ? (
          <div
            style={{
              width: 96,
              height: 96,
              borderRadius: 24,
              backgroundColor: "#0b1220",
              border: `5px solid ${accent}`,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: monoFamily,
              fontSize: 26,
              color: accent,
              scale: String(0.3 + 0.7 * iconPop),
            }}
          >
            25:00
          </div>
        ) : null}
      </div>
    </div>
  );
};

export const VISUALS: Record<ReelId, React.FC<VisualProps>> = {
  r1: WatchVisual,
  r2: SheetsVisual,
  r3: MeetVisual,
  r4: AppVisual,
};
