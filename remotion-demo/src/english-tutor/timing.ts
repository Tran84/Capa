import timing from "./narration-timing.json";

// The video follows the voice-over: clips play one after another and each cue starts with its clip.
// Every spoken line is its own file in public/audio/voice-english-tutor/, so one line can be
// replaced (for example with a recording) by swapping the WAV and its length in narration-timing.json.
export type ClipId = keyof typeof timing;

export const TRANSITION = 10;
const LEAD = 0.35;

// [clip, silence before it in seconds]
type Line = readonly [ClipId, number];
export const SCENES = {
  hook: { lines: [["h1", 0], ["h2e", 0.35], ["h2v", 0.2]], tail: 0.6 },
  skills: { lines: [["n2", 0]], tail: 0.6 },
  ask: { lines: [["n3", 0], ["m0", 0.4]], tail: 1.9 },
  plan: { lines: [["n4", 0.2]], tail: 1.3 },
  calendar: { lines: [["n5", 0]], tail: 1.2 },
  call: {
    lines: [
      ["n6", 0],
      ["c1e", 0.7],
      ["c1v", 0.2],
      ["m1", 0.45],
      ["c2e", 0.4],
      ["c2v", 0.2],
      ["m2", 0.45],
      ["c3e", 0.35],
      ["c3v", 0.2],
      ["m3", 0.5],
      ["c4e", 0.4],
      ["c4v", 0.2],
      ["m4", 0.45],
      ["c5e", 0.35],
      ["c5v", 0.2],
    ],
    tail: 1.0,
  },
  ages: { lines: [["n9", 0], ["a1", 0.5], ["a2", 0.5], ["a3", 0.5]], tail: 0.7 },
  test: { lines: [["n7", 0]], tail: 1.2 },
  cta: { lines: [["n8", 0]], tail: 2.6 },
} as const satisfies Record<string, { lines: readonly Line[]; tail: number }>;

export type SceneName = keyof typeof SCENES;
export type Starts = Partial<Record<ClipId, number>>;

export const clipFrames = (id: ClipId, fps: number) => Math.ceil(timing[id] * fps);

export const planScene = (scene: SceneName, fps: number) => {
  const starts: Starts = {};
  let t = Math.round(LEAD * fps);
  for (const [id, gap] of SCENES[scene].lines) {
    t += Math.round(gap * fps);
    starts[id] = t;
    t += clipFrames(id, fps);
  }
  return { starts, durationInFrames: t + Math.round(SCENES[scene].tail * fps) };
};

export const englishTutorDuration = (fps: number) => {
  const names = Object.keys(SCENES) as SceneName[];
  return names.reduce((sum, s) => sum + planScene(s, fps).durationInFrames, 0) - TRANSITION * (names.length - 1);
};
