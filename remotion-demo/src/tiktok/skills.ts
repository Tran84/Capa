import { COLORS } from "../guide/theme";

// The 30 skills in .claude/skills, grouped by library, with a short Vietnamese label.
export const SKILL_GROUPS = [
  {
    id: "remotion",
    name: "Remotion",
    color: COLORS.video,
    skills: [
      ["create", "Tạo dự án"],
      ["best-practices", "Quy tắc chung"],
      ["markup", "Hiệu ứng, bố cục"],
      ["captions", "Phụ đề"],
      ["elements", "Khối dựng sẵn"],
      ["interactivity", "Sửa trong Studio"],
      ["studio", "Xem trước"],
      ["render", "Xuất video"],
      ["multimedia", "Xử lý media"],
      ["maps", "Bản đồ động"],
      ["saas", "Làm app video"],
      ["docs", "Tra tài liệu"],
      ["license", "Giấy phép"],
      ["upgrade", "Nâng cấp"],
    ],
  },
  {
    id: "gsap",
    name: "GSAP",
    color: COLORS.animation,
    skills: [
      ["core", "Tween, easing"],
      ["timeline", "Dòng thời gian"],
      ["scrolltrigger", "Theo cuộn trang"],
      ["plugins", "Plugin"],
      ["react", "useGSAP"],
      ["frameworks", "Vue, Svelte"],
      ["utils", "Hàm tiện ích"],
      ["performance", "Tối ưu mượt"],
    ],
  },
  {
    id: "motion",
    name: "Motion",
    color: COLORS.audio,
    skills: [
      ["motion", "Điểm bắt đầu"],
      ["animate", "Tạo chuyển động"],
      ["add-component", "Thêm khối sẵn"],
      ["css-spring", "Lò xo CSS"],
      ["transition-preview", "Chỉnh chuyển cảnh"],
      ["performance-audit", "Chấm hiệu năng"],
      ["docs", "Tra API"],
      ["upgrade", "Nâng cấp"],
    ],
  },
] as const;

export type GroupId = (typeof SKILL_GROUPS)[number]["id"];
