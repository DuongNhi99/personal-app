import type { DemoArticle } from "./types";

const fence = "```";

export const articleDefs: DemoArticle[] = [
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0001",
    category: "tutorials",
    tags: ["nextjs", "pwa", "service-worker"],
    featured: true,
    views: 1840,
    publishedAt: "2026-11-28T08:00:00.000Z",
    updatedAt: "2026-12-02T09:30:00.000Z",
    tr: {
      vi: {
        title: "Biến ứng dụng Next.js thành PWA mà không cần plugin",
        slug: "bien-ung-dung-nextjs-thanh-pwa",
        excerpt:
          "Manifest, service worker viết tay và một trang offline tử tế — đủ để ứng dụng cài được lên màn hình chính và vẫn mở được khi mất mạng.",
        content: `Progressive Web App nghe có vẻ phức tạp, nhưng phần cốt lõi chỉ gồm ba thứ: **web app manifest**, **service worker** và **HTTPS**. Bài này đi qua cách mình làm cho chính trang này.

## Manifest: tấm danh thiếp của ứng dụng

Với App Router, chỉ cần tạo \`app/manifest.ts\`. Next.js sẽ phục vụ nó tại \`/manifest.webmanifest\`.

${fence}ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Personal Hub",
    short_name: "MyHub",
    start_url: "/",
    display: "standalone",
    theme_color: "#2563EB",
    icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  };
}
${fence}

Đừng quên biểu tượng **maskable** — Android sẽ cắt biểu tượng theo hình tròn hoặc bo góc, và vùng an toàn chỉ là 80% ở giữa.

## Service worker viết tay

Mình chọn viết service worker bằng tay thay vì dùng plugin, vì nó chỉ khoảng 150 dòng và mình kiểm soát được từng chiến lược cache:

- **Network-first** cho trang HTML: luôn ưu tiên nội dung mới, chỉ dùng bản cache khi mất mạng.
- **Cache-first** cho file tĩnh có hash trong tên (\`/_next/static/\`): chúng không bao giờ thay đổi.
- **Bỏ qua hoàn toàn** khu vực quản trị và API: dữ liệu quản trị cũ còn nguy hiểm hơn là không có dữ liệu.

${fence}js
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.includes("/admin")) return; // luôn đi thẳng ra mạng
  // ...
});
${fence}

## Trang offline

Khi người dùng mở một trang chưa từng được cache lúc đang mất mạng, hãy trả về một trang offline được cache sẵn từ lúc cài đặt — có nút thử lại và giải thích rõ ràng — thay vì màn hình khủng long của trình duyệt.

## Cập nhật an toàn

Service worker mới sẽ ở trạng thái *waiting* cho tới khi mọi tab cũ đóng lại. Mình hiển thị một thông báo nhỏ "Có phiên bản mới" với nút **Cập nhật**, và chỉ gọi \`skipWaiting()\` khi người dùng bấm. Như vậy không ai bị tải lại trang giữa lúc đang gõ dở.

## Kết luận

PWA không phải là một framework — nó là vài quyết định nhỏ được làm cẩn thận. Bắt đầu từ manifest, thêm service worker với chiến lược cache rõ ràng, rồi kiểm thử thật trên điện thoại.`,
      },
      en: {
        title: "Turning a Next.js app into a PWA without a plugin",
        slug: "turning-a-nextjs-app-into-a-pwa",
        excerpt:
          "A manifest, a hand-written service worker and a decent offline page — enough to make the app installable and keep it opening without a connection.",
        content: `Progressive Web Apps sound complicated, but the core is just three things: a **web app manifest**, a **service worker** and **HTTPS**. This post walks through how I did it for this very site.

## The manifest: your app's business card

With the App Router you only need \`app/manifest.ts\`. Next.js serves it at \`/manifest.webmanifest\`.

${fence}ts
import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Personal Hub",
    short_name: "MyHub",
    start_url: "/",
    display: "standalone",
    theme_color: "#2563EB",
    icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
  };
}
${fence}

Don't forget a **maskable** icon — Android crops icons into circles or squircles, and only the middle 80% is guaranteed to survive.

## A hand-written service worker

I wrote the service worker by hand instead of using a plugin. It's about 150 lines and I control every caching strategy:

- **Network-first** for HTML pages: always prefer fresh content, fall back to the cache only when offline.
- **Cache-first** for hashed static files (\`/_next/static/\`): they never change.
- **Skip entirely** for the admin area and APIs: stale admin data is worse than no data.

${fence}js
self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (url.pathname.includes("/admin")) return; // always straight to the network
  // ...
});
${fence}

## The offline page

When someone opens a page that was never cached while offline, return an offline page precached at install time — with a retry button and a clear explanation — instead of the browser's dinosaur.

## Updating safely

A new service worker sits in the *waiting* state until every old tab closes. I show a small "New version available" notice with an **Update** button and only call \`skipWaiting()\` when the user clicks it. Nobody gets reloaded halfway through typing.

## Wrapping up

A PWA isn't a framework — it's a handful of small decisions made carefully. Start with the manifest, add a service worker with explicit caching strategies, and test on a real phone.`,
      },
    },
  },
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0002",
    category: "programming",
    tags: ["typescript", "patterns"],
    views: 2310,
    publishedAt: "2026-11-18T07:30:00.000Z",
    tr: {
      vi: {
        title: "Năm mẫu TypeScript mình dùng mỗi ngày",
        slug: "nam-mau-typescript-dung-moi-ngay",
        excerpt:
          "Discriminated union, satisfies, branded type và vài thủ thuật nhỏ giúp code an toàn hơn mà không phải viết thêm nhiều.",
        content: `TypeScript mạnh nhất khi nó giúp bạn *không thể* viết sai, chứ không phải khi bạn chú thích kiểu cho mọi biến. Đây là năm mẫu mình gặp gần như mỗi ngày.

## 1. Discriminated union cho trạng thái

Thay vì nhiều cờ boolean, hãy mô tả trạng thái như một union có trường phân biệt:

${fence}ts
type Lookup<T> =
  | { status: "found"; item: T }
  | { status: "redirect"; slug: string }
  | { status: "not-found" };
${fence}

Trình biên dịch buộc bạn xử lý đủ mọi trường hợp — và \`item\` chỉ tồn tại khi thật sự có.

## 2. \`satisfies\` để vừa kiểm tra vừa giữ kiểu hẹp

${fence}ts
const routes = {
  home: "/",
  blog: "/blog",
} satisfies Record<string, \`/\${string}\`>;
// routes.blog vẫn có kiểu "/blog", không bị nới thành string
${fence}

## 3. Branded type cho ID

Hai chuỗi UUID trông giống nhau nhưng ý nghĩa khác nhau. Một "nhãn" kiểu giúp không truyền nhầm:

${fence}ts
type ArticleId = string & { readonly __brand: "ArticleId" };
${fence}

## 4. Suy kiểu từ schema

Viết schema một lần bằng Zod, rồi lấy kiểu bằng \`z.infer\`. Một nguồn sự thật cho cả kiểm tra dữ liệu lẫn kiểu.

## 5. \`as const\` cho danh sách cố định

${fence}ts
export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number]; // "vi" | "en"
${fence}

Không mẫu nào ở trên phức tạp. Cái hay là chúng dồn lỗi về lúc biên dịch — nơi sửa lỗi rẻ nhất.`,
      },
      en: {
        title: "Five TypeScript patterns I use every day",
        slug: "five-typescript-patterns-i-use-every-day",
        excerpt:
          "Discriminated unions, satisfies, branded types and a few small tricks that make code safer without writing much more of it.",
        content: `TypeScript is at its best when it makes mistakes *impossible*, not when you annotate every variable. Here are five patterns I reach for almost daily.

## 1. Discriminated unions for state

Instead of several boolean flags, describe state as a union with a discriminant field:

${fence}ts
type Lookup<T> =
  | { status: "found"; item: T }
  | { status: "redirect"; slug: string }
  | { status: "not-found" };
${fence}

The compiler makes you handle every case — and \`item\` only exists when there really is one.

## 2. \`satisfies\` to check without widening

${fence}ts
const routes = {
  home: "/",
  blog: "/blog",
} satisfies Record<string, \`/\${string}\`>;
// routes.blog is still typed "/blog", not widened to string
${fence}

## 3. Branded types for IDs

Two UUID strings look the same but mean different things. A type "brand" stops you passing the wrong one:

${fence}ts
type ArticleId = string & { readonly __brand: "ArticleId" };
${fence}

## 4. Types inferred from schemas

Write the schema once with Zod and derive the type with \`z.infer\`. One source of truth for both validation and types.

## 5. \`as const\` for fixed lists

${fence}ts
export const locales = ["vi", "en"] as const;
export type Locale = (typeof locales)[number]; // "vi" | "en"
${fence}

None of these are complicated. What they have in common is that they move errors to compile time — the cheapest place to fix them.`,
      },
    },
  },
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0003",
    category: "frontend-development",
    tags: ["css", "responsive", "mobile-first"],
    views: 960,
    publishedAt: "2026-11-05T09:00:00.000Z",
    tr: {
      vi: {
        title: "Mobile-first là một cách nghĩ, không phải một breakpoint",
        slug: "mobile-first-la-mot-cach-nghi",
        excerpt:
          "Bắt đầu từ màn hình 320px buộc bạn quyết định điều gì thật sự quan trọng. Đây là danh sách kiểm tra mình dùng cho mọi giao diện.",
        content: `Nhiều dự án nói là "mobile-first" nhưng thực ra là desktop thu nhỏ: thiết kế cho màn hình lớn trước, rồi giấu bớt thứ trên điện thoại. Mobile-first thật sự đi theo chiều ngược lại.

## Bắt đầu từ 320px

Màn hình hẹp nhất buộc bạn chọn: nội dung nào lên đầu, hành động nào chính. Khi bố cục chạy tốt ở 320px, việc mở rộng ra tablet và desktop gần như chỉ là thêm cột.

${fence}css
.grid {
  display: grid;
  gap: 1rem;
}
@media (min-width: 744px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1024px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}
${fence}

## Danh sách kiểm tra

| Hạng mục | Mục tiêu |
| --- | --- |
| Vùng chạm | Tối thiểu 44×44px |
| Cỡ chữ ô nhập | Từ 16px để iOS không tự phóng to |
| Tràn ngang | Không có ở 320px |
| Hover | Không có tương tác chỉ dùng được bằng hover |
| Tai thỏ | Dùng \`env(safe-area-inset-*)\` |

## Chữ co giãn với \`clamp()\`

${fence}css
h1 { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 3rem); }
${fence}

Một dòng thay cho ba media query, và chữ chuyển mượt giữa các kích thước.

## Kiểm thử trên máy thật

DevTools rất tốt, nhưng không thay được cảm giác cầm điện thoại bằng một tay. Mở trang trên máy thật ít nhất một lần cho mỗi tính năng.`,
      },
      en: {
        title: "Mobile-first is a mindset, not a breakpoint",
        slug: "mobile-first-is-a-mindset",
        excerpt:
          "Starting from a 320px screen forces you to decide what really matters. Here is the checklist I run every interface through.",
        content: `Plenty of projects claim to be "mobile-first" but are really desktop shrunk down: design for big screens, then hide things on phones. Real mobile-first goes the other way.

## Start at 320px

The narrowest screen forces choices: which content comes first, which action is primary. Once the layout works at 320px, scaling up to tablet and desktop is mostly adding columns.

${fence}css
.grid {
  display: grid;
  gap: 1rem;
}
@media (min-width: 744px) {
  .grid { grid-template-columns: repeat(2, 1fr); }
}
@media (min-width: 1024px) {
  .grid { grid-template-columns: repeat(3, 1fr); }
}
${fence}

## The checklist

| Item | Target |
| --- | --- |
| Touch targets | At least 44×44px |
| Input font size | 16px or more so iOS doesn't zoom |
| Horizontal overflow | None at 320px |
| Hover | No interaction that only works on hover |
| Notches | Use \`env(safe-area-inset-*)\` |

## Fluid type with \`clamp()\`

${fence}css
h1 { font-size: clamp(1.75rem, 1.2rem + 2.5vw, 3rem); }
${fence}

One line instead of three media queries, and text scales smoothly between sizes.

## Test on a real device

DevTools is great, but it can't replace holding a phone in one hand. Open the page on a real device at least once per feature.`,
      },
    },
  },
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0004",
    category: "ai-machine-learning",
    tags: ["ai", "workflow", "productivity"],
    featured: false,
    views: 3120,
    publishedAt: "2026-10-22T10:15:00.000Z",
    tr: {
      vi: {
        title: "Mình dùng AI trong công việc lập trình hằng ngày như thế nào",
        slug: "dung-ai-trong-cong-viec-lap-trinh",
        excerpt:
          "AI giỏi nhất ở những việc có thể kiểm chứng nhanh. Đây là nơi mình giao việc cho nó — và nơi mình không.",
        content: `Sau một năm dùng trợ lý AI hằng ngày, quy tắc của mình khá đơn giản: **giao cho AI những việc mà mình kiểm chứng được nhanh hơn là tự làm**.

## Những việc AI làm tốt

- Viết bản nháp đầu tiên cho test, rồi mình đọc và sửa.
- Giải thích một đoạn code lạ hoặc một thông báo lỗi khó hiểu.
- Chuyển đổi định dạng: JSON sang type, SQL sang truy vấn của thư viện.
- Gợi ý tên biến, tên hàm — việc nhỏ nhưng tốn thời gian.

## Những việc mình vẫn tự làm

- Quyết định kiến trúc và đánh đổi.
- Bất cứ thứ gì liên quan tới bảo mật và phân quyền.
- Câu chữ trong giao diện — giọng văn là của mình.

## Một thói quen quan trọng

Luôn chạy code. Câu trả lời nghe thuyết phục không có nghĩa là đúng; trình biên dịch và test mới là trọng tài.

${fence}bash
npm run typecheck && npm run lint && npm test
${fence}

AI không thay thế việc hiểu vấn đề. Nó chỉ làm cho việc *thử* rẻ hơn — và điều đó đã đủ giá trị.`,
      },
      en: {
        title: "How I use AI in my everyday programming work",
        slug: "how-i-use-ai-in-everyday-programming",
        excerpt:
          "AI is best at work you can verify quickly. Here's where I hand things to it — and where I don't.",
        content: `After a year of using an AI assistant every day, my rule is simple: **give AI the work I can verify faster than I could do it myself**.

## What AI does well

- First drafts of tests, which I then read and fix.
- Explaining unfamiliar code or a cryptic error message.
- Format conversions: JSON to types, SQL to a query-builder call.
- Naming variables and functions — small, but it adds up.

## What I still do myself

- Architecture decisions and trade-offs.
- Anything touching security and authorization.
- Interface copy — the voice should be mine.

## One habit that matters

Always run the code. A convincing answer isn't a correct one; the compiler and the tests are the referees.

${fence}bash
npm run typecheck && npm run lint && npm test
${fence}

AI doesn't replace understanding the problem. It makes *trying things* cheaper — and that alone is worth a lot.`,
      },
    },
  },
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0005",
    category: "backend-development",
    tags: ["supabase", "postgres", "security"],
    views: 1275,
    publishedAt: "2026-10-08T06:45:00.000Z",
    tr: {
      vi: {
        title: "Row Level Security trong Supabase, giải thích dễ hiểu",
        slug: "row-level-security-supabase",
        excerpt:
          "RLS chuyển việc phân quyền từ code ứng dụng xuống tận cơ sở dữ liệu. Đây là mô hình mình dùng cho một trang cá nhân có CMS.",
        content: `Với Supabase, trình duyệt có thể gọi thẳng vào cơ sở dữ liệu. Điều đó chỉ an toàn khi **mọi bảng đều bật Row Level Security** và có chính sách rõ ràng.

## Ý tưởng cốt lõi

Mỗi chính sách là một điều kiện SQL được thêm vào mọi truy vấn. Nếu điều kiện sai, dòng đó coi như không tồn tại với người dùng hiện tại.

${fence}sql
alter table public.articles enable row level security;

create policy "public reads published"
  on public.articles for select
  using (status = 'published' and published_at <= now());
${fence}

## Quyền quản trị

Mình dùng một hàm \`is_admin()\` kiểm tra vai trò trong bảng \`profiles\`, rồi dùng lại nó trong mọi chính sách ghi:

${fence}sql
create policy "admin writes"
  on public.articles for insert
  to authenticated
  with check ((select public.is_admin()));
${fence}

Bọc lời gọi hàm trong \`(select ...)\` giúp Postgres chỉ tính nó một lần cho cả truy vấn thay vì cho từng dòng.

## Những lỗi hay gặp

1. Quên bật RLS cho bảng mới — bảng mở toang.
2. Tin vào \`getSession()\` ở server thay vì \`getUser()\`.
3. Để lộ service role key ra trình duyệt. Key này bỏ qua mọi chính sách.

RLS không thay thế kiểm tra ở server, nhưng nó là lớp phòng thủ cuối cùng — và là lớp duy nhất không thể bị quên ở một endpoint nào đó.`,
      },
      en: {
        title: "Supabase Row Level Security, explained simply",
        slug: "supabase-row-level-security-explained",
        excerpt:
          "RLS moves authorization from application code down into the database. Here's the model I use for a personal site with a CMS.",
        content: `With Supabase, the browser can talk to the database directly. That's only safe when **every table has Row Level Security enabled** with clear policies.

## The core idea

Each policy is a SQL condition added to every query. If the condition is false, the row simply doesn't exist for the current user.

${fence}sql
alter table public.articles enable row level security;

create policy "public reads published"
  on public.articles for select
  using (status = 'published' and published_at <= now());
${fence}

## Admin rights

I use an \`is_admin()\` function that checks the role in \`profiles\`, then reuse it in every write policy:

${fence}sql
create policy "admin writes"
  on public.articles for insert
  to authenticated
  with check ((select public.is_admin()));
${fence}

Wrapping the call in \`(select ...)\` lets Postgres evaluate it once per query instead of once per row.

## Common mistakes

1. Forgetting to enable RLS on a new table — it's wide open.
2. Trusting \`getSession()\` on the server instead of \`getUser()\`.
3. Leaking the service role key to the browser. That key bypasses every policy.

RLS doesn't replace server-side checks, but it is the last line of defence — and the only one that can't be forgotten on some endpoint.`,
      },
    },
  },
  {
    id: "0f6c1a52-4b0e-4d7a-9c11-2a1e0b3a0006",
    category: "personal-thoughts",
    tags: ["side-project", "reflection"],
    views: 540,
    publishedAt: "2026-09-14T13:00:00.000Z",
    tr: {
      // Vietnamese only, on purpose: shows how an untranslated article is handled.
      vi: {
        title: "Một năm làm side project: những gì mình học được",
        slug: "mot-nam-lam-side-project",
        excerpt:
          "Hoàn thành quan trọng hơn hoàn hảo, và một ứng dụng nhỏ có người dùng thật dạy mình nhiều hơn mười bản demo.",
        content: `Năm nay mình tự đặt mục tiêu: mỗi quý phát hành ít nhất một ứng dụng nhỏ. Không phải tất cả đều thành công, nhưng bài học thì nhiều.

## Phạm vi nhỏ thắng

Những dự án mình hoàn thành đều có chung một điểm: phạm vi đủ nhỏ để làm xong trong vài cuối tuần. Những dự án bỏ dở thì bắt đầu bằng một danh sách tính năng dài.

## Phát hành sớm

Người dùng đầu tiên luôn tìm ra thứ mình không nghĩ tới. Một nút bấm quá nhỏ trên điện thoại, một từ ngữ khó hiểu, một bước thừa.

## Viết lại những gì đã học

Trang này ra đời một phần vì vậy: ghi lại để không quên, và để ai đó có thể đi nhanh hơn mình.

> Làm xong một thứ nhỏ, rồi làm thêm một thứ nhỏ nữa.`,
      },
    },
  },
];
