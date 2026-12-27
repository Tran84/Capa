import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  Sequence,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "../fonts";
import { SFX } from "../guide/sounds";
import { clamp } from "../guide/theme";
import { clipId, CREDITS, type Lang, narrationOf, planReel, REELS, type ReelId, voiceReady, voiceSrc } from "./reels";
import { VISUALS } from "./visuals";

// Vertical 1080×1920 Reel. Content stays clear of the Reels caption at the bottom and the buttons on the right.
export const SAFE = { top: 130, left: 64, right: 150, bottom: 380 };
const BG = "#0b1220";
const MUSIC_VOLUME = 0.2;

export type ClaudeReelProps = { readonly reel: ReelId; readonly lang: Lang };

export const ClaudeReel = ({ reel: reelId, lang }: ClaudeReelProps) => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const reel = REELS[reelId];
  const { starts } = planReel(reel, lang, fps);
  const step = Math.max(0, starts.filter((s: number) => frame >= s).length - 1);
  const since = frame - starts[step];
  const Visual = VISUALS[reelId];
  const last = reel.headlines.length - 1;

  return (
    <AbsoluteFill style={{ backgroundColor: BG, fontFamily, color: "#fff" }}>
      <Glow accent={reel.accent} />
      <Audio
        name="Music"
        src={SFX.music}
        volume={(f) =>
          MUSIC_VOLUME * interpolate(f, [0, fps, durationInFrames - 2 * fps, durationInFrames], [0, 1, 1, 0], clamp)
        }
      />
      <Audio name="Riser" src={SFX.riser} volume={0.35} />
      {reel.headlines.map((_, i) => (
        <Sequence key={i} from={starts[i]} name={`Beat ${i}`} layout="none">
          {i > 0 ? <Audio name="Whoosh" src={SFX.whoosh} volume={0.35} /> : null}
          {voiceReady(lang) ? (
            <Audio name={`Voice ${clipId(reelId, i)}`} src={staticFile(voiceSrc(lang, clipId(reelId, i)))} volume={0.9} />
          ) : null}
        </Sequence>
      ))}

      <div style={{ position: "absolute", top: SAFE.top, left: SAFE.left, right: SAFE.right }}>
        <div style={{ color: reel.accent, fontWeight: 800, fontSize: 30, letterSpacing: 4 }}>{reel.kicker[lang]}</div>
        <Headline key={step} since={since} text={reel.headlines[step][lang]} />
      </div>

      <div style={{ position: "absolute", top: 470, left: 0, right: 0, height: 900 }}>
        <Visual step={step} since={since} lang={lang} accent={reel.accent} />
      </div>

      <Subtitle key={`sub-${step}`} since={since} text={narrationOf(lang, clipId(reelId, step))} accent={reel.accent} />

      {step === last ? (
        <div
          style={{
            position: "absolute",
            bottom: SAFE.bottom - 70,
            left: SAFE.left,
            right: SAFE.right,
            fontSize: 22,
            color: "#7d8aa3",
            opacity: interpolate(since, [0, 15], [0, 1], clamp),
          }}
        >
          {CREDITS[lang]}
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const Glow = ({ accent }: { readonly accent: string }) => {
  const frame = useCurrentFrame();
  const x = 50 + 18 * Math.sin(frame / 70);
  const y = 42 + 10 * Math.cos(frame / 90);
  return (
    <AbsoluteFill
      style={{ background: `radial-gradient(circle at ${x}% ${y}%, ${accent}33 0%, transparent 55%)` }}
    />
  );
};

const Headline = ({ text, since }: { readonly text: string; readonly since: number }) => {
  const { fps } = useVideoConfig();
  const t = interpolate(since, [0, 0.5 * fps], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
      <div
        style={{
          marginTop: 14,
          fontWeight: 800,
          fontSize: 84,
          lineHeight: 1.05,
          opacity: t,
          translate: `0 ${(1 - t) * 36}px`,
        }}
      >
        {text}
      </div>
  );
};

const Subtitle = ({ text, accent, since }: { readonly text: string; readonly accent: string; readonly since: number }) => {
  const { fps } = useVideoConfig();
  const s = spring({ frame: since, fps, config: { damping: 200 }, durationInFrames: 12 });
  return (
    <div
      style={{
        position: "absolute",
        bottom: SAFE.bottom + 20,
        left: SAFE.left,
        right: SAFE.right,
        opacity: s,
        translate: `0 ${(1 - s) * 20}px`,
      }}
    >
      <div
        style={{
          display: "inline",
          fontSize: 40,
          fontWeight: 700,
          lineHeight: 1.45,
          backgroundColor: "rgba(0,0,0,0.55)",
          boxDecorationBreak: "clone",
          WebkitBoxDecorationBreak: "clone",
          padding: "4px 14px",
          borderLeft: `6px solid ${accent}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
