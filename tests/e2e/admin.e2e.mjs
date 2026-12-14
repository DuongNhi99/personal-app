/**
 * End-to-end check of the CMS against a real Supabase project.
 *
 *   npm run build && npm run start            (in one terminal)
 *   E2E_ADMIN_EMAIL=... E2E_ADMIN_PASSWORD=... npm run test:e2e
 *
 * It signs in, creates a bilingual article, checks it on the public site in
 * both languages, unpublishes one language, sends and handles a contact
 * message, edits settings, uploads and deletes an image, manages a category,
 * and cleans up everything it created. Uses an installed Edge or Chrome
 * (playwright-core does not download browsers): set E2E_BROWSER=chrome to
 * switch, E2E_BASE_URL for another server, E2E_HEADED=1 to watch.
 */
import { chromium } from "playwright-core";

process.loadEnvFile?.(".env.local");

const BASE = (process.env.E2E_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
const EMAIL = process.env.E2E_ADMIN_EMAIL;
const PASSWORD = process.env.E2E_ADMIN_PASSWORD;
if (!EMAIL || !PASSWORD) {
  console.error("Set E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD (an admin account created with npm run admin:create).");
  process.exit(1);
}

const stamp = Date.now().toString(36);
const article = {
  vi: { title: `Bài kiểm thử ${stamp}`, slug: `bai-kiem-thu-${stamp}`, excerpt: "Tóm tắt kiểm thử.", content: "## Xin chào\n\nNội dung kiểm thử." },
  en: { title: `Test article ${stamp}`, slug: `test-article-${stamp}`, excerpt: "Test summary.", content: "## Hello\n\nTest content." },
};
// 1×1 transparent PNG.
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");

let failures = 0;
const step = async (name, fn) => {
  try {
    await fn();
    console.log(`  ok    ${name}`);
  } catch (error) {
    failures++;
    console.log(`  FAIL  ${name}\n        ${String(error?.message ?? error).split("\n")[0]}`);
  }
};
const expect = (condition, message) => {
  if (!condition) throw new Error(message);
};

const browser = await chromium.launch({ channel: process.env.E2E_BROWSER ?? "msedge", headless: !process.env.E2E_HEADED });
const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "en-US" });
const page = await context.newPage();
const pageErrors = [];
page.on("pageerror", (error) => pageErrors.push(error.message));
page.on("dialog", (dialog) => dialog.accept()); // unsaved-changes confirm, if any
const toast = (text) => page.locator("[data-sonner-toast]").filter({ hasText: text }).first().waitFor({ timeout: 15_000 });
const status = async (path) => (await page.request.get(BASE + path, { maxRedirects: 0 })).status();

let articleId = null;

console.log(`CMS end-to-end against ${BASE}`);

await step("signed-out visitors are sent to the login page", async () => {
  await page.goto(`${BASE}/en/admin/dashboard`);
  await page.waitForURL(/\/en\/admin\/login/);
});

