import timing from "./narration-timing.json";
import { type GroupId, SKILL_GROUPS } from "./skills";

// Scenes follow the voice-over: clips play one after another, and each card appears when its clip starts.
// Regenerate the voice with:
//   scripts/generate-voice-vieneu.py --narration src/tiktok/narration.json
//     --timing src/tiktok/narration-timing.json --out public/audio/voice-tiktok
export type TikTokClip = keyof typeof timing;

export const TRANSITION = 12;
const LEAD = 0.45;
const GAP = 0.35;

export const SCENES = {
  intro: { clips: ["hook"], tail: 0.8 },
  remotion: { clips: clipsFor("remotion"), tail: 0.8 },
  gsap: { clips: clipsFor("gsap"), tail: 0.8 },
  motion: { clips: clipsFor("motion"), tail: 0.8 },
  overview: { clips: ["outro", "cta"], tail: 3 },
} as const satisfies Record<string, { clips: readonly TikTokClip[]; tail: number }>;
export type SceneName = keyof typeof SCENES;

function clipsFor(id: GroupId): TikTokClip[] {
  const group = SKILL_GROUPS.find((g) => g.id === id)!;
  return [id, ...group.skills.map(([name]) => `${id}-${name}` as TikTokClip)];
}

export const planScene = (scene: SceneName, fps: number) => {
  const starts: Record<string, number> = {};
  let t = Math.round(LEAD * fps);
  for (const id of SCENES[scene].clips) {
    starts[id] = t;
    t += Math.ceil(timing[id] * fps) + Math.round(GAP * fps);
  }
  return { starts, durationInFrames: t + Math.round(SCENES[scene].tail * fps) };
};

export const totalDuration = (fps: number) => {
  const names = Object.keys(SCENES) as SceneName[];
  return names.reduce((sum, s) => sum + planScene(s, fps).durationInFrames, 0) - TRANSITION * (names.length - 1);
};
