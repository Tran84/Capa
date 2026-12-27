import { Audio } from "@remotion/media";
import { interpolate, interpolateColors, useCurrentFrame, useVideoConfig } from "remotion";
import { SFX } from "../guide/sounds";
import { clamp } from "../guide/theme";
import { C, Chat, Divider, Icon, ICONS, Mark, Msg, Pop, Rise, Stage, Tap, useIn } from "./ui";
import { clipFrames, type Starts } from "./timing";

type P = { readonly starts: Starts };
const s = (starts: Starts, id: keyof Starts) => starts[id] ?? 0;

export const HookScene = ({ starts }: P) => {
  const { fps } = useVideoConfig();
  const fix = s(starts, "h2e") + Math.round(0.75 * fps);
  return (
    <Stage title="Nói sai? Claude sửa ngay" starts={starts} bar="call">
      <Chat>
        <Divider at={0}>Cuộc gọi bằng giọng nói</Divider>
        <Msg at={s(starts, "h1") - 4} who="minh" voice big pop={false}>
          Last weekend, I <Mark at={fix} tone="bad">go</Mark> to Da Lat.
        </Msg>
        <Msg at={s(starts, "h2e")} who="claude" voice big>
          Almost! I <Mark at={fix} tone="ok">went</Mark> to Da Lat.
        </Msg>
        <Msg at={s(starts, "h2v")} who="claude" voice big tight>
          Gần đúng rồi! Chuyện đã qua thì dùng thì quá khứ.
        </Msg>
      </Chat>
    </Stage>
  );
};