await step("admin signs in", async () => {
  await page.fill("#login-email", EMAIL);
  await page.fill("#login-password", PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL(/\/en\/admin\/dashboard/, { timeout: 20_000 });
  await page.getByRole("heading", { name: "Dashboard" }).waitFor();
});

await step("creates and publishes a bilingual article", async () => {
  await page.goto(`${BASE}/en/admin/articles/new`);
  await page.locator("#vi-title").waitFor();
  for (const locale of ["vi", "en"]) {
    await page.getByRole("tab", { name: locale === "vi" ? /Tiếng Việt/ : /English/ }).click();
    const t = article[locale];
    await page.fill(`#${locale}-title`, t.title);
    expect((await page.inputValue(`#${locale}-slug`)) === slugGuess(t.title), "slug was not generated from the title");
    await page.fill(`#${locale}-slug`, t.slug);
    await page.fill(`#${locale}-excerpt`, t.excerpt);
    await page.fill(`#${locale}-content`, t.content);
    await page.locator(`#${locale}-isPublished`).click();
  }
  await page.getByRole("button", { name: "Publish" }).click();
  await page.waitForURL(/\/en\/admin\/articles\/[0-9a-f-]{36}$/, { timeout: 20_000 });
  articleId = page.url().split("/").pop();
});

await step("article is live in both languages", async () => {
  for (const locale of ["vi", "en"]) {
    await page.goto(`${BASE}/${locale}/blog/${article[locale].slug}`);
    await page.getByRole("heading", { level: 1, name: article[locale].title }).waitFor();
  }
  expect((await status(`/en/blog/${article.vi.slug}`)) !== 404, "other-language slug should redirect, not 404");
});

await step("appears in the blog list and search", async () => {
  await page.goto(`${BASE}/en/blog?q=${stamp}`);
  await page.getByText(article.en.title).first().waitFor();
  const res = await page.request.get(`${BASE}/api/search?q=${stamp}&locale=vi`);
  expect((await res.text()).includes(article.vi.title), "search API did not return the article");
});

await step("unpublishing English shows the not-translated notice", async () => {
  await page.goto(`${BASE}/en/admin/articles/${articleId}`);
  await page.getByRole("tab", { name: /English/ }).click();
  await page.locator("#en-isPublished").click();
  await page.getByRole("button", { name: "Update" }).click();
  await toast("Saved");
  await page.goto(`${BASE}/en/blog/${article.en.slug}`);
  await page.getByRole("heading", { name: "Not available in English yet" }).waitFor();
  expect(!(await page.content()).includes(article.vi.content.slice(3, 12)), "Vietnamese content leaked under /en");
});

await step("draft preview shows the unpublished language", async () => {
  await page.goto(`${BASE}/en/admin/preview/article/${articleId}?lang=en`);
  await page.getByRole("heading", { level: 1, name: article.en.title }).waitFor();
  await page.getByText("this language is a draft").waitFor();
});

await step("rejects a duplicate slug", async () => {
  await page.goto(`${BASE}/en/admin/articles/new`);
  await page.fill("#vi-title", "Duplicate");
  await page.fill("#vi-slug", article.vi.slug);
  await page.getByRole("button", { name: "Save draft" }).click();
  await page.getByText("Another item already uses this slug in this language.").waitFor();
});

await step("contact form delivers to the inbox", async () => {
  await page.goto(`${BASE}/en/contact`);
  await page.fill("#contact-name", `E2E ${stamp}`);
  await page.fill("#contact-email", "e2e@example.com");
  await page.fill("#contact-subject", `Hello ${stamp}`);
  await page.fill("#contact-message", "This is an automated end-to-end test message.");
  await page.getByRole("button", { name: "Send message" }).click();
  await page.getByText("Message sent").waitFor({ timeout: 15_000 });
  await page.goto(`${BASE}/en/admin/messages`);
  await page.getByRole("button", { name: new RegExp(`E2E ${stamp}`) }).click();
  await page.getByRole("button", { name: "Archive" }).click();
  await toast("Message archived");
  await page.getByRole("tab", { name: /Archived/ }).click();
  await page.getByRole("button", { name: new RegExp(`E2E ${stamp}`) }).click();
  await page.getByRole("button", { name: "Delete" }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await toast("Message deleted");
});

await step("settings change shows on the public site", async () => {
  await page.goto(`${BASE}/en/admin/settings`);
  const input = page.locator("#general-siteName");
  const original = await input.inputValue();
  await input.fill(`Hub ${stamp}`);
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await toast("Settings saved");
  await page.goto(`${BASE}/en`);
  await page.getByText(`Hub ${stamp}`).first().waitFor();
  await page.goto(`${BASE}/en/admin/settings`);
  await page.locator("#general-siteName").fill(original);
  await page.getByRole("button", { name: "Save changes" }).first().click();
  await toast("Settings saved");
});

await step("category create and delete", async () => {
  await page.goto(`${BASE}/en/admin/categories`);
  await page.getByRole("button", { name: "New category" }).click();
  await page.fill("#category-nameVi", `Thử ${stamp}`);
  await page.fill("#category-nameEn", `Test ${stamp}`);
  await page.getByRole("button", { name: "Save" }).click();
  await toast("Category saved");
  await page.getByRole("button", { name: `Delete Thử ${stamp}` }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await toast("Category deleted");
});

await step("media upload and delete", async () => {
  await page.goto(`${BASE}/en/admin/media`);
  await page.locator('input[type="file"]').setInputFiles({ name: `e2e-${stamp}.png`, mimeType: "image/png", buffer: PNG });
  await toast("1 image uploaded");
  const card = page.locator("li").filter({ hasText: `e2e-${stamp}` }).first();
  await card.waitFor({ timeout: 15_000 });
  await card.getByRole("button", { name: /^Delete / }).click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await toast("Image deleted");
});

await step("deleting the article removes it from the site", async () => {
  expect(articleId, "no article was created");
  await page.goto(`${BASE}/en/admin/articles/${articleId}`);
  await page.getByRole("button", { name: "Delete" }).first().click();
  await page.getByRole("alertdialog").getByRole("button", { name: "Delete" }).click();
  await page.waitForURL(/\/en\/admin\/articles$/, { timeout: 15_000 });
  expect((await status(`/vi/blog/${article.vi.slug}`)) === 404, "deleted article is still served");
});

await step("signs out", async () => {
  await page.goto(`${BASE}/en/admin/dashboard`);
  await page.getByRole("button", { name: "Sign out" }).first().click();
  await page.waitForURL(/\/admin\/login/, { timeout: 15_000 });
});

if (pageErrors.length) {
  failures++;
  console.log(`  FAIL  page errors:\n        ${pageErrors.slice(0, 5).join("\n        ")}`);
}
await browser.close();
console.log(failures ? `\n${failures} step(s) failed` : "\nAll steps passed");
process.exit(failures ? 1 : 0);

/** Mirrors src/lib/utils/slug.ts for the auto-slug check. */
function slugGuess(title) {
  return title
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}
