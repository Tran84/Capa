import type { Lang } from "./content";
import en from "./narration-timing.json";
import vi from "./narration-timing-vi.json";

// Scene timing follows the voice-over: each clip starts after the previous one ends,
// and every visual cue is placed at the start of the clip that talks about it.
// Re-run scripts/generate-voice.py after editing narration*.json to update the lengths.

export type ClipId = keyof typeof en;

const TIMING: Record<Lang, Record<ClipId, number>> = { en, vi };

export const TRANSITION_FRAMES = 15;
const LEAD_SECONDS = 0.5;
const GAP_SECONDS = 0.35;
const TAIL_SECONDS = 0.9;

export const voiceSrcPath = (lang: Lang, id: ClipId) =>
  lang === "en" ? `audio/voice/${id}.wav` : `audio/voice-${lang}/${id}.wav`;

export const clipFrames = (lang: Lang, id: ClipId, fps: number) =>
  Math.ceil(TIMING[lang][id] * fps);

type ScenePlan = {
  readonly starts: Record<string, number>;
  readonly durationInFrames: number;
};

/**
 * Lays out clips one after another.
 * `minSeconds` keeps a slot open longer than its clip, e.g. while a command is still typing.
 */
export const planScene = (
  lang: Lang,
  clips: readonly ClipId[],
  fps: number,
  options: {
    readonly tailSeconds?: number;
    readonly minSeconds?: Partial<Record<ClipId, number>>;
  } = {},
): ScenePlan => {
  const starts: Record<string, number> = {};
  const gap = Math.round(GAP_SECONDS * fps);
  let t = Math.round(LEAD_SECONDS * fps);
  for (const id of clips) {
    starts[id] = t;
    const slot = Math.max(
      clipFrames(lang, id, fps),
      Math.ceil((options.minSeconds?.[id] ?? 0) * fps),
    );
    t += slot + gap;
  }
  return {
    starts,
    durationInFrames:
      t - gap + Math.round((options.tailSeconds ?? TAIL_SECONDS) * fps),
  };
};

// The clips each scene narrates, in order.
export const SCENE_CLIPS = {
  intro: ["intro"],
  pipeline: ["pipeline", "pipeline-caption"],
  layer1: ["layer1", "repo1", "repo2", "repo3"],
  layer2: ["layer2", "repo4", "repo5"],
  layer3: ["layer3", "repo6", "repo7", "repo8", "repo9", "repo10"],
  layer4: ["layer4", "repo11", "repo12"],
  layer5: ["layer5", "repo13", "repo14", "repo15", "repo16", "repo17"],
  layer6: ["layer6", "repo18", "repo19", "repo20"],
  workflow: ["workflow", "stepA", "stepB", "stepC", "stepD", "stepE", "stepZ"],
  terminal: ["terminal", "cmd1", "cmd2", "cmd3", "cmd4"],
  outro: ["outro"],
} as const satisfies Record<string, readonly ClipId[]>;

export type SceneName = keyof typeof SCENE_CLIPS;

export const TERMINAL_LINES = [
  {
    clip: "cmd1",
    cmd: "npx create-video@latest --blank my-video",
  },
  { clip: "cmd2", cmd: "npm run dev" },
  {
    clip: "cmd3",
    cmd: "npx remotion render MyVideo out/video.mp4",
  },
  {
    clip: "cmd4",
    cmd: "ffmpeg -i out/video.mp4 -crf 23 out/final.mp4",
  },
] as const;

export const CHARS_PER_SECOND = 32;

const SCENE_OPTIONS: Partial<
  Record<SceneName, Parameters<typeof planScene>[3]>
> = {
  intro: { tailSeconds: 1.2 },
  terminal: {
    tailSeconds: 1.5,
    minSeconds: Object.fromEntries(
      TERMINAL_LINES.map((l) => [
        l.clip,
        l.cmd.length / CHARS_PER_SECOND + 0.4,
      ]),
    ),
  },
  outro: { tailSeconds: 2.5 },
};

export const planFor = (lang: Lang, scene: SceneName, fps: number) =>
  planScene(lang, SCENE_CLIPS[scene], fps, SCENE_OPTIONS[scene]);

export const guideDuration = (lang: Lang, fps: number) => {
  const scenes = Object.keys(SCENE_CLIPS) as SceneName[];
  const total = scenes.reduce(
    (sum, s) => sum + planFor(lang, s, fps).durationInFrames,
    0,
  );
  return total - TRANSITION_FRAMES * (scenes.length - 1);
};
