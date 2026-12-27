import { interpolate, useCurrentFrame, useVideoConfig } from "remotion";
import { monoFamily } from "../fonts";
import { RingLogo } from "../brand/Avatar";
import { clamp, COLORS } from "../guide/theme";
import { clipSeconds } from "./timing";
import { ACCENT, Appear, Bubble, Card, Frame, OK, Pop, type Starts, StepHeader, useAt, useIn, Voice, WRONG } from "./ui";

// Cue times are a share of their clip's length, so they land near the words they show.
const cue = (start: number, clip: Parameters<typeof clipSeconds>[0], share: number, fps: number) =>
  start + Math.round(clipSeconds(clip) * share * fps);

// s1: the promise.
export const IntroScene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  const at = useAt();
  return (
    <Frame gap={30}>
      <Voice id="s1" at={starts.s1} />
      <Appear at={0}>
        <div style={{ color: ACCENT, fontWeight: 800, fontSize: 30, letterSpacing: 4 }}>KHÔNG CẦN ĐI HỌC THÊM</div>
      </Appear>
      <Appear at={at(0, 0.2)}>
        <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 104, lineHeight: 1.04 }}>
          Gia sư
          <br />
          <span style={{ color: ACCENT }}>1 kèm 1</span>
          <br />
          cho con
        </div>
      </Appear>
      <Appear at={cue(starts.s1, "s1", 0.5, fps)} style={{ marginTop: 30 }}>
        <div style={{ color: COLORS.muted, fontSize: 44, fontWeight: 700, marginBottom: 22 }}>4 bước với Claude</div>
        <div style={{ display: "flex", gap: 18 }}>
          {[1, 2, 3, 4].map((n, i) => (
            <StepDot key={n} n={n} at={cue(starts.s1, "s1", 0.6, fps) + i * 5} />
          ))}
        </div>
      </Appear>
    </Frame>
  );
};

const StepDot = ({ n, at }: { readonly n: number; readonly at: number }) => {
  const t = useIn(at, 12);
  return (
    <div
      style={{
        width: 110,
        height: 110,
        borderRadius: 55,
        backgroundColor: COLORS.card,
        border: `5px solid ${ACCENT}`,
        color: COLORS.text,
        fontWeight: 800,
        fontSize: 54,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        scale: t,
      }}
    >
      <Pop at={at} />
      {n}
    </div>
  );
};

// s2: parent's account, child answers.
export const Step1Scene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame>
      <Voice id="s2" at={starts.s2} />
      <StepHeader step={1} title="Mở Claude bằng tài khoản bố mẹ" />
      <Appear at={cue(starts.s2, "s2", 0.25, fps)}>
        <Role who="Bố mẹ" text="Đăng nhập, mở cuộc trò chuyện mới" color={ACCENT} />
      </Appear>
      <Appear at={cue(starts.s2, "s2", 0.65, fps)}>
        <Role who="Con" text="Ngồi bên cạnh, tự trả lời" color={COLORS.video} />
      </Appear>
    </Frame>
  );
};

const Role = ({ who, text, color }: { readonly who: string; readonly text: string; readonly color: string }) => (
  <Card border={color} style={{ display: "flex", alignItems: "center", gap: 28 }}>
    <div
      style={{
        minWidth: 150,
        height: 150,
        borderRadius: 75,
        backgroundColor: color,
        color: COLORS.bg,
        fontWeight: 800,
        fontSize: 36,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
      }}
    >
      {who}
    </div>
    <div style={{ color: COLORS.text, fontSize: 42, fontWeight: 700, lineHeight: 1.25 }}>{text}</div>
  </Card>
);

// The prompt shown on screen; [..] parts are what the parent changes.
export const PROMPT: readonly (string | { readonly tag: string })[] = [
  "Bạn là gia sư ",
  { tag: "môn Toán" },
  " cho con học ",
  { tag: "lớp 5" },
  ". Hỏi từng câu một, đợi con trả lời rồi mới hỏi tiếp. Con sai thì đừng đưa đáp án, hãy gợi ý từng bước. Lập lộ trình học theo từng bài nhỏ.",
];

