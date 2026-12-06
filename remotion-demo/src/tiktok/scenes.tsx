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
import { type Group, SKILL_GROUPS, TOTAL_SKILLS } from "./skills";
import type { TikTokClip } from "./timing";

// Content stays inside TikTok's safe area: clear of the caption at the bottom and the buttons on the right.
export const SAFE = { top: 110, left: 56, right: 140 };

type Starts = Record<string, number>;

export const Voice = ({ id, at }: { readonly id: TikTokClip; readonly at: number }) => (
  <Audio name={`Voice: ${id}`} src={staticFile(`audio/voice-tiktok/${id}.wav`)} from={at} volume={0.85} />
);

const Frame = ({ children }: { readonly children: React.ReactNode }) => (
  <AbsoluteFill style={{ backgroundColor: COLORS.bg, fontFamily }}>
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
      {children}
    </div>
  </AbsoluteFill>
);

const useIn = (at: number, damping = 16) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - at, fps, config: { damping } });
};

const Title = ({ kicker, title, at = 0 }: { readonly kicker: string; readonly title: React.ReactNode; readonly at?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = interpolate(frame - at, [0, 0.6 * fps], [0, 1], { ...clamp, easing: Easing.bezier(0.16, 1, 0.3, 1) });
  return (
    <Interactive.Div
      name="Title"
      style={{ opacity: t, translate: `0 ${(1 - t) * 40}px`, display: "flex", flexDirection: "column", gap: 6, marginBottom: 6 }}
    >
      <div style={{ color: COLORS.skills, fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>{kicker}</div>
      <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 72, lineHeight: 1.05 }}>{title}</div>
    </Interactive.Div>
  );
};

const CountBadge = ({ group, size = 24 }: { readonly group: Group; readonly size?: number }) => (
  <div
    style={{
      color: COLORS.bg,
      backgroundColor: group.color,
      fontWeight: 800,
      fontSize: size,
      padding: "4px 16px",
      borderRadius: 999,
      whiteSpace: "nowrap",
    }}
  >
    {group.skills.length} skill
  </div>
);

// Opening: the promise of the video and the three groups.
export const IntroScene = ({ starts }: { readonly starts: Starts }) => {
  const { fps } = useVideoConfig();
  return (
    <Frame>
      <Audio name="Riser" src={SFX.riser} volume={0.5} />
      <Voice id="hook" at={starts.hook} />
      <Title
        kicker="BỘ SKILL CHO CLAUDE AI"
        title={
          <>
            {TOTAL_SKILLS} skill giúp Claude AI
            <br />
            tự làm video
            <br />
            <span style={{ color: COLORS.skills }}>từ A tới Z</span>
          </>
        }
      />
      <div style={{ height: 40 }} />
      {SKILL_GROUPS.map((group, i) => (
        <IntroGroup key={group.id} group={group} at={starts.hook + Math.round((1.6 + i * 0.9) * fps)} />
      ))}
    </Frame>
  );
};

const IntroGroup = ({ group, at }: { readonly group: Group; readonly at: number }) => {
  const t = useIn(at);
  return (
    <Interactive.Div
      name={group.name}
      style={{
        opacity: t,
        translate: `${(1 - t) * 80}px 0`,
        backgroundColor: COLORS.card,
        borderLeft: `10px solid ${group.color}`,
        borderRadius: 22,
        padding: "26px 28px",
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      <Audio name={`Pop: ${group.name}`} src={SFX.pop} from={at} volume={0.45} />
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 52 }}>{group.name}</div>
        <div style={{ color: COLORS.muted, fontSize: 28 }}>{group.tagline}</div>
      </div>
      <div style={{ marginLeft: "auto" }}>
        <CountBadge group={group} size={30} />
      </div>
    </Interactive.Div>
  );
};

// One group: a large card for the skill being read, and the group's grid with that skill lit up.
export const GroupScene = ({ group, index, starts }: { readonly group: Group; readonly index: number; readonly starts: Starts }) => {
  const frame = useCurrentFrame();
  const ids = group.skills.map(([name]) => `${group.id}-${name}`);
  let current = -1;
  ids.forEach((id, i) => {
    if (frame >= starts[id]) current = i;
  });
  const headerIn = useIn(0);

  return (
    <Frame>
      <Voice id={group.id} at={starts[group.id]} />
      {ids.map((id) => (
        <Voice key={id} id={id as TikTokClip} at={starts[id]} />
      ))}
      {ids.map((id) => (
        <Audio key={`pop-${id}`} name={`Pop: ${id}`} src={SFX.popHigh} from={starts[id]} volume={0.25} />
      ))}
      <Interactive.Div
        name="Group header"
        style={{ opacity: headerIn, display: "flex", flexDirection: "column", gap: 10, marginBottom: 8 }}
      >
        <div style={{ color: group.color, fontWeight: 700, fontSize: 26, letterSpacing: 3 }}>
          NHÓM {index + 1}/{SKILL_GROUPS.length}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 80, lineHeight: 1 }}>{group.name}</div>
          <CountBadge group={group} size={30} />
        </div>
        <div style={{ color: COLORS.muted, fontSize: 30 }}>{group.tagline}</div>
      </Interactive.Div>

      <FocusCard group={group} current={current} starts={starts} ids={ids} />

      <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 12 }}>
        {group.skills.map(([name, label], i) => (
          <SkillChip
            key={name}
            name={name}
            label={label}
            color={group.color}
            at={starts[group.id] + 8 + i * 2}
            state={i === current ? "active" : i < current ? "done" : "todo"}
            large
          />
        ))}
      </div>
    </Frame>
  );
};

