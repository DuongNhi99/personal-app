import type { SiteSettings } from "@/lib/validations/settings";

/**
 * Starting values for every site setting. Anything saved in Admin → Settings
 * (the `site_settings` table) overrides these field by field, so this file is
 * only what a brand-new install shows before the owner edits it.
 *
 * Social links are deliberately empty: an empty link is hidden rather than
 * rendered as a dead button.
 */
export const defaultSettings: SiteSettings = {
  general: {
    siteName: "Personal Hub",
    logoUrl: "",
    faviconUrl: "",
  },
  profile: {
    fullName: "Minh Nguyen",
    avatarUrl: "",
    title: {
      vi: "Kỹ sư Frontend & nhà phát triển sản phẩm",
      en: "Frontend engineer & product builder",
    },
    shortBio: {
      vi: "Mình xây các ứng dụng web nhỏ mà hữu ích, viết về lập trình frontend, AI và cách làm việc hiệu quả.",
      en: "I build small, useful web apps and write about frontend engineering, AI and working effectively.",
    },
    bio: {
      vi: "Mình là một kỹ sư phần mềm tập trung vào frontend, thích biến những ý tưởng nhỏ thành sản phẩm chạy thật. Trang này là nơi mình gom lại các ứng dụng đã làm, ghi chép kỹ thuật và những tin công nghệ đáng chú ý.\n\nMình tin vào phần mềm đơn giản, nhanh và dễ dùng trên mọi thiết bị.",
      en: "I'm a software engineer focused on the frontend who enjoys turning small ideas into products that actually ship. This site collects the apps I've built, my technical notes and tech news worth your time.\n\nI care about software that is simple, fast and pleasant on every device.",
    },
    background: {
      vi: "Hơn sáu năm làm việc với React, TypeScript và các hệ thống thiết kế. Mình từng xây dashboard nội bộ, sản phẩm SaaS và công cụ cho lập trình viên, thường đảm nhận cả thiết kế giao diện lẫn kiến trúc frontend.",
      en: "Six-plus years working with React, TypeScript and design systems. I have built internal dashboards, SaaS products and developer tools, usually owning both the interface design and the frontend architecture.",
    },
    location: { vi: "TP. Hồ Chí Minh, Việt Nam", en: "Ho Chi Minh City, Vietnam" },
    skills: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Tailwind CSS",
      "PostgreSQL",
      "Supabase",
      "Design Systems",
      "Accessibility",
      "PWA",
    ],
    interests: {
      vi: ["Công cụ năng suất", "AI ứng dụng", "Thiết kế giao diện", "Nhiếp ảnh", "Cà phê"],
      en: ["Productivity tools", "Applied AI", "Interface design", "Photography", "Coffee"],
    },
    career: [
      {
        period: "2023 —",
        role: { vi: "Kỹ sư Frontend cấp cao", en: "Senior Frontend Engineer" },
        organization: "Product studio",
        description: {
          vi: "Dẫn dắt kiến trúc frontend cho các sản phẩm SaaS, xây hệ thống thiết kế dùng chung.",
          en: "Led frontend architecture for SaaS products and built a shared design system.",
        },
      },
      {
        period: "2020 — 2023",
        role: { vi: "Kỹ sư Frontend", en: "Frontend Engineer" },
        organization: "Software agency",
        description: {
          vi: "Phát triển ứng dụng web cho khách hàng thương mại điện tử và giáo dục.",
          en: "Built web applications for e-commerce and education clients.",
        },
      },
      {
        period: "2018 — 2020",
        role: { vi: "Lập trình viên Web", en: "Web Developer" },
        organization: "Freelance",
        description: {
          vi: "Làm website và công cụ nhỏ cho doanh nghiệp địa phương.",
          en: "Made websites and small tools for local businesses.",
        },
      },
    ],
  },
  social: {
    github: "",
    linkedin: "",
    facebook: "",
    x: "",
    email: "",
  },
  home: {
    heroHeadline: {
      vi: "Xây phần mềm nhỏ, viết về những điều mình học được.",
      en: "Building small software, writing about what I learn.",
    },
    heroDescription: {
      vi: "Ứng dụng web cá nhân, bài viết kỹ thuật và tin công nghệ — tất cả ở một nơi.",
      en: "Personal web apps, technical articles and tech news — all in one place.",
    },
    featuredAppsLimit: 3,
    latestArticlesLimit: 3,
  },
  seo: {
    title: {
      vi: "Personal Hub — Ứng dụng, Blog & Tin công nghệ",
      en: "Personal Hub — Apps, Blog & Tech News",
    },
    description: {
      vi: "Portfolio cá nhân, thư mục ứng dụng web, blog lập trình và tin tức công nghệ.",
      en: "Personal portfolio, web applications directory, programming blog and technology news.",
    },
    ogImageUrl: "",
    twitterHandle: "",
  },
  footer: {
    tagline: {
      vi: "Làm bằng Next.js, Supabase và rất nhiều cà phê.",
      en: "Made with Next.js, Supabase and plenty of coffee.",
    },
    contactEmail: "",
  },
};

/** Public origin, used for canonical URLs, sitemaps and Open Graph. */
export function siteOrigin(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured && /^https?:\/\//.test(configured)) return configured.replace(/\/$/, "");
  return "http://localhost:3000";
}
