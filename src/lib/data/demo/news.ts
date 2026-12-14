import type { DemoNews } from "./types";

export const newsDefs: DemoNews[] = [
  {
    id: "9c2b4f61-1d3e-4a5b-8c7d-3e4f5a6b0001",
    category: "web-platform",
    kind: "original",
    tags: ["personal-hub", "i18n"],
    featured: true,
    publishedAt: "2026-12-05T02:00:00.000Z",
    tr: {
      vi: {
        title: "Personal Hub giờ đã có phiên bản tiếng Anh",
        slug: "personal-hub-co-phien-ban-tieng-anh",
        excerpt:
          "Mọi trang giờ có hai ngôn ngữ, và mỗi bài viết được dịch riêng thay vì dịch máy tự động.",
        content: `Từ hôm nay, toàn bộ trang có thể đọc bằng tiếng Việt hoặc tiếng Anh. Bộ chọn ngôn ngữ nằm ở thanh điều hướng, và trang web sẽ nhớ lựa chọn của bạn.

## Điều gì thay đổi

- Mỗi bài viết, tin tức và ứng dụng có thể có phiên bản tiếng Việt, tiếng Anh, hoặc cả hai.
- Nếu một bài chưa có bản dịch, trang sẽ nói rõ và đưa bạn tới phiên bản có sẵn — không lặng lẽ hiển thị ngôn ngữ khác.
- Mỗi ngôn ngữ có đường dẫn và metadata riêng để công cụ tìm kiếm lập chỉ mục độc lập.

Bản dịch đều được viết và duyệt thủ công.`,
      },
      en: {
        title: "Personal Hub is now available in English",
        slug: "personal-hub-now-in-english",
        excerpt: "Every page now comes in two languages, and each post is translated by hand rather than machine-translated.",
        content: `Starting today, the whole site can be read in Vietnamese or English. The language switcher sits in the navigation bar, and the site remembers your choice.

## What changes

- Each article, news post and app can have a Vietnamese version, an English version, or both.
- If something isn't translated yet, the page says so and points you to the version that exists — it never silently shows the other language.
- Each language has its own URLs and metadata, so search engines index them independently.

All translations are written and reviewed by hand.`,
      },
    },
  },
  {
    id: "9c2b4f61-1d3e-4a5b-8c7d-3e4f5a6b0002",
    category: "web-platform",
    kind: "curated",
    tags: ["baseline", "browsers", "css"],
    sourceName: "web.dev",
    sourceUrl: "https://web.dev/baseline",
    publishedAt: "2026-11-25T03:00:00.000Z",
    tr: {
      vi: {
        title: "Baseline: cách nhanh nhất để biết một tính năng web đã dùng được chưa",
        slug: "baseline-tinh-nang-web-dung-duoc-chua",
        excerpt:
          "Tóm tắt sáng kiến Baseline của nhóm WebDX: nhãn cho biết một tính năng đã được các trình duyệt chính hỗ trợ hay chưa.",
        content: `**Tóm tắt từ web.dev.** Baseline là một sáng kiến của nhóm cộng đồng WebDX nhằm trả lời một câu hỏi quen thuộc: *tính năng này đã dùng được trên mọi trình duyệt chưa?*

## Hai mức trạng thái

- **Newly available** — tính năng đã có mặt trong tất cả trình duyệt cốt lõi.
- **Widely available** — đã qua 30 tháng kể từ mốc trên, đủ để hầu hết người dùng có phiên bản hỗ trợ.

Tập trình duyệt cốt lõi gồm Chrome, Edge, Firefox và Safari trên cả desktop lẫn di động.

## Vì sao đáng quan tâm

Thay vì tra bảng tương thích cho từng thuộc tính, bạn có thể đặt mục tiêu "chỉ dùng tính năng Widely available" cho dự án và kiểm tra bằng công cụ lint.

Đọc đầy đủ tại nguồn gốc bên dưới.`,
      },
      en: {
        title: "Baseline: the quickest way to know if a web feature is ready",
        slug: "baseline-is-this-web-feature-ready",
        excerpt:
          "A summary of the WebDX group's Baseline initiative: a label that tells you whether the major browsers support a feature yet.",
        content: `**Summary of web.dev.** Baseline is an initiative from the WebDX Community Group answering a familiar question: *can I use this feature in every browser yet?*

## Two levels

- **Newly available** — the feature ships in all core browsers.
- **Widely available** — 30 months have passed since then, enough for most users to have a supporting version.

The core browser set is Chrome, Edge, Firefox and Safari, on both desktop and mobile.

## Why it matters

Instead of checking a compatibility table for every property, you can set a project goal of "Widely available features only" and enforce it with a linter.

Read the full piece at the original source below.`,
      },
    },
  },
  {
    id: "9c2b4f61-1d3e-4a5b-8c7d-3e4f5a6b0003",
    category: "web-platform",
    kind: "analysis",
    tags: ["nextjs", "caching", "performance"],
    sourceName: "Next.js Docs",
    sourceUrl: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents",
    publishedAt: "2026-11-12T04:00:00.000Z",
    tr: {
      vi: {
        title: "Cache Components thay đổi cách nghĩ về caching trong Next.js",
        slug: "cache-components-thay-doi-cach-nghi-ve-caching",
        excerpt:
          "Từ Next.js 16, dữ liệu mặc định là động và bạn chủ động chọn phần nào được cache. Mình phân tích ý nghĩa với một trang cá nhân.",
        content: `**Phân tích dựa trên tài liệu chính thức của Next.js.** Với \`cacheComponents\`, mô hình mặc định đảo ngược: mọi truy cập dữ liệu là động, trừ khi bạn đánh dấu bằng \`'use cache'\`.

## Điều tài liệu nói

- \`cacheComponents\` được ổn định từ Next.js 16 và thay thế các cờ thử nghiệm trước đó.
- Partial Prerendering trở thành hành vi mặc định: một "vỏ" tĩnh được trả về ngay, phần động được stream sau.
- Dữ liệu được gắn thẻ bằng \`cacheTag\`, và làm mới bằng \`updateTag\` hoặc \`revalidateTag\`.

## Góc nhìn của mình

Với một trang cá nhân, điều này rất hợp: nội dung đã xuất bản được cache và gắn thẻ theo loại, còn khu vực quản trị luôn đọc dữ liệu mới. Sau mỗi lần lưu trong CMS, chỉ cần gọi \`updateTag\` cho đúng loại nội dung.

Cái giá phải trả là phải suy nghĩ rõ ràng hơn về ranh giới \`<Suspense>\` — nhưng đó cũng chính là điều giúp trang nhanh hơn.`,
      },
      en: {
        title: "Cache Components change how we think about caching in Next.js",
        slug: "cache-components-change-caching-in-nextjs",
        excerpt:
          "Since Next.js 16, data is dynamic by default and you opt in to caching. What that means for a personal site.",
        content: `**Analysis based on the official Next.js documentation.** With \`cacheComponents\` the default flips: every data access is dynamic unless you mark it with \`'use cache'\`.

## What the docs say

- \`cacheComponents\` is stable since Next.js 16 and replaces the earlier experimental flags.
- Partial Prerendering becomes the default: a static shell is served immediately and dynamic parts stream in.
- Data is tagged with \`cacheTag\` and refreshed with \`updateTag\` or \`revalidateTag\`.

## My take

For a personal site this fits well: published content is cached and tagged by type, while the admin area always reads fresh data. After each save in the CMS, call \`updateTag\` for the right content type.

The price is thinking more explicitly about \`<Suspense>\` boundaries — which is also exactly what makes the page faster.`,
      },
    },
  },
  {
    id: "9c2b4f61-1d3e-4a5b-8c7d-3e4f5a6b0004",
    category: "open-source",
    kind: "original",
    tags: ["release-notes"],
    publishedAt: "2026-10-30T05:00:00.000Z",
    tr: {
      // Vietnamese only, on purpose.
      vi: {
        title: "Ghi chú phát hành: chế độ tối và tìm kiếm toàn trang",
        slug: "ghi-chu-phat-hanh-che-do-toi-tim-kiem",
        excerpt: "Hai tính năng được hỏi nhiều nhất cuối cùng cũng có: giao diện tối và ô tìm kiếm dùng được ở mọi trang.",
        content: `## Chế độ tối

Trang giờ tự theo cài đặt hệ thống, và bạn có thể chuyển thủ công bằng nút ở thanh điều hướng.

## Tìm kiếm toàn trang

Nhấn \`Ctrl\` + \`K\` (hoặc \`⌘\` + \`K\` trên Mac) để tìm ứng dụng, bài viết và tin tức cùng lúc. Tìm kiếm không phân biệt dấu, nên gõ "lap trinh" vẫn ra "lập trình".`,
      },
    },
  },
];
