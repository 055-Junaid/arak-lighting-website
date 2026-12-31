import "server-only";
import { mkdir, readFile, rename, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { getStore } from "@netlify/blobs";
import { SAMPLE_POSTS } from "./samples";
import { isEmptyDraft, languageName, type BlogPost } from "./types";

export const BLOG_DATA_DIR = path.join(process.cwd(), ".blog-data");
// Development uses local files. Production uses the Netlify Blobs store named
// by BLOG_STORE; give production and deploy previews different names, because
// a site-wide store is otherwise shared by every deploy context.
export const localBlogsEnabled = () => process.env.NODE_ENV === "development" || process.env.NODE_ENV === "test";
export const sharedBlogsEnabled = () => !localBlogsEnabled() && Boolean(process.env.BLOG_STORE);
export const blogStorageEnabled = () => localBlogsEnabled() || sharedBlogsEnabled();
export function assertLocalBlogs() { if (!localBlogsEnabled()) throw new Error("Password sign-in is only available in local development."); }
export function assertBlogStorage() { if (!blogStorageEnabled()) throw new Error("Blog storage is not configured."); }
// Next's fetch would otherwise dedupe these reads within a render and hang on an
// empty 404 body; the signal opts out of that and bounds a storage outage.
const blobFetch: typeof fetch = (input, init) => fetch(input, { ...init, cache: "no-store", signal: init?.signal ?? AbortSignal.timeout(15_000) });
export const sharedBlogStore = () => getStore({ name: process.env.BLOG_STORE!, consistency: "strong", fetch: blobFetch });

const postsFile = path.join(BLOG_DATA_DIR, "posts.json");
const POSTS_KEY = "posts.json";

export async function allPosts(): Promise<BlogPost[]> {
  if (sharedBlogsEnabled()) return (await sharedBlogStore().get(POSTS_KEY, { type: "json" }) as BlogPost[] | null) || [];
  if (!localBlogsEnabled()) return [];
  let saved: BlogPost[] = [];
  try { saved = JSON.parse(await readFile(postsFile, "utf8")); }
  catch (error) { if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error; }
  const authored = saved.filter(post => !post.sample);
  return sortPosts([...authored, ...SAMPLE_POSTS.filter(sample => !authored.some(post => post.id === sample.id))]);
}
export async function publishedPosts(locale?: string) { return sortPosts((await allPosts()).filter(post => post.status === "published" && (!locale || post.locale === locale))); }
export async function postById(id: string) { return (await allPosts()).find(post => post.id === id); }
export async function publishedPost(slug: string, locale: string) { return (await publishedPosts(locale)).find(post => post.slug === slug); }
// The other-language version of an article, if it is public too.
export async function publishedTranslation(post: Pick<BlogPost, "translationId" | "locale">) {
  if (!post.translationId) return undefined;
  return (await publishedPosts()).find(other => other.id === post.translationId && other.locale !== post.locale);
}

export function sortPosts(posts: BlogPost[]) { return [...posts].sort((a, b) => (b.publishedAt || b.updatedAt).localeCompare(a.publishedAt || a.updatedAt)); }
function withSavedPost(posts: BlogPost[], post: BlogPost, expectedUpdatedAt?: string) {
  const existing = posts.find(p => p.id === post.id);
  if (existing && existing.updatedAt !== expectedUpdatedAt) throw new Error("This blog was changed in another window. Reload before saving so you do not overwrite those changes.");
  if (posts.some(p => p.id !== post.id && p.locale === post.locale && p.slug === post.slug)) throw new Error("This URL is already used by another blog. Choose a different URL.");
  // The link is changed only by linkTranslation, so a save from an older editor cannot undo it.
  const saved = withLink(post, existing ? existing.translationId : post.translationId);
  const partner = saved.translationId && posts.find(p => p.id === saved.translationId);
  if (partner && partner.locale === saved.locale) throw new Error(`This article is linked to its ${partner.locale === "ar" ? "Arabic" : "English"} version, so both cannot be in the same language. Unlink them in Post settings first.`);
  return [saved, ...posts.filter(p => p.id !== post.id)];
}

function withLink(post: BlogPost, translationId?: string): BlogPost {
  const rest = { ...post };
  delete rest.translationId;
  return translationId ? { ...rest, translationId } : rest;
}

// Links two articles as translations of each other (or unlinks with no partner),
// releasing whatever either of them was linked to before.
function withTranslation(posts: BlogPost[], id: string, partnerId?: string) {
  const post = posts.find(p => p.id === id);
  if (!post) throw new Error("This blog no longer exists.");
  const partner = partnerId ? posts.find(p => p.id === partnerId) : undefined;
  if (partnerId && !partner) throw new Error("That article no longer exists.");
  if (post.sample || partner?.sample) throw new Error("Design samples cannot be linked.");
  if (partner && partner.locale === post.locale) throw new Error("Link an article to one in the other language.");
  const pair = new Set([post.id, partner?.id]);
  return posts.map(p => {
    if (p.id === post.id) return withLink(p, partner?.id);
    if (partner && p.id === partner.id) return withLink(p, post.id);
    return p.translationId && pair.has(p.translationId) ? withLink(p) : p;
  });
}

function withoutPost(posts: BlogPost[], id: string, expectedUpdatedAt?: string) {
  const existing = posts.find(p => p.id === id);
  if (!existing) throw new Error("This blog no longer exists.");
  if (existing.updatedAt !== expectedUpdatedAt) throw new Error("This blog was changed in another window. Reload before deleting it.");
  return posts.filter(p => p.id !== id).map(p => p.translationId === id ? withLink(p) : p);
}

async function changeSharedPosts(change: (posts: BlogPost[]) => BlogPost[]) {
  const store = sharedBlogStore();
  // Compare-and-swap: a write only lands if nobody changed the file since it was read.
  for (let attempt = 0; attempt < 5; attempt++) {
    const current = await store.getWithMetadata(POSTS_KEY, { type: "json" });
    const posts = change((current?.data as BlogPost[] | undefined) || []);
    const result = await store.setJSON(POSTS_KEY, posts, current?.etag ? { onlyIfMatch: current.etag } : { onlyIfNew: true });
    if (result.modified) return;
  }
  throw new Error("Another save is in progress. Try again.");
}

export const savePost = (post: BlogPost, expectedUpdatedAt?: string) => changePosts(posts => withSavedPost(posts, post, expectedUpdatedAt));
// Saves an article and its translation together (publishing both at once): both land or neither.
export const savePostPair = (post: BlogPost, expectedUpdatedAt: string | undefined, partner: BlogPost, partnerExpectedUpdatedAt: string) =>
  changePosts(posts => withSavedPost(withSavedPost(posts, post, expectedUpdatedAt), partner, partnerExpectedUpdatedAt));
export const linkTranslation = (id: string, partnerId?: string) => changePosts(posts => withTranslation(posts, id, partnerId));
// Creates the other-language draft and links it in one write. A linked version that is
// still an empty draft is replaced (an import into an article whose Arabic was started but not written).
export const addTranslation = (sourceId: string, draft: BlogPost) => changePosts(posts => {
  const source = posts.find(p => p.id === sourceId);
  const current = source?.translationId ? posts.find(p => p.id === source.translationId) : undefined;
  if (current && !isEmptyDraft(current)) throw new Error(`This article already has its ${languageName(draft.locale)} version. Delete that version first to replace it.`);
  const rest = current ? posts.filter(p => p.id !== current.id) : posts;
  return withTranslation(withSavedPost(rest, draft), sourceId, draft.id);
});
export const deletePost = (id: string, expectedUpdatedAt?: string) => changePosts(posts => withoutPost(posts, id, expectedUpdatedAt));

async function changePosts(change: (posts: BlogPost[]) => BlogPost[]) {
  assertBlogStorage();
  if (sharedBlogsEnabled()) return changeSharedPosts(change);
  await mkdir(BLOG_DATA_DIR, { recursive: true, mode: 0o700 });
  const lock = path.join(BLOG_DATA_DIR, "write.lock");
  // An exclusive directory lock also serializes separate Next.js worker processes.
  let acquired = false;
  for (let attempt = 0; attempt < 30; attempt++) {
    try { await mkdir(lock); acquired = true; break; }
    catch (error) { if ((error as NodeJS.ErrnoException).code !== "EEXIST") throw error; await new Promise(resolve => setTimeout(resolve, 50)); }
  }
  if (!acquired) throw new Error("Another save is in progress. Try again. If the server stopped during a save, remove .blog-data/write.lock and restart it.");
  const temporary = `${postsFile}.${randomUUID()}.tmp`;
  try {
    await writeFile(temporary, JSON.stringify(change(await allPosts()), null, 2), { mode: 0o600 });
    await rename(temporary, postsFile);
  } finally { await rm(temporary, { force: true }); await rm(lock, { recursive: true, force: true }); }
}
