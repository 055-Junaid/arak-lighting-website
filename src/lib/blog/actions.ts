"use server";
import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireMember, signIn, signOut } from "./auth";
import { postMediaUrls, postUsesMedia } from "./content";
import { addTranslation, allPosts, assertBlogStorage, assertLocalBlogs, deletePost, linkTranslation, postById, publishedPosts, savePost, savePostPair } from "./storage";
import { purgeBlogImages, removeBlogImage, saveUploadedBlogImage } from "./media";
import { blogBodyText, decodeRichBody, RICH_BODY_PREFIX } from "./rich-text";
import { isCategory, isPlaceholderSlug, languageName, missingForPublish, otherLocale, type ActionResult, type BlogPost, blogPath } from "./types";

// Password sign-in exists only in local development. Production uses Microsoft.
const attempts = new Map<string, { count: number; until: number }>();
export async function loginAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  assertLocalBlogs();
  const email = String(form.get("email") || "").trim().toLowerCase().slice(0, 254);
  const password = String(form.get("password") || "");
  if (!email || password.length < 1 || password.length > 256) return { error: "Enter your team email and password." };
  const now = Date.now();
  for (const [key, value] of attempts) if (value.until < now) attempts.delete(key);
  const attempt = attempts.get(email) || { count: 0, until: now + 15 * 60 * 1000 };
  if (attempt.count >= 8) return { error: "Too many sign-in attempts. Try again in 15 minutes." };
  attempt.count += 1;
  attempts.set(email, attempt);
  if (!await signIn(email, password)) return { error: "The email or password is incorrect. Contact your website administrator if you need access." };
  attempts.delete(email);
  redirect("/team/blogs");
}
export async function logoutAction() { await signOut(); redirect("/team/login"); }

