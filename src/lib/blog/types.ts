import { blogBodyText } from "./rich-text";
// The three subjects the blog publishes on. The English label is what is stored.
export const CATEGORIES = ["Media façade", "Smart poles", "Maintenance"] as const;
export type BlogCategory = typeof CATEGORIES[number];
const CATEGORY_AR: Record<BlogCategory, string> = { "Media façade": "الواجهات الإعلامية", "Smart poles": "الأعمدة الذكية", "Maintenance": "الصيانة" };
export const isCategory = (value: string): value is BlogCategory => (CATEGORIES as readonly string[]).includes(value);
// Drafts may have no category yet (or one from before these three existed).
export function categoryLabel(category: string, locale: string) {
  if (isCategory(category)) return locale === "ar" ? CATEGORY_AR[category] : category;
  return locale === "ar" ? "بدون تصنيف" : "No category";
}
// Netlify rejects larger function requests, and uploads pass through a function.
export const MAX_BLOG_IMAGE_BYTES = 4 * 1024 * 1024;
export const MAX_BLOG_IMAGE_LABEL = "4 MB";
export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  body: string;
  // Empty, or a retired category, until a writer chooses one; publishing requires one of CATEGORIES.
  category: string;
  locale: "en" | "ar";
  author: string;
  cover: string;
  coverAlt: string;
  // Optional text shown under the cover. Size lets portrait photos show uncropped.
  coverCaption?: string;
  coverWidth?: number;
  coverHeight?: number;
  status: "draft" | "published";
  createdAt: string;
  updatedAt: string;
  publishedAt?: string;
  sample?: boolean;
  // The same article in the other language: a separate post, linked both ways.
  translationId?: string;
};
export type BlogSummary = Omit<BlogPost, "body"> & { minutes: number };
export type ActionResult = { error?: string; success?: string; id?: string; updatedAt?: string; status?: "draft" | "published"; cover?: string; coverWidth?: number; coverHeight?: number };
export function readingMinutes(body: string) { return Math.max(1, Math.ceil(blogBodyText(body).trim().split(/\s+/).length / 200)); }
// Articles are published under the company name; `author` records which team member wrote it.
export function blogByline(locale: string) { return locale === "ar" ? "أراك للإضاءة" : "ARAK Lighting"; }
// A draft saved before it has a title gets a temporary URL; publishing needs a real one.
export const isPlaceholderSlug = (slug: string) => /^draft-[0-9a-f]{8}$/.test(slug);
// What an article still needs before it can be published. Used by the editor and the server.
export function missingForPublish(post: Pick<BlogPost, "category" | "title" | "slug" | "excerpt" | "body" | "cover" | "coverAlt">) {
  return [!isCategory(post.category) && "Category", !post.title.trim() && "Title", (!post.slug || isPlaceholderSlug(post.slug)) && "Blog URL", !post.excerpt.trim() && "Introduction", !blogBodyText(post.body).trim() && "Article text", !post.cover && "Cover image", !post.coverAlt.trim() && "Cover description"].filter((item): item is string => !!item);
}
// A version started with + العربية / + English and not written yet; an import may replace it.
export const isEmptyDraft = (post: Pick<BlogPost, "status" | "title" | "excerpt" | "body">) => post.status === "draft" && !post.title.trim() && !post.excerpt.trim() && !blogBodyText(post.body).trim();
export const otherLocale = (locale: BlogPost["locale"]): BlogPost["locale"] => locale === "ar" ? "en" : "ar";
export const languageName = (locale: BlogPost["locale"]) => locale === "ar" ? "Arabic" : "English";
export function blogPath(post: Pick<BlogPost, "locale" | "slug">) { return `${post.locale === "ar" ? "/ar" : ""}/blogs/${post.slug}`; }
export function formatDate(value: string, locale = "en") { return new Intl.DateTimeFormat(locale === "ar" ? "ar-SA" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Riyadh" }).format(new Date(value)); }
