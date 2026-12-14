-- Starting categories (generated from src/constants/categories.ts).
-- Safe to re-run: existing (type, slug) pairs are left untouched.

insert into public.categories (type, slug, name_vi, name_en, description_vi, description_en, sort_order)
values
  ('application', 'productivity', 'Năng suất', 'Productivity', null, null, 0),
  ('application', 'developer-tools', 'Công cụ lập trình', 'Developer Tools', null, null, 1),
  ('application', 'ai-tools', 'Công cụ AI', 'AI Tools', null, null, 2),
  ('application', 'entertainment', 'Giải trí', 'Entertainment', null, null, 3),
  ('application', 'education', 'Giáo dục', 'Education', null, null, 4),
  ('application', 'finance', 'Tài chính', 'Finance', null, null, 5),
  ('application', 'utilities', 'Tiện ích', 'Utilities', null, null, 6),
  ('application', 'experiments', 'Thử nghiệm', 'Experiments', null, null, 7),
  ('application', 'other', 'Khác', 'Other', null, null, 8),
  ('article', 'programming', 'Lập trình', 'Programming', null, null, 9),
  ('article', 'frontend-development', 'Phát triển Frontend', 'Frontend Development', null, null, 10),
  ('article', 'backend-development', 'Phát triển Backend', 'Backend Development', null, null, 11),
  ('article', 'ai-machine-learning', 'AI & Học máy', 'AI & Machine Learning', null, null, 12),
  ('article', 'web-development', 'Phát triển Web', 'Web Development', null, null, 13),
  ('article', 'tutorials', 'Hướng dẫn', 'Tutorials', null, null, 14),
  ('article', 'technology', 'Công nghệ', 'Technology', null, null, 15),
  ('article', 'personal-thoughts', 'Suy nghĩ cá nhân', 'Personal Thoughts', null, null, 16),
  ('article', 'news-updates', 'Tin tức & Cập nhật', 'News & Updates', null, null, 17),
  ('news', 'ai', 'Trí tuệ nhân tạo', 'Artificial Intelligence', null, null, 18),
  ('news', 'web-platform', 'Nền tảng Web', 'Web Platform', null, null, 19),
  ('news', 'open-source', 'Mã nguồn mở', 'Open Source', null, null, 20),
  ('news', 'security', 'Bảo mật', 'Security', null, null, 21),
  ('news', 'industry', 'Ngành công nghệ', 'Tech Industry', null, null, 22)
on conflict (type, slug) do nothing;
