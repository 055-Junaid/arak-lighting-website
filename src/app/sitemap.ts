import { publishedPosts } from "@/lib/blog/storage";
import { blogPath } from "@/lib/blog/types";
import type { MetadataRoute } from "next";
import { LOCALES, ROUTES, localePath, url } from "@/lib/site";
import { projectCatalog } from "@/lib/projects/store";
import { POLES } from "@/lib/smart-poles-data";
import { SERVICES } from "@/lib/services-data";

/**
 * Every page a visitor can reach, in both languages.
 *
 * Each entry carries `alternates.languages`, which is the sitemap form of
 * hreflang. Declaring the pair here as well as in the page's own <head> is
 * belt and braces, but it is the form Google reads most reliably for a site
 * whose translations live on separate URLs.
 */
export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // No lastModified. It was the build time on all 88 URLs, so every deploy
  // claimed every page had just changed; Google treats a date that is always
  // "now" as untrustworthy and ignores it for the whole sitemap. An absent
  // date is honest, and leaves Google to its own crawl signals.

  /** The hreflang map for one route — the same for every locale's entry. */
  const languages = (route: string) =>
    Object.fromEntries(LOCALES.map((l) => [l, url(localePath(route, l))]));

  const entry = (route: string, priority: number, changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]) =>
    LOCALES.map((locale) => ({
      url: url(localePath(route, locale)),
      changeFrequency,
      priority,
      alternates: { languages: languages(route) },
    }));

  const staticPages = ROUTES.flatMap((r) => entry(r.path, r.priority, r.changeFrequency));

  // Mirrors the filter in projects/[slug]: a project without photography has
  // no page, so listing it would publish a 404.
  const projects = (await projectCatalog()).featured.filter((p) => p.gallery.length > 0).flatMap((p) =>
    entry(`/projects/${p.slug}`, 0.6, "yearly")
  );

  const poles = POLES.flatMap((p) => entry(`/services/smart-poles/${p.slug}`, 0.6, "yearly"));

  // The nine service lines' own pages. Ranked above a project page and below
  // /services itself: these are the terms people search for — "facade
  // lighting Riyadh" — and each one is the page that should answer.
  const services = SERVICES.flatMap((s) => entry(`/services/${s.slug}`, 0.7, "monthly"));

  // A storage outage must not take the other pages out of the sitemap.
  const published = (await publishedPosts().catch(() => [])).filter(post => !post.sample);
  const blogs = published.map(post => {
    // A published translation is listed as the other language of the same article.
    const translation = published.find(other => other.id === post.translationId && other.locale !== post.locale);
    const [en, ar] = post.locale === "en" ? [post, translation] : [translation, post];
    return { url: url(blogPath(post)), lastModified: post.updatedAt, changeFrequency: "monthly" as const, priority: 0.6, ...(en && ar ? { alternates: { languages: { en: url(blogPath(en)), ar: url(blogPath(ar)) } } } : {}) };
  });

  return [...staticPages, ...services, ...projects, ...poles, ...blogs];
}
