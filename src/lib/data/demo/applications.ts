import type { DemoApplication } from "./types";

export const applicationDefs: DemoApplication[] = [
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0001",
    category: "developer-tools",
    technologies: ["Next.js", "TypeScript", "Supabase", "Tailwind CSS", "PWA"],
    devStatus: "production",
    featured: true,
    sortOrder: 1,
    isInternal: true,
    demoUrl: "/",
    publishedAt: "2026-12-01T08:00:00.000Z",
    tr: {
      vi: {
        title: "Personal Hub",
        slug: "personal-hub",
        excerpt: "Chính trang web này: portfolio, thư mục ứng dụng, blog và tin tức song ngữ, kèm CMS riêng.",
        features: [
          "Song ngữ Việt – Anh với nội dung dịch độc lập",
          "CMS quản trị bài viết, tin tức và ứng dụng",
          "Cài đặt được như ứng dụng (PWA) và mở khi offline",
          "Giao diện sáng/tối, tối ưu cho điện thoại",
        ],
        content: `Personal Hub là nơi gom mọi thứ mình làm vào một chỗ. Mỗi bài viết, tin tức và ứng dụng có phiên bản tiếng Việt và tiếng Anh riêng, được quản lý trong một CMS nhỏ chạy trên Supabase.

## Điểm nhấn kỹ thuật

- Next.js App Router với Cache Components: trang công khai được dựng sẵn và làm mới khi nội dung thay đổi.
- Row Level Security cho mọi bảng: khách chỉ đọc được nội dung đã xuất bản.
- Service worker viết tay với chiến lược cache riêng cho từng loại tài nguyên.`,
      },
      en: {
        title: "Personal Hub",
        slug: "personal-hub",
        excerpt: "This very website: a bilingual portfolio, apps directory, blog and news section with its own CMS.",
        features: [
          "Vietnamese and English with independently translated content",
          "A CMS for articles, news and applications",
          "Installable as an app (PWA) and opens offline",
          "Light and dark themes, built for phones first",
        ],
        content: `Personal Hub brings everything I make into one place. Every article, news post and app has its own Vietnamese and English version, managed in a small CMS running on Supabase.

## Technical highlights

- Next.js App Router with Cache Components: public pages are prerendered and refreshed when content changes.
- Row Level Security on every table: visitors can only read published content.
- A hand-written service worker with a caching strategy per resource type.`,
      },
    },
  },
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0002",
    category: "productivity",
    technologies: ["React", "TypeScript", "Vite", "PWA"],
    devStatus: "production",
    featured: true,
    sortOrder: 2,
    publishedAt: "2026-10-12T08:00:00.000Z",
    tr: {
      vi: {
        title: "Focus Timer",
        slug: "focus-timer",
        excerpt: "Đồng hồ Pomodoro tối giản, chạy offline, có thống kê phiên làm việc theo tuần.",
        features: [
          "Phiên tập trung và nghỉ có thể tuỳ chỉnh",
          "Thống kê theo ngày và theo tuần",
          "Hoạt động hoàn toàn offline",
          "Phím tắt cho mọi thao tác",
        ],
        content: `Focus Timer ra đời vì mình muốn một đồng hồ Pomodoro không cần tài khoản, không quảng cáo và mở ngay lập tức.

## Cách hoạt động

Dữ liệu được lưu trong IndexedDB trên chính thiết bị của bạn. Không có máy chủ, nên cũng không có gì để rò rỉ.`,
      },
      en: {
        title: "Focus Timer",
        slug: "focus-timer",
        excerpt: "A minimal Pomodoro timer that works offline, with weekly session statistics.",
        features: [
          "Configurable focus and break sessions",
          "Daily and weekly statistics",
          "Works completely offline",
          "Keyboard shortcuts for everything",
        ],
        content: `Focus Timer exists because I wanted a Pomodoro timer with no account, no ads and an instant start.

## How it works

Data lives in IndexedDB on your own device. There's no server, so there's nothing to leak.`,
      },
    },
  },
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0003",
    category: "utilities",
    technologies: ["React", "Canvas API", "Web Audio", "FFmpeg.wasm"],
    devStatus: "development",
    featured: true,
    sortOrder: 3,
    publishedAt: "2026-11-20T08:00:00.000Z",
    tr: {
      vi: {
        title: "Media Studio",
        slug: "media-studio",
        excerpt: "Trình chỉnh sửa ảnh và video ngay trên trình duyệt, không tải file lên máy chủ.",
        features: [
          "Thư viện media lưu cục bộ",
          "Chỉnh ảnh: cắt, xoay, bộ lọc",
          "Timeline nhiều track với xem trước thời gian thực",
          "Xuất video bằng FFmpeg.wasm (đang phát triển)",
        ],
        content: `Media Studio là thử nghiệm xem trình duyệt hiện đại làm được tới đâu: mọi xử lý ảnh và video đều chạy trên máy của bạn.

## Trạng thái

Thư viện media, trình chỉnh ảnh và timeline đã hoạt động. Phần âm thanh và xuất MP4 đang được làm.`,
      },
      en: {
        title: "Media Studio",
        slug: "media-studio",
        excerpt: "An image and video editor that runs in the browser, without uploading files anywhere.",
        features: [
          "Local media library",
          "Image editing: crop, rotate, filters",
          "Multi-track timeline with real-time preview",
          "Video export with FFmpeg.wasm (in progress)",
        ],
        content: `Media Studio is an experiment in how far a modern browser can go: all image and video processing runs on your own machine.

## Status

The media library, image editor and timeline work today. Audio and MP4 export are in progress.`,
      },
    },
  },
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0004",
    category: "finance",
    technologies: ["Next.js", "Supabase", "Zod"],
    devStatus: "experimental",
    sortOrder: 4,
    publishedAt: "2026-08-30T08:00:00.000Z",
    tr: {
      vi: {
        title: "Chia Tiền",
        slug: "chia-tien",
        excerpt: "Chia chi phí nhóm cho chuyến đi hoặc bữa ăn, tính ai nợ ai với số lần chuyển khoản ít nhất.",
        features: ["Tạo nhóm bằng một đường link", "Tự tính số giao dịch tối thiểu", "Hỗ trợ nhiều loại tiền tệ"],
        content: `Ứng dụng nhỏ giải quyết một câu hỏi quen thuộc sau mỗi chuyến đi: *rốt cuộc ai phải trả ai bao nhiêu?*

Thuật toán gom các khoản nợ và đề xuất số lần chuyển khoản ít nhất có thể.`,
      },
      en: {
        title: "Split Bills",
        slug: "split-bills",
        excerpt: "Split group expenses for trips or dinners and settle up with the fewest possible transfers.",
        features: ["Create a group from a single link", "Computes the minimum number of transfers", "Multiple currencies"],
        content: `A small app for the question after every trip: *so who owes whom, and how much?*

The algorithm nets out debts and suggests the fewest transfers possible.`,
      },
    },
  },
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0005",
    category: "ai-tools",
    technologies: ["TypeScript", "Claude API", "Cloudflare Workers"],
    devStatus: "experimental",
    sortOrder: 5,
    publishedAt: "2026-07-15T08:00:00.000Z",
    tr: {
      // Vietnamese only: an app whose English page isn't written yet.
      vi: {
        title: "Thư viện Prompt",
        slug: "thu-vien-prompt",
        excerpt: "Lưu, gắn thẻ và tái sử dụng các prompt hay dùng, có biến để điền nhanh.",
        features: ["Biến trong prompt với cú pháp {{ten}}", "Gắn thẻ và tìm kiếm", "Xuất/nhập JSON"],
        content: `Mình viết lại cùng một prompt quá nhiều lần, nên làm công cụ này để lưu chúng lại.

Mỗi prompt có thể chứa biến, và khi dùng bạn chỉ cần điền giá trị.`,
      },
    },
  },
  {
    id: "5a3d7e10-9f1b-4c3e-8a20-6b7c0d1e0006",
    category: "education",
    technologies: ["Vue", "Web Audio API"],
    devStatus: "archived",
    sortOrder: 6,
    publishedAt: "2025-12-10T08:00:00.000Z",
    tr: {
      vi: {
        title: "Sổ Hợp Âm",
        slug: "so-hop-am",
        excerpt: "Tra cứu thế bấm hợp âm guitar và nghe thử âm thanh, dự án học Web Audio đầu tiên của mình.",
        features: ["Hơn 200 thế bấm hợp âm", "Nghe thử từng hợp âm", "Chế độ cho người thuận tay trái"],
        content: `Dự án cũ mình làm khi học Web Audio API. Không còn được phát triển, nhưng vẫn dùng được.`,
      },
      en: {
        title: "Chord Book",
        slug: "chord-book",
        excerpt: "Look up guitar chord shapes and hear them played — my first Web Audio project.",
        features: ["Over 200 chord shapes", "Play each chord", "Left-handed mode"],
        content: `An old project from when I was learning the Web Audio API. No longer developed, but still works.`,
      },
    },
  },
];
