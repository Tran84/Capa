import {
  linearTiming,
  springTiming,
  TransitionSeries,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { useVideoConfig } from "remotion";
import { IntroScene } from "./IntroScene";
import { LayersScene } from "./LayersScene";
import { OutroScene } from "./OutroScene";

export const ToolkitVideo = () => {
  const { fps } = useVideoConfig();

  return (
    <TransitionSeries name="Scenes">
      <TransitionSeries.Sequence name="Intro" durationInFrames={3 * fps}>
        <IntroScene
          name="Intro"
          title="Motion Toolkit"
          subtitle="20 công cụ làm video, animation và 3D"
          style={{
            backgroundColor: "#0b1220",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={slide({ direction: "from-right" })}
        timing={springTiming({
          config: { damping: 200 },
          durationInFrames: 20,
        })}
      />
      <TransitionSeries.Sequence name="Layers" durationInFrames={4 * fps}>
        <LayersScene
          name="Layers"
          heading="6 lớp công cụ"
          style={{
            backgroundColor: "#0b1220",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        />
      </TransitionSeries.Sequence>
      <TransitionSeries.Transition
        presentation={fade()}
        timing={linearTiming({ durationInFrames: 15 })}
      />
      <TransitionSeries.Sequence name="Outro" durationInFrames={2.5 * fps}>
        <OutroScene
          name="Outro"
          headline="Sẵn sàng dựng video!"
          caption="Render bằng Remotion · Tran84"
          style={{
            backgroundColor: "#ffb020",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
          }}
        />
      </TransitionSeries.Sequence>
    </TransitionSeries>
  );
};