const SKILLS = [
  { at: 2.6, icon: ICONS.chat, name: "Dạy song ngữ", text: "Câu Anh trước, câu Việt ngay sau" },
  { at: 3.25, icon: ICONS.fix, name: "Sửa lỗi", text: "Sai chỗ nào, sửa ngay chỗ đó" },
  { at: 3.8, icon: ICONS.road, name: "Lên lộ trình", text: "Chia bài theo từng thứ" },
  { at: 4.8, icon: ICONS.cal, name: "Đặt lịch", text: "Buổi học nằm sẵn trong lịch" },
];
export const SkillsScene = ({ starts }: P) => {
  const { fps } = useVideoConfig();
  const at = (sec: number) => s(starts, "n2") + Math.round(sec * fps);
  return (
    <Stage title="Gia sư kèm 1-1" starts={starts}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
        <Rise at={0} style={{ fontSize: 46, fontWeight: 800, lineHeight: 1.2, paddingBottom: 10 }}>
          Kèm bạn trong suốt quá trình học
        </Rise>
        {SKILLS.map((k) => (
          <Rise key={k.name} at={at(k.at)} style={{ display: "flex", alignItems: "center", gap: 26, backgroundColor: C.claude, borderRadius: 34, padding: "22px 28px" }}>
            <div style={{ width: 84, height: 84, borderRadius: 42, backgroundColor: C.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <Icon d={k.icon} color="#fff" />
            </div>
            <div>
              <div style={{ fontSize: 42, fontWeight: 800 }}>{k.name}</div>
              <div style={{ fontSize: 32, color: C.soft }}>{k.text}</div>
            </div>
            <Pop at={at(k.at)} />
          </Rise>
        ))}
      </div>
    </Stage>
  );
};

const REQUEST = "Dạy tôi tiếng Anh giao tiếp nhé. Dạy song ngữ, câu tiếng Anh trước, câu tiếng Việt ngay sau.";
export const AskScene = ({ starts }: P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const from = s(starts, "m0");
  const end = from + clipFrames("m0", fps);
  const send = end + 9;
  const words = REQUEST.split(" ");
  const shown = Math.floor(interpolate(frame, [from + 4, end], [0, words.length], clamp));
  const typing = frame < send;
  return (
    <Stage title="Không cần dán prompt" starts={starts} micOn={frame >= from - 10 && frame < end} input={typing && shown > 0 ? words.slice(0, shown).join(" ") : undefined}>
      <div style={{ position: "relative", flex: 1, minHeight: 0, display: "flex", flexDirection: "column" }}>
        <Chat>
          <Msg at={send} who="minh">{REQUEST}</Msg>
          <Msg at={send + 16} who="claude">Great! Let's learn in both languages.</Msg>
          <Msg at={send + 26} who="claude" tight>Tuyệt! Mình học song ngữ nhé.</Msg>
        </Chat>
        {frame < from - 4 ? (
          <Rise at={6} style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 30 }}>
            <div style={{ position: "relative", width: 200, height: 200, borderRadius: 100, backgroundColor: C.minh, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <Icon d={ICONS.mic} size={110} />
              <Tap at={from - 12} />
            </div>
            <div style={{ fontSize: 44, fontWeight: 800 }}>Chạm nút thu âm</div>
          </Rise>
        ) : null}
      </div>
    </Stage>
  );
};

const WEEK = [
  ["Thứ 2, 4", "mẫu câu giao tiếp"],
  ["Thứ 3, 5", "từ vựng"],
  ["Thứ 6", "viết"],
  ["Thứ 7", "nghe, nói qua cuộc gọi"],
  ["Chủ nhật", "10 câu ôn, không gợi ý"],
] as const;
export const PlanScene = ({ starts }: P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = s(starts, "n4");
  const cue = (sec: number) => n + Math.round(sec * fps);
  const rowAt = [0.4, 0.75, 1.1, 1.54, 2.54].map(cue);
  return (
    <Stage title="Lịch học theo từng thứ" starts={starts}>
      <Chat>
        <Msg at={-20} who="minh" pop={false}>Lên lịch học mỗi tuần giúp tôi.</Msg>
        <Msg at={6} who="claude">
          <div style={{ width: 624, paddingBottom: 6 }}>
            <div style={{ paddingBottom: 14 }}>Một tuần học như sau:</div>
            {WEEK.map(([day, text], i) => {
              const hot = (i === 3 && frame >= rowAt[3] && frame < rowAt[4]) || (i === 4 && frame >= rowAt[4]);
              return (
                <Rise key={day} at={rowAt[i]} style={{ display: "flex", gap: 20, padding: "15px 18px", margin: "0 -18px", borderRadius: 18, backgroundColor: hot ? C.sun : "transparent" }}>
                  <div style={{ fontWeight: 700, width: 180, flexShrink: 0 }}>{day}</div>
                  <div>{text}</div>
                </Rise>
              );
            })}
          </div>
        </Msg>
      </Chat>
    </Stage>
  );
};

const DAYS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
export const CalendarScene = ({ starts }: P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const n = s(starts, "n5");
  const tap = n + Math.round(2.55 * fps);
  const done = frame >= tap;
  return (
    <Stage title="Đặt lịch học mỗi tối" starts={starts}>
      <Chat>
        <Msg at={n} who="minh">Đặt lịch học 20:00 mỗi ngày.</Msg>
        <Msg at={n + 26} who="claude">
          <div style={{ width: 624 }}>
            Mình đã soạn sẵn, bạn xác nhận nhé:
            <div style={{ marginTop: 20, backgroundColor: "#fff", borderRadius: 26, padding: 28, border: `2px solid ${C.line}` }}>
              <div style={{ display: "flex", gap: 20, alignItems: "center" }}>
                <Icon d={ICONS.cal} size={64} color={C.bg} />
                <div>
                  <div style={{ fontWeight: 800, fontSize: 42 }}>Học tiếng Anh</div>
                  <div style={{ color: C.soft, fontSize: 34 }}>20:00, lặp lại hằng ngày</div>
                </div>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", padding: "26px 0" }}>
                {DAYS.map((d, i) => (
                  <Day key={d} label={d} at={tap + 4 + i * 3} />
                ))}
              </div>
              <div style={{ position: "relative", height: 88, borderRadius: 44, backgroundColor: done ? C.ok : C.ink, color: "#fff", fontWeight: 700, fontSize: 38, display: "flex", alignItems: "center", justifyContent: "center", gap: 14 }}>
                {done ? <Icon d={ICONS.check} color="#fff" /> : null}
                {done ? "Đã vào lịch điện thoại" : "Thêm vào lịch"}
                <Tap at={tap} />
              </div>
            </div>
          </div>
        </Msg>
      </Chat>
      <Audio name="Chime" src={SFX.chime} from={tap + 4} volume={0.25} />
    </Stage>
  );
};

const Day = ({ label, at }: { readonly label: string; readonly at: number }) => {
  const t = Math.min(1, useIn(at));
  return (
    <div style={{ width: 70, height: 70, borderRadius: 35, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, fontWeight: 700, backgroundColor: interpolateColors(t, [0, 1], ["#f0efea", C.sun]) }}>
      {label}
    </div>
  );
};

export const CallScene = ({ starts }: P) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = (id: keyof Starts, sec = 0) => s(starts, id) + Math.round(sec * fps);
  const callOn = at("n6") + clipFrames("n6", fps) + 6;
  const title =
    frame < at("m1") - 6
      ? "Gọi 1-1 với Claude"
      : frame < at("c2e")
        ? "Minh trả lời"
        : frame < at("m2")
          ? "Claude sửa ngay"
          : frame < at("m3")
            ? "Rồi hỏi tiếp"
            : frame < at("c5e")
              ? "Bí từ thì hỏi lại"
              : "Nói được cả câu";
  return (
    <Stage title={title} starts={starts} bar={frame >= callOn ? "call" : "idle"} waveTap={callOn - 8}>
      <Chat>
        <Divider at={callOn}>Cuộc gọi lúc 20:00</Divider>
        <Msg at={at("c1e")} who="claude" voice>You're at a restaurant. What would you like?</Msg>
        <Msg at={at("c1v")} who="claude" voice tight>Bạn đang ở nhà hàng. Bạn muốn gọi món gì?</Msg>
        <Msg at={at("m1")} who="minh" voice>
          <Mark at={at("c2e", 1.1)} tone="bad">I want</Mark> chicken soup.
        </Msg>
        <Msg at={at("c2e")} who="claude" voice>
          Good! More polite: <Mark at={at("c2e", 1.1)} tone="ok">I would like</Mark> the chicken soup.
        </Msg>
        <Msg at={at("c2v")} who="claude" voice tight>Nói như vậy lịch sự hơn. Bạn thử lại nhé!</Msg>
        <Msg at={at("m2")} who="minh" voice>
          <Mark at={at("c3e")} tone="ok">I would like</Mark> the chicken soup, please.
        </Msg>
        <Msg at={at("c3e")} who="claude" voice>Perfect! Anything to drink?</Msg>
        <Msg at={at("c3v")} who="claude" voice tight>Chuẩn rồi! Bạn có uống gì không?</Msg>
        <Msg at={at("m3")} who="minh" voice>Trà đá tiếng Anh nói thế nào?</Msg>
        <Msg at={at("c4e")} who="claude" voice>
          Say: I would like an <Mark at={at("c4e", 1.2)} tone="ok">iced tea</Mark>.
        </Msg>
        <Msg at={at("c4v")} who="claude" voice tight>Dễ lắm. Bạn nói cả câu nhé!</Msg>
        <Msg at={at("m4")} who="minh" voice>
          <Mark at={at("c5e")} tone="ok">I would like an iced tea</Mark>, please.
        </Msg>
        <Msg at={at("c5e")} who="claude" voice>Excellent! You ordered a full meal in English.</Msg>
        <Msg at={at("c5v")} who="claude" voice tight>Tuyệt vời! Bạn vừa gọi món hoàn toàn bằng tiếng Anh.</Msg>
      </Chat>
      <Audio name="Chime" src={SFX.chime} from={at("c5e")} volume={0.25} />
    </Stage>
  );
};

const AGES = [
  { id: "a1", ask: "Nói như với trẻ nhỏ", tone: "Vui, rộn ràng", text: "Nào nào, chúng mình cùng nói to nhé! Hello!" },
  { id: "a2", ask: "Nói như với bạn bè", tone: "Thân mật, nhanh gọn", text: "Ê, thử nói Hello xem nào!" },
  { id: "a3", ask: "Nói như với ông bà", tone: "Chậm rãi, lễ phép", text: "Dạ, ông bà cứ từ từ thôi ạ. Mình nói cùng nhau nhé: Hello." },
] as const;
export const AgesScene = ({ starts }: P) => (
  <Stage title="Đổi cách nói theo độ tuổi" starts={starts} bar="call">
    <Chat>
      {AGES.map((a) => (
        <div key={a.id} style={{ flexShrink: 0 }}>
          <Msg at={s(starts, a.id) - 10} who="minh">{a.ask}</Msg>
          <Msg at={s(starts, a.id)} who="claude" voice pop={false}>
            <div style={{ fontSize: 30, fontWeight: 700, color: C.bg }}>{a.tone}</div>
            {a.text}
          </Msg>
        </div>
      ))}
    </Chat>
  </Stage>
);

const ERRORS = [
  ["I go yesterday", "I went yesterday", "Chuyện đã qua"],
  ["I want soup", "I would like soup", "Lịch sự hơn"],
  ["She like tea", "She likes tea", "Động từ thêm s"],
] as const;
export const TestScene = ({ starts }: P) => {
  const { fps } = useVideoConfig();
  const n = s(starts, "n7");
  const cue = (sec: number) => n + Math.round(sec * fps);
  return (
    <Stage title="Kiểm tra cuối tháng" starts={starts}>
      <Chat>
        <Msg at={cue(0.76)} who="minh">Ra bài kiểm tra tháng này cho tôi.</Msg>
        <Msg at={cue(2.0)} who="claude">
          <div style={{ width: 624 }}>
            Bạn đúng 17/20 câu. Lỗi cần nhớ:
            {ERRORS.map(([bad, good, why], i) => (
              <Rise key={bad} at={cue(2.3 + i * 0.24)} style={{ marginTop: 16, backgroundColor: "#fff", borderRadius: 22, padding: "16px 24px", border: `2px solid ${C.line}` }}>
                <div style={{ fontSize: 34, color: C.bad, textDecoration: "line-through" }}>{bad}</div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                  <span style={{ fontWeight: 700, color: C.ok }}>{good}</span>
                  <span style={{ fontSize: 30, color: C.soft }}>{why}</span>
                </div>
              </Rise>
            ))}
          </div>
        </Msg>
        <Msg at={cue(3.42)} who="claude" tight>
          Tháng tới, <Mark at={cue(3.78)} tone="ok">thứ 2 và 4 ôn thì quá khứ</Mark>.
        </Msg>
      </Chat>
    </Stage>
  );
};

export const CtaScene = ({ starts }: P) => {
  const n = s(starts, "n8");
  return (
    <Stage title="Tối nay học buổi đầu tiên" starts={starts}>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", gap: 30 }}>
        <Rise at={0} style={{ fontSize: 58, fontWeight: 800, lineHeight: 1.15, letterSpacing: -1 }}>
          Gia sư riêng, ngay trong điện thoại
        </Rise>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: 12 }}>
          {Array.from({ length: 28 }, (_, i) => (
            <Rise key={i} at={8 + i} style={{ aspectRatio: "1", borderRadius: 22, backgroundColor: i === 0 ? C.ok : C.claude, color: i === 0 ? "#fff" : C.soft, fontSize: 32, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>
              {i === 0 ? <Icon d={ICONS.check} color="#fff" size={56} /> : i + 1}
            </Rise>
          ))}
        </div>
        <Rise at={n + 40} style={{ fontSize: 30, lineHeight: 1.4, color: C.soft }}>
          Claude có thể nhầm, hãy kiểm tra lại. Giọng nói tiếng Việt có thể khác nhau tùy tài khoản. Dành cho người từ 18 tuổi.
        </Rise>
      </div>
    </Stage>
  );
};