const FocusCard = ({
  group,
  current,
  starts,
  ids,
}: {
  readonly group: Group;
  readonly current: number;
  readonly starts: Starts;
  readonly ids: string[];
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const at = current >= 0 ? starts[ids[current]] : 0;
  const t = spring({ frame: frame - at, fps, config: { damping: 18 } });
  const skill = current >= 0 ? group.skills[current] : null;

  return (
    <Interactive.Div
      name="Current skill"
      style={{
        height: 340,
        backgroundColor: COLORS.card,
        border: `3px solid ${group.color}`,
        borderRadius: 26,
        padding: "26px 30px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        gap: 14,
        boxShadow: `0 0 50px color-mix(in srgb, ${group.color} 25%, transparent)`,
      }}
    >
      {skill ? (
        <div style={{ opacity: t, translate: `0 ${(1 - t) * 24}px`, display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 16 }}>
            <div style={{ color: COLORS.dim, fontWeight: 700, fontSize: 30 }}>
              {String(current + 1).padStart(2, "0")}
            </div>
            <div style={{ fontFamily: monoFamily, color: group.color, fontSize: 50, whiteSpace: "nowrap" }}>{skill[0]}</div>
          </div>
          <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 40 }}>{skill[1]}</div>
          <div style={{ color: COLORS.muted, fontSize: 31, lineHeight: 1.3 }}>{skill[2]}</div>
        </div>
      ) : (
        <div style={{ color: COLORS.muted, fontSize: 34, textAlign: "center" }}>
          {group.skills.length} skill {group.name}
        </div>
      )}
    </Interactive.Div>
  );
};

const SkillChip = ({
  name,
  label,
  color,
  at,
  state,
  large = false,
}: {
  readonly large?: boolean;
  readonly name: string;
  readonly label: string;
  readonly color: string;
  readonly at: number;
  readonly state: "active" | "done" | "todo";
}) => {
  const t = useIn(at, 18);
  return (
    <div
      style={{
        opacity: t * (state === "todo" ? 0.55 : 1),
        translate: `0 ${(1 - t) * 18}px`,
        backgroundColor: state === "active" ? color : large ? COLORS.card : COLORS.bg,
        borderRadius: 12,
        padding: large ? "12px 18px" : "8px 11px",
        display: "flex",
        flexDirection: "column",
        gap: 2,
        scale: state === "active" ? 1.04 : 1,
      }}
    >
      <div
        style={{
          fontFamily: monoFamily,
          fontSize: large ? 28 : 20,
          color: state === "active" ? COLORS.bg : color,
          whiteSpace: "nowrap",
          overflow: "hidden",
          textOverflow: "ellipsis",
        }}
      >
        {state === "done" && large ? "✓ " : ""}
        {name}
      </div>
      <div style={{ fontSize: large ? 25 : 19, color: state === "active" ? COLORS.bg : COLORS.muted, whiteSpace: "nowrap" }}>{label}</div>
    </div>
  );
};

// Closing: every skill on one screen, then the call to action.
export const OverviewScene = ({ starts }: { readonly starts: Starts }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const ctaIn = useIn(starts.cta, 14);
  const pulse = 1 + 0.03 * Math.sin(((frame - starts.cta) / fps) * Math.PI * 2) * (frame > starts.cta + fps ? 1 : 0);
  let chip = 0;

  return (
    <Frame>
      <Voice id="outro" at={starts.outro} />
      <Voice id="cta" at={starts.cta} />
      <Audio name="Chime" src={SFX.chime} from={starts.cta} volume={0.45} />
      <Title
        kicker="BỘ SKILL CHO CLAUDE AI"
        title={
          <>
            {TOTAL_SKILLS} skill <span style={{ color: COLORS.dim }}>·</span> 1 màn hình
          </>
        }
      />
      {SKILL_GROUPS.map((group, g) => {
        const groupIn = spring({ frame: frame - g * 6, fps, config: { damping: 16 } });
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
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: group.color }} />
              <div style={{ color: COLORS.text, fontWeight: 800, fontSize: 38 }}>{group.name}</div>
              <div style={{ marginLeft: "auto" }}>
                <CountBadge group={group} />
              </div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 9 }}>
              {group.skills.map(([name, label]) => (
                <SkillChip key={name} name={name} label={label} color={group.color} at={4 + chip++ * 1} state="done" />
              ))}
            </div>
          </Interactive.Div>
        );
      })}
      <Interactive.Div
        name="Call to action"
        style={{
          opacity: ctaIn,
          scale: interpolate(ctaIn, [0, 1], [0.85, 1]) * pulse,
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
        Cài đặt {TOTAL_SKILLS} skill mình để trong phần bình luận ↓
      </Interactive.Div>
    </Frame>
  );
};
