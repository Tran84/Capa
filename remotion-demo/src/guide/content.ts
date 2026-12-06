// On-screen text for each language. The spoken text lives in narration*.json.

export type Lang = "en" | "vi";

type Pair = { readonly title: string; readonly detail: string };

export type GuideContent = {
  readonly intro: {
    readonly kicker: string;
    readonly titleTop: string;
    readonly titleBottom: string;
    readonly subtitle: string;
  };
  readonly pipeline: {
    readonly heading: string;
    readonly subheading: string;
    readonly stages: readonly { label: string; note: string }[];
    readonly caption: string;
  };
  readonly layerLabel: string;
  readonly layers: readonly { title: string; summary: string }[];
  readonly roles: readonly string[]; // one per repo, in repo order
  readonly workflow: {
    readonly heading: string;
    readonly steps: readonly Pair[];
  };
  readonly terminal: {
    readonly heading: string;
    readonly notes: readonly string[];
  };
  readonly outro: {
    readonly line1: string;
    readonly line2: string;
    readonly stats: string;
    readonly credit: string;
  };
};

// The 20 repos, grouped by layer. Names and paths are the same in every language.
export const REPOS = [
  { layer: 1, name: "Remotion Skills", repo: "remotion-dev/skills" },
  { layer: 1, name: "Motion AI Kit", repo: "motiondivision/ai-kit" },
  { layer: 1, name: "GSAP Skills", repo: "greensock/gsap-skills" },
  { layer: 2, name: "SVGO", repo: "svg/svgo" },
  { layer: 2, name: "Satori", repo: "vercel/satori" },
  { layer: 3, name: "GSAP", repo: "greensock/GSAP" },
  { layer: 3, name: "Anime.js", repo: "juliangarnier/anime" },
  { layer: 3, name: "Motion", repo: "motiondivision/motion" },
  { layer: 3, name: "Rive", repo: "rive-app/rive-wasm" },
  { layer: 3, name: "dotLottie", repo: "LottieFiles/dotlottie-web" },
  { layer: 4, name: "Remotion", repo: "remotion-dev/remotion" },
  { layer: 4, name: "Motion Canvas", repo: "motion-canvas/motion-canvas" },
  { layer: 5, name: "Three.js", repo: "mrdoob/three.js" },
  { layer: 5, name: "React Three Fiber", repo: "pmndrs/react-three-fiber" },
  { layer: 5, name: "Drei", repo: "pmndrs/drei" },
  { layer: 5, name: "React Three Rapier", repo: "pmndrs/react-three-rapier" },
  {
    layer: 5,
    name: "React Postprocessing",
    repo: "pmndrs/react-postprocessing",
  },
  { layer: 6, name: "Howler.js", repo: "goldfire/howler.js" },
  { layer: 6, name: "Mediabunny", repo: "Vanilagy/mediabunny" },
  { layer: 6, name: "FFmpeg", repo: "FFmpeg/FFmpeg" },
] as const;