const placeholderSlug = () => `draft-${randomUUID().slice(0, 8)}`;
// Drafts may be saved before they have a URL (for example to start the other language
// straight away). An empty URL keeps the saved one, else takes the linked version's
// real URL when it is free in this language, else a temporary one.
async function resolveSlug(input: string, locale: string, id: string, existing?: BlogPost, partner?: BlogPost) {
  if (input) return input;
  if (existing && !isPlaceholderSlug(existing.slug)) return existing.slug;
  if (partner && !isPlaceholderSlug(partner.slug) && !(await allPosts()).some(p => p.id !== id && p.locale === locale && p.slug === partner.slug)) return partner.slug;
  return existing?.slug || placeholderSlug();
}
function text(form: FormData, key: string, max: number) {
  const value = String(form.get(key) || "").trim();
  if (value.length > max) throw new Error(`${key} is too long (maximum ${max} characters).`);
  return value;
}
export async function saveBlogAction(_: ActionResult, form: FormData): Promise<ActionResult> {
  const member = await requireMember();
  assertBlogStorage();
  let saved: BlogPost;
  let uploadedFilename: string | undefined;
  let cacheWarning = false;
  const isNew = !form.get("id");
  const intent = form.get("intent");
  try {
    const id = text(form, "id", 80) || randomUUID();
    const existing = await postById(id);
    if (!isNew && !existing) return { error: "This blog no longer exists. Return to the blog workspace." };
    const title = text(form, "title", 160);
    const excerpt = text(form, "excerpt", 320);
    const body = text(form, "body", 80000).replace(/\r\n/g, "\n");
    if (body.startsWith(RICH_BODY_PREFIX) && !decodeRichBody(body)) return { error: "The article format could not be read. Reopen the editor and try again." };
    const partner = existing?.translationId ? await postById(existing.translationId) : undefined;
    const slug = await resolveSlug(text(form, "slug", 100), text(form, "locale", 2), id, existing, partner);
    const coverAlt = text(form, "coverAlt", 240);
    const coverCaption = text(form, "coverCaption", 240);
    const category = text(form, "category", 40);
    const locale = text(form, "locale", 2);
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) return { error: "Use lowercase English letters, numbers, and single hyphens for the URL." };
    if ((category && !isCategory(category)) || !["en", "ar"].includes(locale)) return { error: "Choose a valid category and language." };
    // "publishBoth" also publishes the linked translation; "switch" saves, then opens (or starts) the other language.
    const status = intent === "publish" || intent === "publishBoth" ? "published" : intent === "unpublish" ? "draft" : existing?.status || "draft";
    // An untitled translation draft takes this article's URL when the two are published together.
    const partnerSlug = partner && isPlaceholderSlug(partner.slug) && !isPlaceholderSlug(slug) ? slug : partner?.slug;
    // A version without its own cover takes the linked version's.
    const coverSource = existing?.cover ? existing : partner?.cover ? partner : existing;
    let cover = coverSource?.cover || "";
    let coverSize = { coverWidth: coverSource?.coverWidth, coverHeight: coverSource?.coverHeight };
    const upload = form.get("coverFile");
    if (upload instanceof File && upload.size > 0) {
      const image = await saveUploadedBlogImage(upload);
      uploadedFilename = image.filename;
      cover = image.url;
      coverSize = { coverWidth: image.width, coverHeight: image.height };
    }
    if (intent === "publishBoth") {
      if (!partner || !partnerSlug) throw new Error("This article has no linked translation to publish with it.");
      const partnerMissing = missingForPublish({ ...partner, slug: partnerSlug, cover: partner.cover || cover });
      if (partnerMissing.length) throw new Error(`The ${languageName(partner.locale)} version is not ready to publish. It still needs: ${partnerMissing.join(", ")}. Nothing was published.`);
    }
    if (status === "published" && (!title || isPlaceholderSlug(slug))) throw new Error("Add a title and a blog URL before publishing.");
    if (status === "published" && !isCategory(category)) throw new Error("Choose a category before publishing: Media façade, Smart poles or Maintenance.");
    if (status === "published" && (!excerpt || !blogBodyText(body).trim() || !cover || !coverAlt)) throw new Error("Before publishing, add a summary, article text, cover image, and image description.");
    const now = new Date().toISOString();
    saved = { id, title, slug, excerpt, body, category, locale: locale as BlogPost["locale"], cover, coverAlt, ...(coverCaption ? { coverCaption } : {}), ...coverSize, author: existing?.sample ? member.name : existing?.author || member.name, status, createdAt: existing?.createdAt || now, updatedAt: now, publishedAt: status === "published" ? existing?.publishedAt || now : existing?.publishedAt };
    if (intent === "publishBoth" && partner) {
      await savePostPair(saved, text(form, "updatedAt", 40) || undefined, { ...partner, slug: partnerSlug || partner.slug, ...(partner.cover ? {} : { cover, ...coverSize }), status: "published", updatedAt: now, publishedAt: partner.publishedAt || now }, partner.updatedAt);
    } else await savePost(saved, text(form, "updatedAt", 40) || undefined);
    uploadedFilename = undefined;
    if (existing?.status === "published") {
      const stillPublic = await publishedPosts();
      const noLongerPublic = postMediaUrls(existing).filter(url => !stillPublic.some(post => postUsesMedia(post, url)));
      await purgeBlogImages(noLongerPublic).catch(error => { console.error("Blog image cache purge failed", error); cacheWarning = true; });
    }
    revalidatePath("/blogs"); revalidatePath("/ar/blogs"); revalidatePath("/team/blogs"); revalidatePath("/sitemap.xml");
    revalidatePath(blogPath(saved));
    if (existing) revalidatePath(blogPath(existing));
    // The other version's page links here, so it changes when this one is published or moved.
    if (partner) { revalidatePath(blogPath(partner)); revalidatePath(`/team/blogs/${partner.id}`); }
  } catch (error) {
    if (uploadedFilename) await removeBlogImage(uploadedFilename).catch(() => {});
    return { error: error instanceof Error ? error.message : "The blog could not be saved. Try again." };
  }
  if (intent === "switch") {
    const partner = saved.translationId ? await postById(saved.translationId) : undefined;
    if (partner) redirect(`/team/blogs/${partner.id}`);
    const result = await createTranslationAction(saved.id);
    return { error: result.error, id: saved.id, updatedAt: saved.updatedAt, status: saved.status };
  }
  if (isNew) redirect(`/team/blogs/${saved.id}?saved=1`);
  const saveMessage = intent === "publishBoth" ? "Both versions are published and linked on the website." : saved.status === "published" ? "Published. Your changes are now visible on the website." : "Draft saved. Only the team can see it.";
  return { success: cacheWarning ? `${saveMessage} A removed photo may stay available by direct link for up to 24 hours.` : saveMessage, id: saved.id, updatedAt: saved.updatedAt, status: saved.status, cover: saved.cover, coverWidth: saved.coverWidth, coverHeight: saved.coverHeight };
}

