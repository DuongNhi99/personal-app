import type { CategoryType } from "@/types/content";

export interface CategorySeed {
  type: CategoryType;
  slug: string;
  name: { vi: string; en: string };
  description: { vi: string; en: string };
}

const c = (type: CategoryType, slug: string, vi: string, en: string, dvi = "", den = ""): CategorySeed => ({
  type,
  slug,
  name: { vi, en },
  description: { vi: dvi, en: den },
});

/**
 * The starting category set. Mirrored by supabase/migrations/0002_seed_categories.sql
 * and editable afterwards in Admin → Categories.
 */
export const defaultCategories: CategorySeed[] = [
  c("application", "productivity", "Năng suất", "Productivity"),
  c("application", "developer-tools", "Công cụ lập trình", "Developer Tools"),
  c("application", "ai-tools", "Công cụ AI", "AI Tools"),
  c("application", "entertainment", "Giải trí", "Entertainment"),
  c("application", "education", "Giáo dục", "Education"),
  c("application", "finance", "Tài chính", "Finance"),
  c("application", "utilities", "Tiện ích", "Utilities"),
  c("application", "experiments", "Thử nghiệm", "Experiments"),
  c("application", "other", "Khác", "Other"),

  c("article", "programming", "Lập trình", "Programming"),
  c("article", "frontend-development", "Phát triển Frontend", "Frontend Development"),
  c("article", "backend-development", "Phát triển Backend", "Backend Development"),
  c("article", "ai-machine-learning", "AI & Học máy", "AI & Machine Learning"),
  c("article", "web-development", "Phát triển Web", "Web Development"),
  c("article", "tutorials", "Hướng dẫn", "Tutorials"),
  c("article", "technology", "Công nghệ", "Technology"),
  c("article", "personal-thoughts", "Suy nghĩ cá nhân", "Personal Thoughts"),
  c("article", "news-updates", "Tin tức & Cập nhật", "News & Updates"),

  c("news", "ai", "Trí tuệ nhân tạo", "Artificial Intelligence"),
  c("news", "web-platform", "Nền tảng Web", "Web Platform"),
  c("news", "open-source", "Mã nguồn mở", "Open Source"),
  c("news", "security", "Bảo mật", "Security"),
  c("news", "industry", "Ngành công nghệ", "Tech Industry"),
];