export const CONTENT: Record<Lang, GuideContent> = {
  en: {
    intro: {
      kicker: "VIDEO GUIDE",
      titleTop: "20 GitHub repos",
      titleBottom: "for Claude to make videos",
      subtitle: "From A to Z: script → motion → 3D → sound → MP4",
    },
    pipeline: {
      heading: "The big picture",
      subheading: "6 layers, each handling one step of the pipeline",
      stages: [
        { label: "Skills", note: "Teach the agent" },
        { label: "Design", note: "SVG & images" },
        { label: "Animation", note: "Motion" },
        { label: "Video", note: "Scenes" },
        { label: "3D", note: "Space" },
        { label: "Audio", note: "& publishing" },
      ],
      caption: "Agent reads skills → writes React → renders MP4",
    },
    layerLabel: "LAYER",
    layers: [
      {
        title: "Agent skills",
        summary: "Rules that teach Claude to make videos the right way",
      },
      {
        title: "Design",
        summary: "Prepare images and vector graphics for the video",
      },
      {
        title: "Animation",
        summary: "Libraries that move text, shapes and characters",
      },
      { title: "Video", summary: "Tools for building video with code" },
      { title: "3D", summary: "Bring three-dimensional space into the video" },
      {
        title: "Audio & publishing",
        summary: "Sound, media processing and the final file",
      },
    ],
    roles: [
      "Create, edit, caption and render Remotion videos",
      "Skills for Motion: effects, springs, API lookup",
      "Official GSAP skills: timelines, easing, plugins",
      "Optimize SVG files: smaller and cleaner before animating",
      "Turn HTML/JSX into SVG: thumbnails, covers, social images",
      "Powerful timelines and rich easing, driven frame by frame",
      "Lightweight animation for CSS, SVG and JavaScript objects",
      "Animation for React: springs, layout, gestures",
      "Play .riv files: interactive animation with state machines",
      "Play Lottie animations (.lottie, .json) from After Effects",
      "Write video in React, preview in the Studio, render to MP4",
      "Video in TypeScript with generators, great for explainers",
      "WebGL 3D engine: models, lights, cameras",
      "Write Three.js scenes as React components",
      "Ready-made helpers: 3D text, environments, camera controls",
      "Physics: falling, collisions, gravity",
      "3D post effects: bloom, depth of field, film grain",
      "Play audio on the web and in interactive players",
      "Read, write and convert video and audio in JavaScript",
      "Cut, join, compress, convert: the final finishing step",
    ],
    workflow: {
      heading: "The workflow, A to Z",
      steps: [
        {
          title: "Load the skills",
          detail: "Remotion, Motion and GSAP skills teach Claude the rules",
        },
        {
          title: "Create the project",
          detail: "npx create-video: a React project with Remotion ready",
        },
        {
          title: "Prepare assets",
          detail:
            "SVGO optimizes SVG, Satori renders images, Rive & Lottie animate",
        },
        {
          title: "Write scenes in React",
          detail: "GSAP, Anime.js, Motion driven by frame; Three.js for 3D",
        },
        {
          title: "Preview & adjust",
          detail: "Remotion Studio: edit text, colors and timing live",
        },
        {
          title: "Render & finish",
          detail:
            "remotion render → FFmpeg or Mediabunny to compress and convert",
        },
      ],
    },
    terminal: {
      heading: "Four commands are enough",
      notes: [
        "# create the project",
        "# open the Studio to preview",
        "# render the MP4",
        "# compress the final cut",
      ],
    },
    outro: {
      line1: "One prompt.",
      line2: "One finished video.",
      stats: "20 repos · 6 layers · 1 render command",
      credit:
        "github.com/Tran84 · Made with Remotion · Voice: Piper LibriTTS (CC BY 4.0)",
    },
  },
  vi: {
    intro: {
      kicker: "VIDEO HƯỚNG DẪN",
      titleTop: "20 repo GitHub",
      titleBottom: "để Claude tự làm video",
      subtitle: "Từ A tới Z: kịch bản → chuyển động → 3D → âm thanh → MP4",
    },
    pipeline: {
      heading: "Bức tranh tổng thể",
      subheading: "6 lớp, mỗi lớp đảm nhận một khâu của quy trình",
      stages: [
        { label: "Skills", note: "Dạy agent" },
        { label: "Design", note: "SVG & ảnh" },
        { label: "Animation", note: "Chuyển động" },
        { label: "Video", note: "Dựng cảnh" },
        { label: "3D", note: "Không gian" },
        { label: "Âm thanh", note: "& xuất bản" },
      ],
      caption: "Agent đọc skill → viết React → render ra MP4",
    },
    layerLabel: "LỚP",
    layers: [
      {
        title: "Agent skills",
        summary: "Bộ quy tắc giúp Claude biết cách làm video đúng chuẩn",
      },
      {
        title: "Design",
        summary: "Chuẩn bị hình ảnh và đồ họa vector cho video",
      },
      {
        title: "Animation",
        summary: "Thư viện chuyển động cho chữ, hình và nhân vật",
      },
      { title: "Video", summary: "Công cụ dựng video bằng code" },
      { title: "3D", summary: "Đưa không gian ba chiều vào video" },
      {
        title: "Âm thanh & xuất bản",
        summary: "Âm thanh, xử lý media và xuất file cuối cùng",
      },
    ],
    roles: [
      "Hướng dẫn tạo, dựng cảnh, phụ đề và render video Remotion",
      "Skill cho Motion: hiệu ứng, spring, tra cứu API",
      "Skill chính thức GSAP: timeline, easing, plugin",
      "Tối ưu file SVG: nhẹ hơn, sạch hơn trước khi animate",
      "Biến HTML/JSX thành SVG: thumbnail, ảnh bìa, ảnh chia sẻ",
      "Timeline mạnh mẽ, easing phong phú, điều khiển theo frame",
      "Animation nhẹ cho CSS, SVG và đối tượng JavaScript",
      "Animation cho React: spring, layout, gesture",
      "Phát file .riv: hoạt hình tương tác có state machine",
      "Phát hoạt hình Lottie (.lottie, .json) từ After Effects",
      "Viết video bằng React, xem trước trong Studio, render ra MP4",
      "Video bằng TypeScript, mạnh cho video giải thích kỹ thuật",
      "Engine 3D WebGL: mô hình, ánh sáng, camera",
      "Viết cảnh Three.js bằng component React",
      "Component dựng sẵn: chữ 3D, môi trường, điều khiển camera",
      "Vật lý: rơi, va chạm, trọng lực",
      "Hậu kỳ 3D: bloom, độ sâu trường ảnh, nhiễu hạt",
      "Phát âm thanh trên web và player tương tác",
      "Đọc, ghi, chuyển mã video và âm thanh bằng JavaScript",
      "Cắt, ghép, nén, đổi định dạng: khâu hoàn thiện cuối cùng",
    ],
    workflow: {
      heading: "Quy trình từ A tới Z",
      steps: [
        {
          title: "Nạp skill",
          detail: "Remotion, Motion, GSAP skills dạy Claude quy tắc làm video",
        },
        {
          title: "Tạo dự án",
          detail: "npx create-video: khung React có sẵn Remotion",
        },
        {
          title: "Chuẩn bị tài nguyên",
          detail:
            "SVGO tối ưu SVG, Satori dựng ảnh, Rive & Lottie cho hoạt hình",
        },
        {
          title: "Viết cảnh bằng React",
          detail:
            "GSAP, Anime.js, Motion điều khiển theo frame; Three.js cho 3D",
        },
        {
          title: "Xem trước & sửa",
          detail: "Remotion Studio: chỉnh chữ, màu, thời lượng trực tiếp",
        },
        {
          title: "Render & hậu kỳ",
          detail:
            "remotion render → FFmpeg, Mediabunny nén và chuyển định dạng",
        },
      ],
    },
    terminal: {
      heading: "4 lệnh là đủ",
      notes: [
        "# tạo dự án",
        "# mở Studio để xem trước",
        "# xuất MP4",
        "# nén bản cuối",
      ],
    },
    outro: {
      line1: "Một yêu cầu.",
      line2: "Một video hoàn chỉnh.",
      stats: "20 repo · 6 lớp · 1 lệnh render",
      credit:
        "github.com/Tran84 · Làm bằng Remotion · Giọng đọc: Piper VAIS-1000 (CC BY 4.0)",
    },
  },
};