const PromptBox = ({ typeFrom, tagAt, subject }: { readonly typeFrom: number; readonly tagAt: number; readonly subject?: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const total = PROMPT.reduce((n, p) => n + (typeof p === "string" ? p.length : p.tag.length + 2), 0);
  const shown = Math.floor(interpolate(frame, [typeFrom, typeFrom + 1.6 * fps], [0, total], clamp));
  const glow = interpolate(frame, [tagAt, tagAt + 8, tagAt + 30], [0, 1, 0.6], clamp);
  let left = shown;
  return (
    <Card border={COLORS.dim} style={{ fontFamily: monoFamily, fontSize: 36, lineHeight: 1.5, color: COLORS.muted }}>
      <div style={{ fontFamily: undefined, color: COLORS.dim, fontSize: 24, marginBottom: 12 }}>Câu lệnh</div>
      {PROMPT.map((part, i) => {
        if (left <= 0) return null;
        if (typeof part === "string") {
          const text = part.slice(0, left);
          left -= part.length;
          return <span key={i}>{text}</span>;
        }
        left -= part.tag.length + 2;
        const label = i === 1 && subject ? subject : part.tag;
        return (
          <span
            key={i}
            style={{
              color: COLORS.bg,
              backgroundColor: ACCENT,
              borderRadius: 10,
              padding: "2px 10px",
              boxShadow: `0 0 ${glow * 30}px ${ACCENT}`,
              fontWeight: 700,
            }}
          >
            [{label}]
          </span>
        );
      })}
    </Card>
  );
};

// s3: paste the prompt, change subject and grade.
export const Step2Scene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame>
      <Voice id="s3" at={starts.s3} />
      <StepHeader step={2} title="Dán câu lệnh này vào" />
      <PromptBox typeFrom={cue(starts.s3, "s3", 0.12, fps)} tagAt={cue(starts.s3, "s3", 0.38, fps)} />
      <Appear at={cue(starts.s3, "s3", 0.38, fps)}>
        <div style={{ color: COLORS.text, fontSize: 38, fontWeight: 700 }}>
          Đổi <span style={{ color: ACCENT }}>môn</span> và <span style={{ color: ACCENT }}>lớp</span> cho đúng với con
        </div>
      </Appear>
      <Appear at={cue(starts.s3, "s3", 0.72, fps)}>
        <div
          style={{
            alignSelf: "flex-start",
            display: "inline-block",
            backgroundColor: ACCENT,
            color: COLORS.text,
            fontWeight: 800,
            fontSize: 34,
            padding: "14px 28px",
            borderRadius: 999,
          }}
        >
          Câu lệnh đầy đủ ở phần mô tả ↓
        </div>
      </Appear>
    </Frame>
  );
};

// s4: one question at a time.
export const Step3Scene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame gap={24}>
      <Voice id="s4" at={starts.s4} />
      <StepHeader step={3} title="Hỏi từng câu một" />
      <Bubble at={cue(starts.s4, "s4", 0.2, fps)} who="claude">
        Câu 1: 7 × 8 bằng bao nhiêu?
      </Bubble>
      <Bubble at={cue(starts.s4, "s4", 0.55, fps)} who="con">
        56
      </Bubble>
      <Bubble at={cue(starts.s4, "s4", 0.8, fps)} who="claude">
        Đúng rồi! Câu 2: 9 × 6 bằng bao nhiêu?
      </Bubble>
    </Frame>
  );
};

