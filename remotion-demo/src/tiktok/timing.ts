import timing from "./narration-timing.json";

// Clips play one after another; each group appears when its clip starts.
// Regenerate with: scripts/generate-voice-vieneu.py --narration src/tiktok/narration.json
//   --timing src/tiktok/narration-timing.json --out public/audio/voice-tiktok
export type TikTokClip = keyof typeof timing;

export const CLIPS: readonly TikTokClip[] = ["hook", "remotion", "gsap", "motion", "cta"];
const LEAD = 0.4;
const GAP = 0.3;
const TAIL = 2.2;

export const plan = (fps: number) => {
  const starts = {} as Record<TikTokClip, number>;
  let t = Math.round(LEAD * fps);
  for (const id of CLIPS) {
    starts[id] = t;
    t += Math.ceil(timing[id] * fps) + Math.round(GAP * fps);
  }
  return { starts, durationInFrames: t + Math.round(TAIL * fps) };
};
