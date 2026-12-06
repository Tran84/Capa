import { Audio } from "@remotion/media";
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily, monoFamily } from "../fonts";
import type { Lang } from "./content";
import { SceneWhoosh, SFX, Voice } from "./sounds";
import { clamp, COLORS } from "./theme";
import type { ClipId } from "./timing";

export type Repo = {
  readonly number: number;
  readonly name: string;
  readonly repo: string;
  readonly role: string;
  readonly clip: ClipId;
};

type Props = {
  readonly lang: Lang;
  readonly layerLabel: string;
  readonly layer: number;
  readonly title: string;
  readonly summary: string;
  readonly color: string;
  readonly introClip: ClipId;
  readonly starts: Record<string, number>;
  readonly repos: readonly Repo[];
};

const RepoRow = ({
  lang,
  start,
  repo,
  color,
  compact,
}: {
  readonly lang: Lang;
  readonly start: number;
  readonly repo: Repo;
  readonly color: string;
  readonly compact: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Audio
        name={`Pop ${repo.name}`}
        src={SFX.pop}
        from={start}
        volume={0.45}
      />
      <Voice lang={lang} id={repo.clip} at={start} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 36,
          padding: compact ? "14px 36px" : "22px 40px",
          borderRadius: 26,
          backgroundColor: COLORS.card,
          opacity: interpolate(
            frame,
            [start, start + 0.35 * fps],
            [0, 1],
            clamp,
          ),
          translate: interpolate(
            frame,
            [start, start + 0.7 * fps],
            ["-80px 0px", "0px 0px"],
            { ...clamp, easing: Easing.spring({ damping: 200 }) },
          ),
        }}
      >
        <div
          style={{
            flexShrink: 0,
            width: compact ? 72 : 84,
            height: compact ? 72 : 84,
            borderRadius: compact ? 36 : 42,
            backgroundColor: color,
            color: COLORS.bg,
            fontFamily,
            fontWeight: 800,
            fontSize: compact ? 34 : 40,
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          {repo.number}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
            <span
              style={{
                fontFamily,
                fontWeight: 700,
                fontSize: compact ? 44 : 48,
                color: COLORS.text,
              }}
            >
              {repo.name}
            </span>
            <span
              style={{
                fontFamily: monoFamily,
                fontSize: compact ? 26 : 28,
                color: COLORS.dim,
              }}
            >
              {repo.repo}
            </span>
          </div>
          <div
            style={{
              fontFamily,
              fontSize: compact ? 32 : 36,
              color: COLORS.muted,
            }}
          >
            {repo.role}
          </div>
        </div>
      </div>
    </>
  );
};

export const LayerScene = ({
  lang,
  layerLabel,
  layer,
  title,
  summary,
  color,
  introClip,
  starts,
  repos,
}: Props) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Layers with many repos use tighter rows so the whole list fits in the frame.
  const compact = repos.length > 3;

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.bg,
        padding: "60px 160px",
        flexDirection: "column",
        justifyContent: "center",
      }}
    >
      <SceneWhoosh />
      <Voice lang={lang} id={introClip} at={starts[introClip]} />
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 24,
          opacity: interpolate(frame, [0, 0.4 * fps], [0, 1], clamp),
        }}
      >
        <div
          style={{
            width: 56,
            height: 12,
            borderRadius: 6,
            backgroundColor: color,
          }}
        />
        <div
          style={{
            fontFamily,
            fontWeight: 700,
            fontSize: 36,
            letterSpacing: 5,
            color,
          }}
        >
          {layerLabel} {layer} / 6
        </div>
      </div>
      <div
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 96,
          color: COLORS.text,
          marginTop: 14,
          opacity: interpolate(frame, [0.1 * fps, 0.6 * fps], [0, 1], clamp),
          translate: interpolate(
            frame,
            [0.1 * fps, 0.9 * fps],
            ["0px 40px", "0px 0px"],
            { ...clamp, easing: Easing.spring({ damping: 200 }) },
          ),
        }}
      >
        {title}
      </div>
      <div
        style={{
          fontFamily,
          fontSize: 42,
          color: COLORS.muted,
          marginTop: 8,
          marginBottom: compact ? 32 : 44,
          opacity: interpolate(frame, [0.3 * fps, 0.8 * fps], [0, 1], clamp),
        }}
      >
        {summary}
      </div>
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: compact ? 14 : 20,
        }}
      >
        {repos.map((repo) => (
          <RepoRow
            key={repo.repo}
            lang={lang}
            start={starts[repo.clip]}
            repo={repo}
            color={color}
            compact={compact}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
