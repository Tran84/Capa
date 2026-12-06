import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./fonts";

// Template-controlled list: the cards animate as one staggered group.
const LAYERS = [
  {
    label: "Agent skills",
    detail: "Remotion · Motion · GSAP",
    color: "#ff5e3a",
  },
  { label: "Design", detail: "SVGO · Satori", color: "#ffb020" },
  {
    label: "Animation",
    detail: "GSAP · Anime.js · Motion · Rive · Lottie",
    color: "#3ad29f",
  },
  { label: "Video", detail: "Remotion · Motion Canvas", color: "#3aa0ff" },
  { label: "3D", detail: "Three.js · R3F · Drei · Rapier", color: "#a26bff" },
  {
    label: "Âm thanh & xuất bản",
    detail: "Howler · Mediabunny · FFmpeg",
    color: "#ff6bb5",
  },
];

const LayerCard = ({
  index,
  label,
  detail,
  color,
}: {
  readonly index: number;
  readonly label: string;
  readonly detail: string;
  readonly color: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const start = 0.4 * fps + index * 0.18 * fps;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "0 44px",
        height: 250,
        borderRadius: 28,
        backgroundColor: "#16213a",
        borderLeft: `12px solid ${color}`,
        opacity: interpolate(frame, [start, start + 0.4 * fps], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        translate: interpolate(
          frame,
          [start, start + 0.8 * fps],
          ["0px 60px", "0px 0px"],
          {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 200 }),
          },
        ),
      }}
    >
      <div
        style={{ fontFamily, fontWeight: 700, fontSize: 52, color: "#ffffff" }}
      >
        {label}
      </div>
      <div
        style={{
          fontFamily,
          fontWeight: 400,
          fontSize: 32,
          color: "#b8c4d6",
          marginTop: 10,
        }}
      >
        {detail}
      </div>
    </div>
  );
};

const LayersSceneInner = ({ heading }: { readonly heading: string }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="Heading"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 88,
          color: "#ffffff",
          marginBottom: 56,
          opacity: interpolate(frame, [0, 0.5 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {heading}
      </Interactive.Div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 32,
          width: 1600,
        }}
      >
        {LAYERS.map((layer, i) => (
          <LayerCard
            key={layer.label}
            index={i}
            label={layer.label}
            detail={layer.detail}
            color={layer.color}
          />
        ))}
      </div>
    </>
  );
};

export const LayersScene = Interactive.create({
  Component: LayersSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    heading: { type: "string", default: "", description: "Heading" },
  },
});