// s5a, s5b: a wrong answer gets a hint, not the answer.
export const HintScene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  const at = useAt();
  return (
    <Frame gap={22}>
      <Voice id="s5a" at={starts.s5a} />
      <Voice id="s5b" at={starts.s5b} />
      <StepHeader title="Con làm sai thì sao?" color={WRONG} />
      <Bubble at={cue(starts.s5a, "s5a", 0.05, fps)} who="con" tone="wrong">
        9 × 6 = 56
      </Bubble>
      <Appear at={cue(starts.s5a, "s5a", 0.25, fps)} from={10}>
        <div style={{ color: WRONG, fontSize: 30, fontWeight: 800, letterSpacing: 1 }}>✕ CHƯA ĐƯA ĐÁP ÁN NGAY</div>
      </Appear>
      <Bubble at={cue(starts.s5a, "s5a", 0.45, fps)} who="claude">
        Gần đúng rồi! 9 × 5 = 45. Thêm một lần 9 nữa là bao nhiêu?
      </Bubble>
      <Bubble at={starts.s5b} who="con" tone="ok">
        54!
      </Bubble>
      <Bubble at={at(starts.s5b, 0.7)} who="claude">
        Chính xác! Sang câu tiếp nhé.
      </Bubble>
    </Frame>
  );
};

const LESSONS = [
  { name: "Bảng nhân", state: "done" },
  { name: "Phép chia", state: "done" },
  { name: "Phân số", state: "now" },
  { name: "Đo lường", state: "locked" },
] as const;

// s6: a personal roadmap of small lessons.
export const Step4Scene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame gap={20}>
      <Voice id="s6" at={starts.s6} />
      <StepHeader step={4} title="Lộ trình riêng cho con" />
      {LESSONS.map((lesson, i) => {
        const color = lesson.state === "done" ? OK : lesson.state === "now" ? ACCENT : COLORS.dim;
        return (
          <Appear key={lesson.name} at={cue(starts.s6, "s6", 0.3 + i * 0.08, fps)} from={20}>
            <Pop at={cue(starts.s6, "s6", 0.3 + i * 0.08, fps)} />
            <Card
              border={color}
              style={{ display: "flex", alignItems: "center", gap: 24, padding: "22px 28px", opacity: lesson.state === "locked" ? 0.6 : 1 }}
            >
              <div style={{ color: COLORS.dim, fontWeight: 800, fontSize: 34, minWidth: 110 }}>Bài {i + 1}</div>
              <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 44, flex: 1 }}>{lesson.name}</div>
              <div style={{ color, fontWeight: 800, fontSize: 30 }}>
                {lesson.state === "done" ? "✓ Xong" : lesson.state === "now" ? "Đang học" : "Chưa mở"}
              </div>
            </Card>
          </Appear>
        );
      })}
      <Appear at={cue(starts.s6, "s6", 0.68, fps)}>
        <div style={{ color: COLORS.muted, fontSize: 38, fontWeight: 700, marginTop: 6 }}>
          Làm đúng bài này, <span style={{ color: ACCENT }}>mới sang bài mới</span>
        </div>
      </Appear>
    </Frame>
  );
};

// s7a, s7b: two safety rules.
export const SafetyScene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame>
      <Voice id="s7a" at={starts.s7a} />
      <Voice id="s7b" at={starts.s7b} />
      <StepHeader title="Nhớ 2 điều" color={COLORS.design} />
      <Appear at={cue(starts.s7a, "s7a", 0.25, fps)}>
        <Card border={COLORS.design}>
          <div style={{ color: COLORS.design, fontWeight: 800, fontSize: 32 }}>1. AI VẪN CÓ LÚC SAI</div>
          <div style={{ color: COLORS.text, fontSize: 42, fontWeight: 700, marginTop: 10 }}>Bố mẹ xem lại đáp án cùng con</div>
        </Card>
      </Appear>
      <Appear at={starts.s7b}>
        <Card border={WRONG}>
          <div style={{ color: WRONG, fontWeight: 800, fontSize: 32 }}>2. KHÔNG GỬI THÔNG TIN CỦA CON</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 14, marginTop: 18 }}>
            {["Tên thật", "Tên trường", "Ảnh của con"].map((label, i) => (
              <Struck key={label} label={label} at={cue(starts.s7b, "s7b", 0.3 + i * 0.18, fps)} />
            ))}
          </div>
        </Card>
      </Appear>
    </Frame>
  );
};

