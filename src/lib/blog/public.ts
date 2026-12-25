import "server-only";
import { cachedForPublic } from "@/lib/public-cache";
import { allPosts, sortPosts } from "./storage";
import type { BlogPost } from "./types";

/** The blog as the public pages read it: cached, and refreshed when the team saves. */
const posts = cachedForPublic("blog-posts", allPosts);

export async function publicPosts() { return sortPosts((await posts()).filter(post => post.status === "published")); }
export async function publicPost(slug: string, locale: string) { return (await publicPosts()).find(post => post.locale === locale && post.slug === slug); }
/** Drafts included: for the analytics name only, never for showing. */
export async function publicPostById(id: string) { return (await posts()).find(post => post.id === id); }
// The other-language version of an article, if it is public too.
export async function publicTranslation(post: Pick<BlogPost, "translationId" | "locale">) {
  if (!post.translationId) return undefined;
  return (await publicPosts()).find(other => other.id === post.translationId && other.locale !== post.locale);
}
