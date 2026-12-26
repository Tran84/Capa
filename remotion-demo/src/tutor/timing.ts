import timing from "./narration-timing.json";

// The video follows the voice-over: clips play one after another and each cue starts with its clip.
// Voice: Trúc Ly (skill voice-truc-ly), files in public/audio/voice-gia-su/.
export type TutorClip = keyof typeof timing;

export const TRANSITION = 12;
const LEAD = 0.4;
const GAP = 0.35;

export const SCENES = {
  intro: { clips: ["s1"], tail: 0.7 },
  step1: { clips: ["s2"], tail: 0.8 },
  step2: { clips: ["s3"], tail: 1.0 },
  step3: { clips: ["s4"], tail: 0.9 },
  hint: { clips: ["s5a", "s5b"], tail: 1.0 },
  step4: { clips: ["s6"], tail: 0.9 },
  safety: { clips: ["s7a", "s7b"], tail: 1.0 },
  others: { clips: ["s8"], tail: 0.8 },
  cta: { clips: ["s9"], tail: 2.8 },
} as const satisfies Record<string, { clips: readonly TutorClip[]; tail: number }>;
export type SceneName = keyof typeof SCENES;

export const clipSeconds = (id: TutorClip) => timing[id];

export const planScene = (scene: SceneName, fps: number) => {
  const starts: Record<string, number> = {};
  let t = Math.round(LEAD * fps);
  for (const id of SCENES[scene].clips) {
    starts[id] = t;
    t += Math.ceil(timing[id] * fps) + Math.round(GAP * fps);
  }
  return { starts, durationInFrames: t + Math.round(SCENES[scene].tail * fps) };
};

export const tutorDuration = (fps: number) => {
  const names = Object.keys(SCENES) as SceneName[];
  return names.reduce((sum, s) => sum + planScene(s, fps).durationInFrames, 0) - TRANSITION * (names.length - 1);
};
