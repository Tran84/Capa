import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  Interactive,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily, monoFamily } from "../fonts";
import { SFX } from "../guide/sounds";
import { clamp, COLORS } from "../guide/theme";
import { SKILL_GROUPS } from "./skills";
import { CLIPS, plan } from "./timing";

// Vertical 1080×1920 video for TikTok: all 30 skills end up on one screen.
// Content stays inside TikTok's safe area (clear of the caption at the bottom and the buttons on the right).
const SAFE = { top: 110, left: 56, right: 140 };
const MUSIC_VOLUME = 0.22;

export const SkillsTikTok = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const { starts } = plan(fps);
  const total = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);

  const titleIn = interpolate(frame, [0, 0.6 * fps], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.16, 1, 0.3, 1),
  });
  const ctaIn = spring({ frame: frame - starts.cta, fps, config: { damping: 14 } });

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
      <Audio
        name="Music"
        src={SFX.music}
        volume={(f) =>
          MUSIC_VOLUME *
          interpolate(f, [0, fps, durationInFrames - 1.5 * fps, durationInFrames], [0, 1, 1, 0], clamp)
        }
      />
      <Audio name="Riser" src={SFX.riser} volume={0.5} />
      {CLIPS.map((id) => (
        <Audio
          key={id}
          name={`Voice: ${id}`}
          src={staticFile(`audio/voice-tiktok/${id}.wav`)}
          from={starts[id]}
          volume={0.85}
        />
      ))}
      <Audio name="Chime" src={SFX.chime} from={starts.cta} volume={0.45} />

      <div
        style={{
          position: "absolute",
          top: SAFE.top,
          left: SAFE.left,
          right: SAFE.right,
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <Interactive.Div
          name="Title"
          style={{
            opacity: titleIn,
            translate: `0 ${(1 - titleIn) * 40}px`,
            display: "flex",
            flexDirection: "column",
            gap: 6,
            marginBottom: 6,
          }}
        >
          <div style={{ color: COLORS.skills, fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>
            BỘ SKILL LÀM VIDEO BẰNG AI
          </div>
          <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 72, lineHeight: 1.05 }}>
            {total} skill <span style={{ color: COLORS.dim }}>·</span> 1 màn hình
          </div>
        </Interactive.Div>

        {SKILL_GROUPS.map((group) => {
          const at = starts[group.id];
          const groupIn = spring({ frame: frame - at, fps, config: { damping: 16 } });
          const nextIdx = CLIPS.indexOf(group.id) + 1;
          const active = frame >= at && frame < starts[CLIPS[nextIdx]];
          const glow = active ? 1 : frame >= starts.cta ? 0.55 : 0.25;
          return (
            <Interactive.Div
              key={group.id}
              name={group.name}
              style={{
                opacity: groupIn,
                scale: interpolate(groupIn, [0, 1], [0.94, 1]),
                backgroundColor: COLORS.card,
                borderRadius: 26,
                padding: "16px 16px 18px",
                border: `3px solid ${group.color}`,
                borderColor: `color-mix(in srgb, ${group.color} ${glow * 100}%, transparent)`,
                boxShadow: active ? `0 0 40px color-mix(in srgb, ${group.color} 35%, transparent)` : "none",
                display: "flex",
                flexDirection: "column",
                gap: 12,
              }}
            >
              <Audio name={`Pop: ${group.name}`} src={SFX.pop} from={at} volume={0.5} />
              <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: group.color }} />
                <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 38 }}>{group.name}</div>
                <div
                  style={{
                    marginLeft: "auto",
                    color: COLORS.bg,
                    backgroundColor: group.color,
                    fontWeight: 800,
                    fontSize: 24,
                    padding: "4px 16px",
                    borderRadius: 999,
                  }}
                >
                  {group.skills.length} skill
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 9 }}>
                {group.skills.map(([name, label], i) => {
                  const chipIn = spring({
                    frame: frame - at - 6 - i * 2,
                    fps,
                    config: { damping: 18, stiffness: 160 },
                  });
                  return (
                    <div
                      key={name}
                      style={{
                        opacity: chipIn,
                        translate: `0 ${(1 - chipIn) * 18}px`,
                        backgroundColor: COLORS.bg,
                        borderRadius: 12,
                        padding: "8px 11px",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                      }}
                    >
                      <div
                        style={{
                          fontFamily: monoFamily,
                          fontSize: 20,
                          color: group.color,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {name}
                      </div>
                      <div style={{ fontSize: 19, color: COLORS.muted, whiteSpace: "nowrap" }}>{label}</div>
                    </div>
                  );
                })}
              </div>
            </Interactive.Div>
          );
        })}

        <Interactive.Div
          name="Call to action"
          style={{
            opacity: ctaIn,
            scale: interpolate(ctaIn, [0, 1], [0.85, 1]),
            alignSelf: "center",
            marginTop: 6,
            backgroundColor: COLORS.skills,
            color: COLORS.text,
            fontWeight: 800,
            fontSize: 32,
            padding: "14px 30px",
            borderRadius: 999,
          }}
        >
          Lưu lại · Theo dõi để học từng skill
        </Interactive.Div>
      </div>
    </AbsoluteFill>
  );
};

export const skillsTikTokDuration = (fps: number) => plan(fps).durationInFrames;