const Struck = ({ label, at }: { readonly label: string; readonly at: number }) => {
  const frame = useCurrentFrame();
  const t = useIn(at);
  const strike = interpolate(frame, [at + 4, at + 14], [0, 100], clamp);
  return (
    <div
      style={{
        position: "relative",
        opacity: t,
        color: COLORS.text,
        fontSize: 36,
        fontWeight: 700,
        padding: "12px 22px",
        borderRadius: 999,
        backgroundColor: COLORS.bg,
      }}
    >
      {label}
      <div style={{ position: "absolute", left: 14, top: "50%", height: 5, width: `calc(${strike}% - 28px)`, backgroundColor: WRONG, borderRadius: 3 }} />
    </div>
  );
};

const SUBJECTS = ["Tiếng Anh", "Excel", "Kế toán"];

// s8: the same prompt works for adults too.
export const OthersScene = ({ starts }: { readonly starts: Starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const shares = [0.4, 0.55, 0.68];
  let subject = "môn Toán";
  shares.forEach((s, i) => {
    if (frame >= cue(starts.s8, "s8", s, fps)) subject = SUBJECTS[i];
  });
  return (
    <Frame>
      <Voice id="s8" at={starts.s8} />
      <StepHeader title="Bạn cũng học được y như vậy" color={COLORS.video} />
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        {SUBJECTS.map((s, i) => (
          <Appear key={s} at={cue(starts.s8, "s8", shares[i], fps)} from={20}>
            <Pop at={cue(starts.s8, "s8", shares[i], fps)} />
            <div
              style={{
                color: COLORS.text,
                fontSize: 40,
                fontWeight: 800,
                padding: "14px 28px",
                borderRadius: 999,
                backgroundColor: COLORS.card,
                border: `3px solid ${COLORS.video}`,
              }}
            >
              {s}
            </div>
          </Appear>
        ))}
      </div>
      <PromptBox typeFrom={-100} tagAt={cue(starts.s8, "s8", 0.4, fps)} subject={subject} />
      <Appear at={cue(starts.s8, "s8", 0.8, fps)}>
        <div style={{ color: COLORS.muted, fontSize: 38, fontWeight: 700 }}>
          Chỉ cần <span style={{ color: ACCENT }}>đổi môn</span> trong câu lệnh
        </div>
      </Appear>
    </Frame>
  );
};

// s9: call to action and the channel mark.
export const CtaScene = ({ starts }: { readonly starts: Starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = useAt();
  const pulse = 1 + 0.03 * Math.sin((frame / fps) * Math.PI * 2);
  return (
    <Frame gap={34}>
      <Voice id="s9" at={starts.s9} />
      <Appear at={0}>
        <div style={{ color: ACCENT, fontWeight: 800, fontSize: 30, letterSpacing: 4 }}>HÔM NAY</div>
      </Appear>
      <Appear at={at(0, 0.15)}>
        <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 100, lineHeight: 1.05 }}>
          Thử <span style={{ color: ACCENT }}>30 phút</span>
          <br />
          cùng con nhé
        </div>
      </Appear>
      <Appear at={at(starts.s9, clipSeconds("s9") + 0.3)} style={{ marginTop: 60 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <RingLogo size={130} />
          <div>
            <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 64, lineHeight: 1 }}>
              Capo <span style={{ color: ACCENT }}>AI</span>
            </div>
            <div style={{ color: COLORS.muted, fontSize: 30, marginTop: 8 }}>Dùng AI làm việc thông minh hơn</div>
          </div>
        </div>
        <div
          style={{
            marginTop: 34,
            display: "inline-block",
            backgroundColor: ACCENT,
            color: COLORS.text,
            fontWeight: 800,
            fontSize: 34,
            padding: "14px 30px",
            borderRadius: 999,
            scale: pulse,
          }}
        >
          Lưu lại · Theo dõi Capo AI
        </div>
      </Appear>
    </Frame>
  );
};
