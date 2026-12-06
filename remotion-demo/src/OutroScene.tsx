import {
  Easing,
  Interactive,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { fontFamily } from "./fonts";

const OutroSceneInner = ({
  headline,
  caption,
}: {
  readonly headline: string;
  readonly caption: string;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <>
      <Interactive.Div
        name="Headline"
        style={{
          fontFamily,
          fontWeight: 800,
          fontSize: 120,
          color: "#0b1220",
          textAlign: "center",
          scale: interpolate(frame, [0, 0.8 * fps], [0.6, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
            easing: Easing.spring({ damping: 12 }),
            output: "perceptual-scale",
          }),
          opacity: interpolate(frame, [0, 0.3 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {headline}
      </Interactive.Div>
      <Interactive.Div
        name="Caption"
        style={{
          fontFamily,
          fontWeight: 400,
          fontSize: 48,
          color: "#3a2a20",
          marginTop: 36,
          opacity: interpolate(frame, [0.6 * fps, 1.2 * fps], [0, 1], {
            extrapolateLeft: "clamp",
            extrapolateRight: "clamp",
          }),
        }}
      >
        {caption}
      </Interactive.Div>
    </>
  );
};

export const OutroScene = Interactive.create({
  Component: OutroSceneInner,
  layout: "absolute-fill",
  schema: {
    ...Interactive.backgroundSchema,
    headline: { type: "string", default: "", description: "Headline" },
    caption: { type: "string", default: "", description: "Caption" },
  },
});
