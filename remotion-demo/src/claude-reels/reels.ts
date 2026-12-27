import narrationEn from "./narration-en.json";
import narrationVi from "./narration-vi.json";
import timingEn from "./narration-timing-en.json";
import timingVi from "./narration-timing-vi.json";

// Four vertical Reels about Claude for the week of 7–13/12/2026, made without filming,
// each in English (voice preset en-male-narrator) and Vietnamese (voice preset vi-truc-ly).
//   English:    .venv/bin/python scripts/generate-voice.py --preset en-male-narrator
//                 --narration src/claude-reels/narration-en.json
//                 --timing src/claude-reels/narration-timing-en.json --out public/audio/voice-claude-reels-en
//   Vietnamese: .venv-vieneu/bin/python scripts/generate-voice-vieneu.py
//                 --narration src/claude-reels/narration-vi.json
//                 --timing src/claude-reels/narration-timing-vi.json --out public/audio/voice-claude-reels-vi
// While a timing file has "_estimated": true, its clips do not exist yet
// and that language renders with subtitles and music only.

export type ReelId = "r1" | "r2" | "r3" | "r4";
export type Lang = "en" | "vi";
type Text = Record<Lang, string>;

export type Reel = {
  readonly id: ReelId;
  readonly kicker: Text;
  readonly accent: string;
  readonly headlines: readonly Text[];
};

export const REELS: Record<ReelId, Reel> = {
  r1: {
    id: "r1",
    kicker: { en: "CLAUDE ON APPLE WATCH", vi: "CLAUDE TRÊN APPLE WATCH" },
    accent: "#ff7a45",
    headlines: [
      { en: "No phone needed", vi: "Không cần rút điện thoại" },
      { en: "Claude on Apple Watch, since Dec 1", vi: "Claude trên Apple Watch, từ 01/12" },
      { en: "Running? Just ask", vi: "Đang chạy bộ? Cứ hỏi" },
      { en: "Hands busy? Just ask", vi: "Tay bận? Cứ hỏi" },
      { en: "Meeting prep in 30 seconds", vi: "Chuẩn bị họp trong 30 giây" },
      { en: "Follow for weekly tips", vi: "Follow để xem mẹo mới" },
    ],
  },
  r2: {
    id: "r2",
    kicker: { en: "CLAUDE SHEETS", vi: "CLAUDE SHEETS" },
    accent: "#3ad29f",
    headlines: [
      { en: "From this... to this", vi: "Từ cái này... thành cái này" },
      { en: "Step 1: Paste + describe", vi: "Bước 1: Dán + mô tả" },
      { en: "Step 2: Claude builds it", vi: "Bước 2: Claude tự làm" },
      { en: "Charts + CSV / XLSX export", vi: "Biểu đồ + xuất CSV / XLSX" },
      { en: "Beta · paid plans", vi: "Beta · gói trả phí" },
    ],
  },
  r3: {
    id: "r3",
    kicker: { en: "CLAUDE MEETINGS", vi: "CLAUDE MEETINGS" },
    accent: "#3aa0ff",
    headlines: [
      { en: "AI just joined the call?", vi: "AI vừa vào phòng họp?" },
      { en: "Claude introduces itself", vi: "Claude tự giới thiệu" },
      { en: "Plans drafted mid-meeting", vi: "Soạn kế hoạch khi đang họp" },
      { en: "No more minute-taking", vi: "Không cần ghi biên bản" },
      { en: "Beta · Team & Enterprise", vi: "Beta · Team & Enterprise" },
    ],
  },
  r4: {
    id: "r4",
    kicker: { en: "ARTIFACTS AS APPS", vi: "ARTIFACT THÀNH APP" },
    accent: "#a26bff",
    headlines: [
      { en: "Claude wrote this app", vi: "App này là Claude viết" },
      { en: "Step 1: Describe", vi: "Bước 1: Mô tả" },
      { en: "Step 2: Tweak", vi: "Bước 2: Chỉnh sửa" },
      { en: "Step 3: Install as an app", vi: "Bước 3: Cài thành app" },
      { en: "What would you build?", vi: "Bạn sẽ làm app gì?" },
    ],
  },
};

const NARRATION: Record<Lang, Record<string, string>> = { en: narrationEn, vi: narrationVi };
const TIMING: Record<Lang, Record<string, number | boolean>> = { en: timingEn, vi: timingVi };

export const voiceReady = (lang: Lang) => !TIMING[lang]._estimated;
export const clipId = (reel: ReelId, beat: number) => `${reel}-${beat}`;
export const narrationOf = (lang: Lang, clip: string) => NARRATION[lang][clip] ?? "";
export const voiceSrc = (lang: Lang, clip: string) => `audio/voice-claude-reels-${lang}/${clip}.wav`;

export const CREDITS: Text = {
  en: "Illustration, not the real app · Voice: Piper LibriTTS (CC BY 4.0)",
  vi: "Hình minh họa, không phải giao diện thật · Giọng đọc: VieNeu-TTS · Trúc Ly",
};

const LEAD = 0.4;
const GAP = 0.45;
const TAIL = 1.8;

export const planReel = (reel: Reel, lang: Lang, fps: number) => {
  const starts: number[] = [];
  let t = Math.round(LEAD * fps);
  reel.headlines.forEach((_, i) => {
    starts.push(t);
    t += Math.ceil(Number(TIMING[lang][clipId(reel.id, i)] ?? 3) * fps) + Math.round(GAP * fps);
  });
  return { starts, durationInFrames: t + Math.round(TAIL * fps) };
};
