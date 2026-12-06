import { COLORS } from "../guide/theme";

// The 30 skills in .claude/skills, grouped by library: [name, short label, one-line detail].
// Narration clip ids are the group id for the group's intro and `${group}-${name}` for each skill.
export const SKILL_GROUPS = [
  {
    id: "remotion",
    name: "Remotion",
    tagline: "Viết video bằng React",
    color: COLORS.video,
    skills: [
      ["create", "Tạo dự án", "Dự án video mới, có sẵn cấu trúc và lệnh chạy"],
      ["best-practices", "Quy tắc chung", "Cổng vào: chỉ AI nên đọc skill nào trước"],
      ["markup", "Hiệu ứng, bố cục", "Nội dung, hiệu ứng và chuyển động cho từng cảnh"],
      ["captions", "Phụ đề", "Nhận dạng giọng nói, hiển thị và làm hiệu ứng phụ đề"],
      ["elements", "Khối dựng sẵn", "Tiêu đề, nền, biểu đồ, kiểu phụ đề có sẵn"],
      ["interactivity", "Sửa trong Studio", "Sắp xếp mã để chỉnh từng lớp trong Studio"],
      ["studio", "Xem trước", "Mở trình xem trước, xem và chỉnh trực tiếp"],
      ["render", "Xuất video", "Xuất MP4, ảnh tĩnh hoặc timeline để dựng tiếp"],
      ["multimedia", "Xử lý media", "Đọc, cắt, chuyển mã video và âm thanh với Mediabunny"],
      ["maps", "Bản đồ động", "Bản đồ chuyển động: đường bay, hành trình"],
      ["saas", "Làm app video", "Xây ứng dụng web tạo video bằng Remotion"],
      ["docs", "Tra tài liệu", "Tra tài liệu chính thức khi cần kiểm tra"],
      ["license", "Giấy phép", "Giấy phép, và khi nào cần mua bản quyền"],
      ["upgrade", "Nâng cấp", "Nâng Remotion và các gói đi kèm lên bản mới"],
    ],
  },
  {
    id: "gsap",
    name: "GSAP",
    tagline: "Thư viện chuyển động cho web",
    color: COLORS.animation,
    skills: [
      ["core", "Tween, easing", "Nền tảng: tween, easing, thời lượng, stagger"],
      ["timeline", "Dòng thời gian", "Nhiều chuyển động nối tiếp nhau, đúng nhịp"],
      ["scrolltrigger", "Theo cuộn trang", "Chuyển động chạy theo thanh cuộn trang"],
      ["plugins", "Plugin", "Flip, Draggable, SplitText, vẽ SVG…"],
      ["react", "useGSAP", "Hook useGSAP, dọn dẹp gọn khi gỡ thành phần"],
      ["frameworks", "Vue, Svelte", "Dùng GSAP với Vue, Nuxt và Svelte"],
      ["utils", "Hàm tiện ích", "clamp, random, snap, mapRange…"],
      ["performance", "Tối ưu mượt", "Chuyển động mượt, không giật"],
    ],
  },
  {
    id: "motion",
    name: "Motion",
    tagline: "Chuyển động cho React, Vue, JS",
    color: COLORS.audio,
    skills: [
      ["motion", "Điểm bắt đầu", "Chọn đúng skill Motion cho từng việc"],
      ["animate", "Tạo chuyển động", "Rê chuột, cuộn trang, bố cục, kéo thả"],
      ["add-component", "Thêm khối sẵn", "Carousel, tabs, marquee… có sẵn"],
      ["css-spring", "Lò xo CSS", "Đường cong lò xo bằng CSS thuần"],
      ["transition-preview", "Chỉnh chuyển cảnh", "Xem và chỉnh cảm giác chuyển cảnh"],
      ["performance-audit", "Chấm hiệu năng", "Chấm điểm hiệu năng, sửa chỗ giật"],
      ["docs", "Tra API", "Tra cứu API và ví dụ của Motion"],
      ["upgrade", "Nâng cấp", "Nâng cấp, hoặc chuyển từ Framer Motion"],
    ],
  },
] as const;

export type Group = (typeof SKILL_GROUPS)[number];
export type GroupId = Group["id"];
export const TOTAL_SKILLS = SKILL_GROUPS.reduce((n, g) => n + g.skills.length, 0);
