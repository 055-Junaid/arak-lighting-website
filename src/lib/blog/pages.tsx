import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogListing } from "@/components/blog/BlogListing";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { postById, publishedPost, publishedPosts, publishedTranslation } from "./storage";
import { blogByline, blogPath, readingMinutes, type BlogPost } from "./types";
import { SITE_NAME, url, type Locale } from "@/lib/site";
export function listingMetadata(locale: Locale): Metadata {
  const ar = locale === "ar";
  const route = ar ? "/ar/blogs" : "/blogs";
  const title = ar ? "المدونة | أراك للإضاءة" : "Blogs | Arak Lighting";
  const description = ar ? "أفكار وقصص من فريق أراك حول تصميم الإضاءة والعمارة والتحكم الذكي." : "Ideas and stories from the ARAK team on lighting design, architecture, and smart controls.";
  return { title: { absolute: title }, description, alternates: { canonical: route, languages: { en: "/blogs", ar: "/ar/blogs" } }, openGraph: { title, description, url: route }, twitter: { title, description } };
}
export async function BlogsPage({ locale }: { locale: Locale }) {
  // Every published article, whatever its language, so neither language page is empty;
  // an article with a published translation appears once, in this page's language.
  const published = await publishedPosts();
  const posts = published.filter(post => post.locale === locale || !published.some(other => other.id === post.translationId)).map(({ body, ...post }) => ({ ...post, minutes: readingMinutes(body) }));
  return <BlogListing posts={posts} locale={locale} />;
}
// Tells search engines the two versions are translations, not competing duplicates.
function articleAlternates(post: BlogPost, translation?: BlogPost) {
  if (!translation) return { canonical: blogPath(post) };
  const [en, ar] = post.locale === "en" ? [post, translation] : [translation, post];
  return { canonical: blogPath(post), languages: { en: blogPath(en), ar: blogPath(ar), "x-default": blogPath(en) } };
}
export async function articleMetadata(slug: string, locale: Locale): Promise<Metadata> {
  const post = await publishedPost(slug, locale);
  if (!post) return { title: "Blog not found", robots: { index: false, follow: false } };
  return { title: { absolute: `${post.title} | ${SITE_NAME}` }, description: post.excerpt, alternates: articleAlternates(post, await publishedTranslation(post)), robots: post.sample ? { index: false, follow: false } : undefined, openGraph: { type: "article", title: post.title, description: post.excerpt, url: blogPath(post), publishedTime: post.publishedAt, modifiedTime: post.updatedAt, authors: [blogByline(post.locale)], images: post.cover ? [{ url: post.cover, alt: post.coverAlt }] : [] }, twitter: { card: "summary_large_image", title: post.title, description: post.excerpt, images: post.cover ? [post.cover] : [] } };
}
export async function BlogArticlePage({ slug, locale }: { slug: string; locale: Locale }) {
  const post = await publishedPost(slug, locale);
  if (!post) notFound();
  const translation = await publishedTranslation(post);
  // Both language versions report under one name: the English URL slug, or this one's
  // when there is no English version. Drafts count, so the name holds once English is published.
  const partner = post.translationId ? await postById(post.translationId) : undefined;
  const group = post.locale === "en" ? post.slug : partner?.locale === "en" ? partner.slug : post.slug;
  const schema = { "@context": "https://schema.org", "@type": "BlogPosting", headline: post.title, description: post.excerpt, datePublished: post.publishedAt, dateModified: post.updatedAt, inLanguage: post.locale, author: { "@id": url("/#organization") }, publisher: { "@id": url("/#organization") }, image: url(post.cover), mainEntityOfPage: url(blogPath(post)) };
  return <><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} /><BlogArticle post={post} group={group} translation={translation && { href: blogPath(translation), locale: translation.locale }} /></>;
}
