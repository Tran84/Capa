import {
  linearTiming,
  springTiming,
  TransitionSeries,
} from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { slide } from "@remotion/transitions/slide";
import { Audio } from "@remotion/media";
import { useVideoConfig } from "remotion";
import { SFX } from "./sounds";
import { LayerScene } from "./LayerScene";
import { GuideIntro } from "./IntroScene";
import { GuideOutro } from "./OutroScene";
import { GuidePipeline } from "./PipelineScene";
import { GuideTerminal } from "./TerminalScene";
import { COLORS } from "./theme";
import { GuideWorkflow } from "./WorkflowScene";

// 11 scenes = 2250 frames, minus 10 transitions × 15 frames = 2100 frames (70 s at 30 fps).

const slideIn = slide({ direction: "from-right" });
const slideTiming = springTiming({
  config: { damping: 200 },
  durationInFrames: 15,
});
const fadeTiming = linearTiming({ durationInFrames: 15 });

export const RepoGuide = () => {
  const { fps } = useVideoConfig();

  return (
    <>
      <Audio name="Music" src={SFX.music} volume={0.8} />
      <TransitionSeries name="Scenes">
        <TransitionSeries.Sequence name="Intro" durationInFrames={4 * fps}>
          <GuideIntro />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence name="Pipeline" durationInFrames={6 * fps}>
          <GuidePipeline />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 1: Agent skills"
          durationInFrames={7 * fps}
        >
          <LayerScene
            layer={1}
            title="Agent skills"
            summary="Bộ quy tắc giúp Claude biết cách làm video đúng chuẩn"
            color={COLORS.skills}
            repos={[
              {
                number: 1,
                name: "Remotion Skills",
                repo: "remotion-dev/skills",
                role: "Hướng dẫn tạo, dựng cảnh, phụ đề và render video Remotion",
              },
              {
                number: 2,
                name: "Motion AI Kit",
                repo: "motiondivision/ai-kit",
                role: "Skill cho Motion: hiệu ứng, spring, tra cứu API",
              },
              {
                number: 3,
                name: "GSAP Skills",
                repo: "greensock/gsap-skills",
                role: "Skill chính thức GSAP: timeline, easing, plugin",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 2: Design"
          durationInFrames={6 * fps}
        >
          <LayerScene
            layer={2}
            title="Design"
            summary="Chuẩn bị hình ảnh và đồ họa vector cho video"
            color={COLORS.design}
            repos={[
              {
                number: 4,
                name: "SVGO",
                repo: "svg/svgo",
                role: "Tối ưu file SVG: nhẹ hơn, sạch hơn trước khi animate",
              },
              {
                number: 5,
                name: "Satori",
                repo: "vercel/satori",
                role: "Biến HTML/JSX thành SVG: thumbnail, ảnh bìa, OG image",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 3: Animation"
          durationInFrames={8 * fps}
        >
          <LayerScene
            layer={3}
            title="Animation"
            summary="Thư viện chuyển động cho chữ, hình và nhân vật"
            color={COLORS.animation}
            repos={[
              {
                number: 6,
                name: "GSAP",
                repo: "greensock/GSAP",
                role: "Timeline mạnh mẽ, easing phong phú, điều khiển theo frame",
              },
              {
                number: 7,
                name: "Anime.js",
                repo: "juliangarnier/anime",
                role: "Animation nhẹ cho CSS, SVG và đối tượng JavaScript",
              },
              {
                number: 8,
                name: "Motion",
                repo: "motiondivision/motion",
                role: "Animation cho React: spring, layout, gesture",
              },
              {
                number: 9,
                name: "Rive",
                repo: "rive-app/rive-wasm",
                role: "Phát file .riv: hoạt hình tương tác có state machine",
              },
              {
                number: 10,
                name: "dotLottie",
                repo: "LottieFiles/dotlottie-web",
                role: "Phát hoạt hình Lottie (.lottie, .json) từ After Effects",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 4: Video"
          durationInFrames={6 * fps}
        >
          <LayerScene
            layer={4}
            title="Video"
            summary="Công cụ dựng video bằng code"
            color={COLORS.video}
            repos={[
              {
                number: 11,
                name: "Remotion",
                repo: "remotion-dev/remotion",
                role: "Viết video bằng React, xem trước trong Studio, render ra MP4",
              },
              {
                number: 12,
                name: "Motion Canvas",
                repo: "motion-canvas/motion-canvas",
                role: "Video bằng TypeScript theo kiểu generator, mạnh cho giải thích kỹ thuật",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 5: 3D"
          durationInFrames={8 * fps}
        >
          <LayerScene
            layer={5}
            title="3D"
            summary="Đưa không gian ba chiều vào video"
            color={COLORS.three}
            repos={[
              {
                number: 13,
                name: "Three.js",
                repo: "mrdoob/three.js",
                role: "Engine 3D WebGL: mô hình, ánh sáng, camera",
              },
              {
                number: 14,
                name: "React Three Fiber",
                repo: "pmndrs/react-three-fiber",
                role: "Viết cảnh Three.js bằng component React",
              },
              {
                number: 15,
                name: "Drei",
                repo: "pmndrs/drei",
                role: "Component dựng sẵn: chữ 3D, môi trường, điều khiển camera",
              },
              {
                number: 16,
                name: "React Three Rapier",
                repo: "pmndrs/react-three-rapier",
                role: "Vật lý: rơi, va chạm, trọng lực",
              },
              {
                number: 17,
                name: "React Postprocessing",
                repo: "pmndrs/react-postprocessing",
                role: "Hậu kỳ 3D: bloom, độ sâu trường ảnh, nhiễu hạt",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={slideIn}
          timing={slideTiming}
        />
        <TransitionSeries.Sequence
          name="Layer 6: Audio & publishing"
          durationInFrames={7 * fps}
        >
          <LayerScene
            layer={6}
            title="Âm thanh & xuất bản"
            summary="Âm thanh, xử lý media và xuất file cuối cùng"
            color={COLORS.audio}
            repos={[
              {
                number: 18,
                name: "Howler.js",
                repo: "goldfire/howler.js",
                role: "Phát âm thanh trên web và player tương tác",
              },
              {
                number: 19,
                name: "Mediabunny",
                repo: "Vanilagy/mediabunny",
                role: "Đọc, ghi, chuyển mã video và âm thanh bằng JavaScript",
              },
              {
                number: 20,
                name: "FFmpeg",
                repo: "FFmpeg/FFmpeg",
                role: "Cắt, ghép, nén, đổi định dạng: khâu hoàn thiện cuối cùng",
              },
            ]}
          />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence name="Workflow" durationInFrames={9 * fps}>
          <GuideWorkflow />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence name="Terminal" durationInFrames={9 * fps}>
          <GuideTerminal />
        </TransitionSeries.Sequence>
        <TransitionSeries.Transition
          presentation={fade()}
          timing={fadeTiming}
        />
        <TransitionSeries.Sequence name="Outro" durationInFrames={5 * fps}>
          <GuideOutro />
        </TransitionSeries.Sequence>
      </TransitionSeries>
    </>
  );
};