// Removes the article and every image only it used. Published articles leave the website at once.
export async function deleteBlogAction(id: string, expectedUpdatedAt: string): Promise<{ error?: string }> {
  await requireMember();
  try {
    assertBlogStorage();
    const post = await postById(String(id).slice(0, 80));
    if (!post) return { error: "This blog no longer exists." };
    if (post.sample) return { error: "Design samples cannot be deleted." };
    await deletePost(post.id, String(expectedUpdatedAt || ""));
    const remaining = await allPosts();
    const orphaned = postMediaUrls(post).filter(url => !remaining.some(other => postUsesMedia(other, url)));
    // The article is already gone; a leftover image file is only wasted storage, never public.
    for (const url of orphaned) await removeBlogImage(url.replace("/blog-media/", "")).catch(error => console.error("Blog image delete failed", error));
    if (post.status === "published") await purgeBlogImages(orphaned).catch(error => console.error("Blog image cache purge failed", error));
    revalidateBlogs(post, post.translationId ? await postById(post.translationId) : undefined);
  } catch (error) { return { error: error instanceof Error ? error.message : "The blog could not be deleted. Try again." }; }
  redirect("/team/blogs?deleted=1");
}

export async function uploadBlogImageAction(form: FormData): Promise<{ url?: string; error?: string }> {
  await requireMember();
  assertBlogStorage();
  try {
    const upload = form.get("image");
    if (!(upload instanceof File) || !upload.size) return { error: "Choose an image to insert." };
    const image = await saveUploadedBlogImage(upload);
    return { url: image.url };
  } catch (error) { return { error: error instanceof Error ? error.message : "The image could not be uploaded." }; }
}

function revalidateBlogs(...posts: (BlogPost | undefined)[]) {
  revalidatePath("/blogs"); revalidatePath("/ar/blogs"); revalidatePath("/team/blogs"); revalidatePath("/sitemap.xml");
  for (const post of posts) if (post) { revalidatePath(blogPath(post)); revalidatePath(`/team/blogs/${post.id}`); }
}

// Starts the other-language version as a private draft: same cover, category and
// URL, linked to this article. The words are written (or imported) by the team.
export async function createTranslationAction(id: string): Promise<{ error?: string }> {
  const member = await requireMember();
  let draftId: string;
  try {
    assertBlogStorage();
    const source = await postById(String(id).slice(0, 80));
    if (!source) return { error: "This blog no longer exists." };
    if (source.sample) return { error: "Design samples cannot have a translation." };
    const locale = otherLocale(source.locale);
    const taken = new Set((await allPosts()).filter(post => post.locale === locale).map(post => post.slug));
    // An untitled source has only a temporary URL; the new draft gets its own and takes the real one later.
    let slug = isPlaceholderSlug(source.slug) ? placeholderSlug() : source.slug;
    for (let n = 2; taken.has(slug); n++) slug = `${source.slug}-${n}`;
    const now = new Date().toISOString();
    const draft: BlogPost = {
      id: randomUUID(), slug, title: "", excerpt: "", body: "", category: source.category, locale,
      cover: source.cover, coverAlt: "", coverWidth: source.coverWidth, coverHeight: source.coverHeight,
      author: member.name, status: "draft", createdAt: now, updatedAt: now,
    };
    await addTranslation(source.id, draft);
    draftId = draft.id;
    revalidateBlogs(source);
  } catch (error) { return { error: error instanceof Error ? error.message : "The translation could not be created. Try again." }; }
  redirect(`/team/blogs/${draftId}?translation=1`);
}

// Links an existing article in the other language, or unlinks with an empty partner.
export async function linkTranslationAction(id: string, partnerId: string): Promise<{ error?: string; success?: string }> {
  await requireMember();
  try {
    assertBlogStorage();
    const before = await postById(String(id).slice(0, 80));
    if (!before) return { error: "This blog no longer exists." };
    const oldPartner = before.translationId ? await postById(before.translationId) : undefined;
    const partner = partnerId ? await postById(String(partnerId).slice(0, 80)) : undefined;
    // Linking releases whatever the partner was linked to, so that article's page changes too.
    const released = partner?.translationId ? await postById(partner.translationId) : undefined;
    await linkTranslation(before.id, partner?.id || (partnerId ? String(partnerId) : undefined));
    revalidateBlogs(before, oldPartner, partner, released);
    return { success: partner ? `Linked. Readers can switch between the ${languageName(before.locale)} and ${languageName(partner.locale)} versions.` : "Unlinked. The two articles are now separate." };
  } catch (error) { return { error: error instanceof Error ? error.message : "The articles could not be linked. Try again." }; }
}
